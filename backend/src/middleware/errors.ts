import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';
export const errorHandler: ErrorRequestHandler = (err,req,res,next) => { void next; let status = 500, code = 'INTERNAL_ERROR', message = 'An unexpected error occurred'; if (err instanceof AppError) { status = err.status; code = err.code; message = err.message; } else if (err instanceof ZodError) { status = 400; code = 'VALIDATION_ERROR'; message = 'Invalid request'; } else if (err?.type === 'entity.parse.failed') { status = 400; code = 'INVALID_JSON'; message = 'Invalid JSON'; } else if (err?.type === 'entity.too.large') { status = 413; code = 'PAYLOAD_TOO_LARGE'; message = 'Request body is too large'; } if (status >= 500) logger.error({ err, requestId: req.requestId }, 'Request failed'); res.status(status).json({ error: { code, message, requestId: req.requestId } }); };
