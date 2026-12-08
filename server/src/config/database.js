import mongoose from 'mongoose';
import { env } from './env.js';

let connecting = null;

/** Connects once and reuses the connection (serverless functions call this on every request). */
export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  connecting ??= mongoose.connect(env.mongoUri).then(() => console.info('Connected to MongoDB'));
  try {
    await connecting;
  } catch (error) {
    connecting = null; // let the next request retry
    throw error;
  }
}
