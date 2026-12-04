import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

const schema = new mongoose.Schema({
  _id: { type: String, default: randomUUID },
  userId: { type: String, required: true, ref: 'User' },
  type: { type: String, enum: ['view', 'search'], required: true },
  recipeId: { type: String, ref: 'Recipe', default: null },
  query: { type: String, default: null, maxlength: 100 },
  at: { type: Date, default: Date.now },
});
schema.index({ userId: 1, type: 1, at: -1 });
export const HistoryEntry = mongoose.model('HistoryEntry', schema);
