import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

const userSchema = new mongoose.Schema({
  _id: { type: String, default: () => randomUUID() },
  fullName: { type: String, required: true, minlength: 2, maxlength: 100, trim: true },
  username: { type: String, required: true, lowercase: true, trim: true, minlength: 3, maxlength: 20, match: /^[a-z0-9_]+$/ },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true, index: true },
  passwordHash: { type: String, default: null, select: false },
  avatarUrl: { type: String, default: null },
  bio: { type: String, default: '', maxlength: 200 },
  themePreference: { type: String, enum: ['dark', 'light', null], default: null },
}, { timestamps: { createdAt: 'joinedAt', updatedAt: true }, toJSON: { transform: (_doc, ret) => { ret.id = String(ret._id); delete ret._id; delete ret.__v; delete ret.passwordHash; delete ret.updatedAt; return ret; } } });

userSchema.index({ username: 1 }, { unique: true });
export const User = mongoose.model('User', userSchema);
