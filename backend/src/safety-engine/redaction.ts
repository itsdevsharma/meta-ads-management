import { env } from '../config/env.js';
function secrets(){return [env.OPENAI_API_KEY,env.META_APP_SECRET,env.META_DEV_TOKEN,env.META_ENCRYPTION_KEY].filter((value):value is string=>Boolean(value&&value.length>=8));}
export function containsConfiguredSecret(value:string){return secrets().some(secret=>value.includes(secret))||/\b(?:sk-[a-zA-Z0-9_-]{12,}|EA[A-Za-z0-9]{30,})\b/.test(value);}
export function redactSensitive(value:string){let result=value;for(const secret of secrets())result=result.replaceAll(secret,'[redacted]');return result.replace(/\bsk-[a-zA-Z0-9_-]{12,}\b/g,'[redacted]').replace(/\bEA[A-Za-z0-9]{30,}\b/g,'[redacted]').replace(/\b[^\s@]+@[^\s@]+\.[^\s@]+\b/g,'[redacted]');}
