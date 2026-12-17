import mongoose, { Schema } from 'mongoose';

const insightSchema = new Schema({
  workspace: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
  account: { type: Schema.Types.ObjectId, ref: 'AdAccount', required: true },
  level: { type: String, enum: ['account', 'campaign', 'adset', 'ad'], required: true },
  entityId: { type: String, required: true }, name: String,
  date: { type: String, required: true }, currency: { type: String, required: true },
  timezone: { type: String, required: true }, attribution: { type: String, required: true },
  source: { type: String, default: 'meta', immutable: true },
  spend: Number, impressions: Number, clicks: Number, reach: Number, uniqueClicks: Number,
  actions: { type: Schema.Types.Mixed }, actionValues: { type: Schema.Types.Mixed },
  syncedAt: { type: Date, required: true },
}, { timestamps: true, versionKey: false });
insightSchema.index({ workspace: 1, account: 1, level: 1, entityId: 1, date: 1, attribution: 1 }, { unique: true });
insightSchema.index({ workspace: 1, account: 1, level: 1, date: 1, entityId: 1 });
const syncSchema = new Schema({
  workspace: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
  account: { type: Schema.Types.ObjectId, ref: 'AdAccount', required: true },
  requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  start: { type: String, required: true }, end: { type: String, required: true },
  level: { type: String, enum: ['account', 'campaign', 'adset', 'ad'], required: true },
  status: { type: String, enum: ['queued', 'running', 'completed', 'failed'], default: 'queued' },
  processedDays: { type: Number, default: 0 }, totalDays: { type: Number, required: true },
  errorCode: String, completedAt: Date,
}, { timestamps: true, versionKey: false });
syncSchema.index({ workspace: 1, account: 1, createdAt: -1 });
export const DailyInsight = mongoose.model('DailyInsight', insightSchema);
export const AnalyticsSync = mongoose.model('AnalyticsSync', syncSchema);
