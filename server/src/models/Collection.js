import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

const schema = new mongoose.Schema({
  _id: { type: String, default: randomUUID },
  userId: { type: String, required: true, ref: 'User', index: true },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  nameLower: { type: String, required: true },
  description: { type: String, default: '', maxlength: 200 },
  recipeIds: [{ type: String, ref: 'Recipe' }],
}, { timestamps: true });
schema.index({ userId: 1, nameLower: 1 }, { unique: true });
export const Collection = mongoose.model('Collection', schema);
