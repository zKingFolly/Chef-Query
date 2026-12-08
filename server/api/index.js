// Vercel serverless entry: reuses one MongoDB connection per warm instance, then hands off to Express.
import { app } from '../src/app.js';
import { connectDatabase } from '../src/config/database.js';

export default async function handler(req, res) {
  await connectDatabase();
  return app(req, res);
}
