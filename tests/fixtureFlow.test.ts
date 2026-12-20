// @vitest-environment node
import {test, expect, vi} from 'vitest';
import {localApiPlugin} from '../server/localApiPlugin';
import {createServer} from 'node:http';
import {mkdtempSync, mkdirSync, copyFileSync, rmSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import type {ViteDevServer} from 'vite';

test('local registration, resume, round locks, elimination, expiry and admin workflow',async()=>{
 const root=mkdtempSync(join(tmpdir(),'htc-test-'));
 const db=join(root,'.local-dev-db.json');
 const read=()=>JSON.parse(readFileSync(db,'utf8'));
 mkdirSync(join(root,'supabase'));
 copyFileSync('supabase/seed_data.json',join(root,'supabase/seed_data.json'));
 const email='fixture@example.test',password=randomUUID();
 vi.stubEnv('DEV_ADMIN_EMAIL',email);vi.stubEnv('DEV_ADMIN_PASSWORD',password);
 const http=createServer();
 try{
  const plugin=localApiPlugin(root);
  if(typeof plugin.configureServer!=='function') throw Error('Local backend missing');
  await plugin.configureServer.call({} as never,{middlewares:{use:(f:()=>void)=>http.on('request',f)}} as unknown as ViteDevServer);
  await new Promise<void>(resolve=>http.listen(0,'127.0.0.1',resolve));
  const address=http.address();
  if(!address||typeof address==='string')throw Error('No address');
  let token='',admin='';
  const api=async(route:string,body?:object,ok=true)=>{
   const r=await fetch('http://127.0.0.1:'+address.port+'/__local_api/'+route,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','x-participant-token':token,Authorization:'Bearer '+admin},body:JSON.stringify(body)});
   const result=await r.json();
   expect(r.ok,route+' '+r.status+' '+(result.error||'')).toBe(ok);
   return result;
  };
  const act=(action:string,args={})=>api('admin-actions',{action,...args});
  await api('public/event');
  await api('admin-actions',{action:'get_dashboard'},false);
  await api('admin/login',{email,password:'wrong'},false);
  admin=(await api('admin/login',{email,password})).access_token;
  const user={email:'demo@example.test',roll_number:'24demo',year_of_study:'3rd Year',full_name:'Asha Rao'};
  for(const full_name of [undefined,'  '])await api('register-participant',{...user,full_name},false);
  const registered=await api('register-participant',user);
  expect(registered.participant.full_name).toBe('Asha Rao');
  const resume=await api('register-participant',{...user,full_name:'Other'});
  expect(resume.participant.full_name).toBe('Asha Rao');
  token=resume.session_token;
  expect((await act('get_dashboard')).participants).toHaveLength(1);
  expect((await act('get_participant_details',{participant_id:registered.participant.id})).participant.full_name).toBe('Asha Rao');
  await api('register-participant',{...user,email:'different@example.test'},false);
  await act('control_competition',{command:'close_registration'});
  await api('register-participant',{...user,email:'different@example.test',roll_number:'23test'},false);
  await act('control_competition',{command:'open_registration'});
  const start=async(language:string)=>{
   await api('select-language',{language});
   await api('start-attempt',{instructions_accepted:true,language});
  };
  await start('java');
  await api('select-language',{language:'python'},false);
  await api('use-hint',{round_number:1});
  expect((await api('use-hint',{round_number:1})).already_used).toBe(true);
  await api('submit-round-answer',{round_number:1,answer:'99999'});
  expect((await api('get-attempt-state',{})).attempt.status).toBe('eliminated');
  await api('start-attempt',{instructions_accepted:true,language:'java'},false);
  await act('reset_participant_attempt',{participant_id:registered.participant.id,reason:'fixture',confirm_reset:true});
  await start('c');
  const expired=read();expired.participant_attempts.at(-1).deadline_at=new Date(Date.now()-1000).toISOString();
  writeFileSync(db,JSON.stringify(expired));
  await api('expire-attempt',{});
  expect((await api('get-attempt-state',{})).attempt.status).toBe('time_expired');
  const sets=JSON.parse(readFileSync('supabase/seed_data.json','utf8')).question_sets;
  expect(createHash('sha256').update(readFileSync('supabase/seed_data.json','utf8').replace(/\r\n/g,'\n')).digest('hex')).toBe('03ad552f97f3bde0fd32d3420b21af97a89a6cb3479eb3fbb755a53e79bf258b');
  for(const [i,set] of sets.entries()){
    await act('update_event_and_settings',{settings_patch:{question_assignment_mode:'same',selected_question_set_id:read().question_sets[i].id}});
    token=(await api('register-participant',{...user,roll_number:'test'+i,email:'sample'+i+'@example.test'})).session_token;
    const lang=set.programming_language;
    const code=set.round3.corrected_code;
    await start(lang);
    if(lang!=='python')await api('execute-code',{language:lang,code},false);
    const first=await api('submit-round-answer',{round_number:1,answer:String(set.round1.correct_answer)});
    expect(first.correct,set.code).toBe(true);
    const second=await api('submit-round-answer',{round_number:2,answer:set.round2.correct_answer});
    expect(second.correct,set.code).toBe(true);
    const submission={code,treasure_word:set.round3.expected_output};
    if(lang!=='python'){
      expect((await api('execute-code',{language:lang,code:set.round3.initial_code})).status).toBe('validation_error');
      expect((await api('execute-code',{language:lang,code})).stdout.trim(),set.code).toBe(submission.treasure_word);
      if(i===0 || i===10){
        const data=read();
        const row=data.question_answers.find((a:{question_id:string})=>a.question_id===data.round_progress.at(-1).question_id);
        const original=row.hidden_test_cases;
        row.hidden_test_cases=[];
        writeFileSync(db,JSON.stringify(data));
        expect((await api('submit-final-code',submission,false)).pending_review).toBe(true);
        expect((await api('get-attempt-state',{})).attempt.status).toBe('in_progress');
        const recover=read();
        recover.question_answers.find((a:{question_id:string})=>a.question_id===row.question_id).hidden_test_cases=original;
        writeFileSync(db,JSON.stringify(recover));
        submission.treasure_word='changed after reservation';
      }
    }
    const finish=await api('submit-final-code',submission);
    expect(finish.passed,set.code+' '+finish.error).toBe(true);
  }
  // Reproduce the earlier LOCK challenge on a disposable attempt only.
  const {repairBank}=await import('../supabase/functions/_shared/repairBank');
  const sample=repairBank.find(t=>t.language==='java' && t.id==='SET_F')!;
  const set=sets[10];
  await act('update_event_and_settings',{settings_patch:{question_assignment_mode:'same',selected_question_set_id:read().question_sets[10].id}});
  token=(await api('register-participant',{...user,roll_number:'samplelock',email:'lock@example.test'})).session_token;
  await start('java');
  await api('submit-round-answer',{round_number:1,answer:String(set.round1.correct_answer)});
  await api('submit-round-answer',{round_number:2,answer:set.round2.correct_answer});
  const tmp=read();
  const questionId=tmp.round_progress.at(-1).question_id;
  const answers=tmp.question_answers.find((row:{question_id:string})=>row.question_id===questionId);
  answers.expected_output='LOCK';
  tmp.questions.find((q:{id:string})=>q.id===questionId).language_variants={java:{initial_code:sample.starter}};
  answers.hidden_test_cases=JSON.parse(readFileSync('tests/legacyCases.json','utf8'))[5].tests;
  writeFileSync(db,JSON.stringify(tmp));
  const code=sample.repair;
  expect(code).toContain('if (v > 10 && v % mod == 3) {');
  expect((await api('execute-code',{language:'java',code})).stdout.trim()).toBe('LOCK');
  expect((await api('submit-final-code',{code,treasure_word:'LOCK'})).passed).toBe(true);
  expect((await api('get-attempt-state',{})).attempt.status).toBe('completed');
  await act('control_competition',{command:'publish_results'});
  const board=await api('public/leaderboard');
  expect(board.entries.filter((r:{status:string})=>r.status==='completed')).toHaveLength(31);
  expect(board.entries.filter((r:{status:string})=>r.status==='time_expired')).toHaveLength(1);
  expect(JSON.stringify(board)).not.toMatch(/full_name|email|roll_number|Asha Rao/);
 } finally{vi.unstubAllGlobals();vi.unstubAllEnvs();http.close();rmSync(root,{recursive:true,force:true})}
},180000);
