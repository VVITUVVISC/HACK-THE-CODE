import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {checkRepair,previewRepair} from '../supabase/functions/_shared/guidedRepair';
import {repairBank} from '../supabase/functions/_shared/repairBank';
const legacy=JSON.parse(readFileSync('tests/legacyCases.json','utf8'));
const easy=JSON.parse(readFileSync('supabase/seed_data.json','utf8')).question_sets;
for(const t of repairBank){
  it(t.id+' '+t.language+' verifies approved repairs only',()=>{
    const language=t.language as 'c'|'java';
    const tests=t.id.startsWith('SET_')?legacy.find((r:{id:string})=>r.id===t.id).tests:
      easy.find((s:{code:string})=>s.code===t.id).round3.hidden_test_cases;
    const expected=tests[0].expected_output;
    const question={initial_code:t.starter};
    const p={question,language,submittedCode:t.repair,submittedWord:expected,expectedOutput:expected,hiddenTestCases:tests};
    const preview=previewRepair(language,t.repair,question,{expected_output:expected,hidden_test_cases:tests});
    expect(preview.stdout).toBe(expected);
    expect(preview).not.toHaveProperty('testResults');
    expect(checkRepair({...p,submittedCode:t.repair.replaceAll('\n','\r\n')}).status).toBe('passed');
    expect(checkRepair(p).testResults).toHaveLength(3);
    for(const submittedCode of [t.starter,t.repair+' extra','print("'+expected+'")']){
      expect(checkRepair({...p,submittedCode}).status).toBe('failed');
    }
    expect(checkRepair({...p,submittedWord:'WRONG'}).status).toBe('failed');
    expect(checkRepair({...p,question:{}}).status).toBe('service_unavailable');
    expect(checkRepair({...p,expectedOutput:'BAD METADATA'}).status).toBe('service_unavailable');
  });
}
