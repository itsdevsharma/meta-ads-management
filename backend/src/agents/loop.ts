import { z } from 'zod';
import type { LlmProvider } from '../integrations/llm/provider.js';
import { outputSchema } from '../validators/agent.js';
import { AppError } from '../utils/errors.js';

export async function runAnalystLoop(provider:LlmProvider,question:string,execute:(name:string,args:unknown)=>Promise<unknown>,signal:AbortSignal) {
 const input:unknown[]=[{role:'user',content:question}];const evidence:Record<string,unknown>={};let inputTokens:number|null=0,outputTokens:number|null=0,requests=0,toolCalls=0;
 for(let i=0;i<3;i++){
  if(signal.aborted)throw new AppError(499,'AI_CANCELLED','AI request was cancelled or timed out');
  if(JSON.stringify(input).length>24000)throw new AppError(400,'AI_CONTEXT_LIMIT','AI context limit exceeded');
  const result=await provider.generate(input,signal);requests++;inputTokens=inputTokens===null||result.inputTokens===null?null:inputTokens+result.inputTokens;outputTokens=outputTokens===null||result.outputTokens===null?null:outputTokens+result.outputTokens;
  if(inputTokens!==null&&outputTokens!==null&&inputTokens+outputTokens>20000)throw new AppError(502,'AI_TOKEN_LIMIT','AI token limit exceeded');
  if(result.message.kind==='tools'){
   if(result.message.calls.length!==1||toolCalls>=2)throw new AppError(400,'AI_TOOL_LIMIT','AI tool limit exceeded'); const call=result.message.calls[0]!;if(Object.hasOwn(evidence,call.name))throw new AppError(400,'AI_TOOL_LIMIT','Repeated AI tool call');let args:unknown;try{args=JSON.parse(call.arguments);}catch{throw new AppError(400,'AI_TOOL_ARGUMENTS','AI tool arguments are invalid');} const value=await execute(call.name,args); evidence[call.name]=value;toolCalls++;input.push(...result.message.rawOutput,{type:'function_call_output',call_id:call.id,output:JSON.stringify(value)});continue;
  }
  if(!Object.hasOwn(evidence,'account_performance'))throw new AppError(502,'AI_MISSING_EVIDENCE','AI response omitted required account evidence');let json:unknown;try{json=JSON.parse(result.message.text);}catch{throw new AppError(502,'AI_INVALID_OUTPUT','AI output is not valid JSON');}const parsed=outputSchema.safeParse(json);if(!parsed.success)throw new AppError(502,'AI_INVALID_OUTPUT','AI output did not match the required format');
  const resultValue=parsed.data;for(const item of resultValue.observations)for(const source of item.evidence)if(!Object.hasOwn(evidence,source))throw new AppError(502,'AI_UNSUPPORTED_EVIDENCE','AI output cited unavailable evidence');
  const prose=[resultValue.summary,...resultValue.observations.map(x=>x.text),...resultValue.possibleExplanations,...resultValue.limitations,...resultValue.investigations];if(prose.some(t=>/\p{N}/u.test(t)))throw new AppError(502,'AI_UNVERIFIED_NUMBER','AI output included unverified numeric claims');
  z.record(z.string(),z.unknown()).parse(evidence);return {output:resultValue,evidence,usage:{inputTokens,outputTokens,requests,toolCalls}};
 }
 throw new AppError(502,'AI_REQUEST_LIMIT','AI request limit exceeded');
}
