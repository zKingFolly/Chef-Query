export class ApiError extends Error {
  constructor(message, { status = 500, code = 'SERVER_ERROR', fields } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function notFound(_req, _res, next) {
  next(new ApiError('We could not find that page.', { status: 404, code: 'NOT_FOUND' }));
}

export function errorHandler(error, _req, res, _next) {
  const status = error.status ?? (error.name === 'ValidationError' ? 400 : 500);
  const body = {
    message: status >= 500 ? 'Something went wrong. Please try again.' : error.message,
    code: error.code ?? (status === 400 ? 'VALIDATION_ERROR' : 'SERVER_ERROR'),
  };
  if (error.fields) body.fields = error.fields;
  if (error.code === 11000) {
    body.message = 'Some details are already in use.';
    body.code = 'CONFLICT';
    const field = error.keyPattern?.email ? 'email' : error.keyPattern?.nameLower ? 'name' : 'username';
    body.fields = { [field]: 'That value is already in use.' };
    return res.status(409).json(body);
  }
  if (error.name === 'ValidationError') {
    body.fields = Object.fromEntries(Object.entries(error.errors).map(([key, value]) => [key, value.message]));
  }
  res.status(status).json(body);
}
