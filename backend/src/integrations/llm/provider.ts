export type ToolCall={id:string;name:string;arguments:string};
export type ProviderMessage={kind:'tools';calls:ToolCall[];rawOutput:unknown[]} | {kind:'final';text:string};
export type ProviderResult={message:ProviderMessage;inputTokens:number|null;outputTokens:number|null};
export interface LlmProvider { readonly name:string; generate(input:unknown[],signal:AbortSignal):Promise<ProviderResult>; }
