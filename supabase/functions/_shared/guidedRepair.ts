// This verifies known repairs. Participant C and Java are never executed.
import { repairBank } from './repairBank.ts';
import { executeRestrictedPython, type HiddenTestCase } from './codeValidator.ts';

type Language = 'c' | 'java';
type Question = { initial_code?:unknown; language_variants?:unknown };
type Result = {
  mode: 'guided_validation';
  status:'passed'|'failed'|'service_unavailable';
  stdout:string;
  error?:string;
  reasonCode?:string;
  testResults:{caseIndex:number;passed:boolean;actual:string;expected:string}[];
};
const mode = 'guided_validation' as const;
const normalize = (value:string) => value.trim().toUpperCase();

// Ignore layout outside literals. Preserve literal content, punctuation,
// identifiers and multi-character operators, including && versus & &.
function tokens(text:string) {
  const parts=text.match(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[a-zA-Z_0-9]+|\+\+|--|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|<<|>>|\S/g);
  return JSON.stringify(parts);
}
const templates=repairBank.map(t=>({...t,startKey:tokens(t.starter),repairKey:tokens(t.repair)}));
function identify(question:Question,language:Language){
  const variants=question.language_variants as Record<string,Question>|null;
  const source=variants?.[language]?.initial_code ?? question.initial_code;
  if(typeof source!=='string'||source.length>32768)return;
  const key=tokens(source);
  return templates.find(t=>t.language===language && t.startKey===key);
}
export function checkRepair(params:{
  language:Language;question:Question;submittedCode:string;submittedWord?:string;
  expectedOutput:string;hiddenTestCases:HiddenTestCase[];
}):Result{
  const unavailable:Result={mode,status:'service_unavailable',stdout:'',testResults:[],
    error:'This puzzle needs organizer review. No penalty was applied.'};
  const {question,language,submittedCode,submittedWord,expectedOutput,hiddenTestCases:cases}=params;
  try {
    const t=identify(question,language);
    if(!t || !Array.isArray(cases) || cases.length<2 || cases.length>10 ||
       !expectedOutput?.trim() || submittedCode.length>32768)return unavailable;
    const primary=executeRestrictedPython(t.reference);
    if(primary.error || normalize(primary.stdout)!==normalize(expectedOutput))return unavailable;
    // Confirm the trusted template actually agrees with the assigned private tests
    // before making any decision against a participant.
    const testResults:Result['testResults']=[];
    for(const [i,tc] of cases.entries()){
      if(!tc?.inputs || !tc.expected_output?.trim())return unavailable;
      const run=executeRestrictedPython(t.reference,tc.inputs);
      if(run.error || normalize(run.stdout)!==normalize(tc.expected_output))return unavailable;
      testResults.push({caseIndex:i+1,passed:true,actual:run.stdout,expected:tc.expected_output});
    }
    if(tokens(submittedCode)!==t.repairKey)return {mode,status:'failed',stdout:'',testResults:[],
      reasonCode:'WRONG_ROUND3_SUBMISSION',error:'Check the marked line. Keep the rest of the starter program unchanged.'};
    if(submittedWord!==undefined && normalize(submittedWord)!==normalize(primary.stdout))
      return {mode,status:'failed',stdout:primary.stdout,testResults,reasonCode:'WRONG_TREASURE_WORD',error:'Incorrect treasure word.'};
    return {mode,status:'passed',stdout:primary.stdout,testResults};
  } catch { return unavailable; }
}
export function previewRepair(language:Language,code:string,question:Question,answer:Record<string,unknown>){
  const result=checkRepair({language,submittedCode:code,question,
    expectedOutput:String(answer.expected_output ?? answer.correct_answer ?? ''),
    hiddenTestCases:answer.hidden_test_cases as HiddenTestCase[]});
  return {mode,configured:true,status:result.status==='passed'?'ok':result.status==='failed'?'validation_error':'service_error',
    stdout:result.stdout,stderr:'',message:result.error};
}
