import mongoose from 'mongoose';
import { Redis } from 'ioredis';
import { env } from './env.js';
import { logger } from '../utils/logger.js';
export const redis = new Redis(env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: null });
redis.on('error', (err) => logger.error({ err }, 'Redis error'));
export async function connectDependencies() { await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 }); await redis.connect(); }
export async function disconnectDependencies() { await Promise.allSettled([mongoose.disconnect(), redis.quit()]); }
