import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../middleware/errors.js';
import { requireAuth } from '../middleware/auth.js';
import { publicUser, validateEmail, validateUsername } from '../lib/users.js';
import { env } from '../config/env.js';

export const authRouter = Router();

function validation(fields) {
  throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
}

authRouter.get('/me', async (req, res) => {
  if (!req.session.userId) return res.status(200).json({ user: null });
  const user = await User.findById(req.session.userId);
  if (!user) {
    req.session.destroy(() => {});
    return res.status(200).json({ user: null });
  }
  res.json({ user: publicUser(user) });
});

authRouter.post('/signup', async (req, res) => {
  const { fullName = '', username = '', email = '', password = '' } = req.body ?? {};
  const fields = {};
  const name = String(fullName).trim();
  if (name.length < 2) fields.fullName = 'Name must be at least 2 characters.';
  const handle = String(username).trim().toLowerCase();
  const handleError = validateUsername(handle);
  if (handleError) fields.username = handleError;
  const normalizedEmail = String(email).trim().toLowerCase();
  const emailError = validateEmail(normalizedEmail);
  if (emailError) fields.email = emailError;
  if (typeof password !== 'string' || password.length < 8) fields.password = 'Use at least 8 characters.';
  if (Object.keys(fields).length) validation(fields);

  const conflicts = {};
  if (await User.exists({ email: normalizedEmail })) conflicts.email = 'An account with this email already exists.';
  if (await User.exists({ username: handle })) conflicts.username = 'That username is taken.';
  if (Object.keys(conflicts).length) throw new ApiError('Some details are already in use.', { status: 409, code: 'CONFLICT', fields: conflicts });

  const user = await User.create({ fullName: name, username: handle, email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12) });
  await new Promise((resolve, reject) => req.session.regenerate((error) => error ? reject(error) : resolve()));
  req.session.userId = String(user.id);
  res.status(201).json({ user: publicUser(user) });
});

authRouter.post('/login', async (req, res) => {
  const { email = '', password = '' } = req.body ?? {};
  const fields = {};
  const emailError = validateEmail(email);
  if (emailError) fields.email = emailError;
  if (typeof password !== 'string' || !password) fields.password = 'Enter your password.';
  if (Object.keys(fields).length) validation(fields);

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+passwordHash');
  if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError('That email and password do not match an account.', { status: 401, code: 'INVALID_CREDENTIALS' });
  }
  await new Promise((resolve, reject) => req.session.regenerate((error) => error ? reject(error) : resolve()));
  req.session.userId = String(user.id);
  res.json({ user: publicUser(user) });
});

authRouter.post('/logout', requireAuth, async (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie(env.sessionCookieName, { httpOnly: true, sameSite: 'lax', secure: env.secureCookie });
    res.status(204).end();
  });
});

authRouter.post('/forgot-password', async (req, res) => {
  const email = String(req.body?.email ?? '');
  const emailError = validateEmail(email);
  if (emailError) return res.status(400).json({ message: 'Check the highlighted fields.', code: 'VALIDATION_ERROR', fields: { email: emailError } });
  res.status(202).json({ message: 'Password reset emails are not available yet.' });
});

export const profileRouter = Router();
profileRouter.patch('/me', requireAuth, async (req, res) => {
  const patch = req.body ?? {};
  const allowed = ['fullName', 'username', 'bio', 'avatarUrl', 'themePreference'];
  const fields = {};
  const update = {};
  for (const key of Object.keys(patch)) if (!allowed.includes(key)) fields[key] = 'This field cannot be changed.';
  if ('fullName' in patch) {
    update.fullName = String(patch.fullName ?? '').trim();
    if (update.fullName.length < 2) fields.fullName = 'Name must be at least 2 characters.';
  }
  if ('username' in patch) {
    update.username = String(patch.username ?? '').trim().toLowerCase();
    const error = validateUsername(update.username);
    if (error) fields.username = error;
    else if (await User.exists({ username: update.username, _id: { $ne: req.session.userId } })) fields.username = 'That username is taken.';
  }
  if ('bio' in patch) {
    update.bio = String(patch.bio ?? '').trim();
    if (update.bio.length > 200) fields.bio = 'Keep your bio under 200 characters.';
  }
  if ('avatarUrl' in patch) {
    update.avatarUrl = patch.avatarUrl || null;
    if (update.avatarUrl && !/^https:\/\/res\.cloudinary\.com\/[\w-]+\//.test(update.avatarUrl)) fields.avatarUrl = 'Upload an image before saving it as your avatar.';
  }
  if ('themePreference' in patch) {
    update.themePreference = patch.themePreference;
    if (![null, 'dark', 'light'].includes(update.themePreference)) fields.themePreference = 'Unknown theme.';
  }
  if (Object.keys(fields).length) validation(fields);
  const user = await User.findByIdAndUpdate(req.session.userId, { $set: update }, { new: true, runValidators: true });
  res.json({ user: publicUser(user) });
});
