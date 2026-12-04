import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

const ingredientSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  quantity: { type: Number, default: null },
  unit: { type: String, required: true },
  note: { type: String, default: null },
}, { _id: false });

const substitutionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  ingredientId: { type: String, required: true },
  alternative: { type: String, required: true },
  note: { type: String, default: null },
}, { _id: false });

const stepSchema = new mongoose.Schema({
  id: { type: String, required: true },
  order: { type: Number, required: true },
  text: { type: String, required: true },
  timerMinutes: { type: Number, default: null },
  image: { type: mongoose.Schema.Types.Mixed, default: null },
}, { _id: false });

const costEstimateSchema = new mongoose.Schema({
  currency: { type: String, default: 'NGN' },
  total: { type: Number, required: true },
  lines: [{ ingredientId: String, amount: Number }],
  location: String,
  source: String,
  isSample: { type: Boolean, default: true },
  updatedAt: Date,
}, { _id: false });

const imageSchema = new mongoose.Schema({
  url: String,
  alt: String,
  credit: String,
  sourceUrl: String,
  license: String,
  licenseUrl: String,
}, { _id: false });

const recipeSchema = new mongoose.Schema({
  _id: { type: String, default: () => randomUUID() },
  slug: { type: String, required: true, unique: true, trim: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, default: '', maxlength: 500 },
  image: { type: imageSchema, default: null },
  cuisine: { type: String, default: 'Nigerian', maxlength: 40 },
  category: { type: String, default: null, index: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard', null], default: null },
  prepTime: { type: Number, default: 0 },
  cookTime: { type: Number, default: 0 },
  totalTime: { type: Number, default: 0, index: true },
  servings: { type: Number, default: 1 },
  ingredients: [ingredientSchema],
  substitutions: [substitutionSchema],
  steps: [stepSchema],
  tips: { type: [String], default: [] },
  notes: { type: String, default: null },
  dietary: { type: [String], default: [] },
  allergens: { type: [String], default: [] },
  costEstimate: { type: costEstimateSchema, default: null },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  authorId: { type: String, required: true, index: true, ref: 'User' },
  favouriteCount: { type: Number, default: 0, select: false },
}, { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }, toJSON: {
  transform: (_doc, ret) => { ret.id = String(ret._id); delete ret._id; delete ret.__v; delete ret.favouriteCount; return ret; },
} });

recipeSchema.index({ status: 1, category: 1, createdAt: -1 });
recipeSchema.index({ title: 'text', description: 'text', 'ingredients.name': 'text' });
export const Recipe = mongoose.model('Recipe', recipeSchema);
