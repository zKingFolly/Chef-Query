import { ApiError } from './errors.js';

export function requireAuth(req, _res, next) {
  if (!req.session?.userId) return next(new ApiError('Sign in to do that.', { status: 401, code: 'UNAUTHENTICATED' }));
  next();
}
