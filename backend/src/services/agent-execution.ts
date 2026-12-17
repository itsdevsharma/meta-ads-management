import { env } from '../config/env.js';
import { AgentSettings, AuditLog, AdAccount } from '../models/index.js';
import { AgentDailyQuota, AgentExecution } from '../models/ai.js';
import { OpenAiResponsesProvider } from '../integrations/llm/openai.js';
import { runTool, assertAgentAccess } from '../agent-tools/registry.js';
import { runAnalystLoop } from '../agents/loop.js';
import { analyst } from '../agents/analyst.js';
import type { AgentRequest } from '../validators/agent.js';
import { AppError } from '../utils/errors.js';
import { containsConfiguredSecret } from '../safety-engine/redaction.js';

export async function executeAnalyst(ctx:{workspace:string;user:string;session:string;requestId:string},request:AgentRequest,signal:AbortSignal){
 if(env.AI_ENABLED!=='true'||!env.OPENAI_API_KEY||!env.AI_OPENAI_MODEL)throw new AppError(503,'AI_DISABLED','AI execution is disabled or not configured');
 if(!await AgentSettings.exists({workspace:ctx.workspace,aiEnabled:true}))throw new AppError(403,'AI_DISABLED','AI is disabled for this workspace');
 if(!await AdAccount.exists({_id:request.accountId,workspace:ctx.workspace}))throw new AppError(404,'NOT_FOUND','Account not found');
 if(containsConfiguredSecret(request.question))throw new AppError(400,'AI_SECRET_IN_INPUT','Remove credentials from the question');
 await AgentDailyQuota.init();const day=new Date().toISOString().slice(0,10);await AgentDailyQuota.updateOne({workspace:ctx.workspace,day},{$setOnInsert:{count:0}},{upsert:true});const quota=await AgentDailyQuota.findOneAndUpdate({workspace:ctx.workspace,day,count:{$lt:env.AI_DAILY_RUN_LIMIT}},{$inc:{count:1}},{new:true});if(!quota)throw new AppError(429,'AI_DAILY_LIMIT','Workspace AI daily run limit reached');
 const execution=await AgentExecution.create({workspace:ctx.workspace,account:request.accountId,requestedBy:ctx.user,requestId:ctx.requestId,agent:analyst.id,agentVersion:analyst.version,provider:'openai',model:env.AI_OPENAI_MODEL,status:'running'});const start=Date.now();const combined=AbortSignal.any([signal,AbortSignal.timeout(env.AI_TIMEOUT_MS)]);
 try{const provider=new OpenAiResponsesProvider(env.OPENAI_API_KEY,env.AI_OPENAI_MODEL);const toolContext={workspace:ctx.workspace,account:request.accountId,user:ctx.user,session:ctx.session,request};const result=await runAnalystLoop(provider,request.question,(name,args)=>runTool(name,args,toolContext),combined);await assertAgentAccess(toolContext);if(combined.aborted)throw new AppError(499,'AI_CANCELLED','AI request was cancelled or timed out');if(containsConfiguredSecret(JSON.stringify(result.output)))throw new AppError(502,'AI_SENSITIVE_OUTPUT','AI output failed a sensitive-data check');execution.status='completed';execution.inputTokens=result.usage.inputTokens;execution.outputTokens=result.usage.outputTokens;execution.modelRequests=result.usage.requests;execution.toolCalls=result.usage.toolCalls;execution.durationMs=Date.now()-start;execution.result={output:result.output,evidence:result.evidence};await execution.save();await AuditLog.create({workspace:ctx.workspace,actor:ctx.user,requestId:ctx.requestId,action:'ai.analysis_completed',metadata:{executionId:String(execution._id),accountId:request.accountId}});return {id:execution._id,...result};}
 catch(error){execution.status=combined.aborted?'cancelled':'failed';execution.durationMs=Date.now()-start;execution.errorCode=error instanceof AppError?error.code:'AI_EXECUTION_FAILED';await execution.save();throw error;}
}
