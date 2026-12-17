import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/errors.js';
function key() { const raw=env.META_ENCRYPTION_KEY; if (!raw || !/^[0-9a-fA-F]{64}$/.test(raw)) throw new AppError(503,'META_NOT_CONFIGURED','Meta encryption key is not configured'); return Buffer.from(raw,'hex'); }
export function encryptToken(token:string) { const iv=randomBytes(12); const cipher=createCipheriv('aes-256-gcm',key(),iv); const ciphertext=Buffer.concat([cipher.update(token,'utf8'),cipher.final()]); return ['v1',iv.toString('base64url'),cipher.getAuthTag().toString('base64url'),ciphertext.toString('base64url')].join('.'); }
export function decryptToken(value:string) { const [version,iv,tag,data]=value.split('.'); if(version!=='v1'||!iv||!tag||!data) throw new Error('Invalid encrypted credential'); const decipher=createDecipheriv('aes-256-gcm',key(),Buffer.from(iv,'base64url')); decipher.setAuthTag(Buffer.from(tag,'base64url')); return Buffer.concat([decipher.update(Buffer.from(data,'base64url')),decipher.final()]).toString('utf8'); }
