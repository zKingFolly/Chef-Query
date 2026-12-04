import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

const schema = new mongoose.Schema({
  _id: { type: String, default: randomUUID },
  userId: { type: String, required: true, ref: 'User' },
  recipeId: { type: String, required: true, ref: 'Recipe' },
  savedAt: { type: Date, default: Date.now },
});
schema.index({ userId: 1, recipeId: 1 }, { unique: true });
schema.index({ userId: 1, savedAt: -1 });
export const Favourite = mongoose.model('Favourite', schema);
