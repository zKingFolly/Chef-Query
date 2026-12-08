import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { authRouter, profileRouter } from './routes/auth.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { uploadsRouter } from './routes/uploads.js';
import { recipesRouter } from './routes/recipes.js';
import { userDataRouter } from './routes/userData.js';

export const app = express();
app.disable('x-powered-by');
// Behind Vercel's proxies (client rewrite -> API), so secure cookies see HTTPS.
if (env.nodeEnv === 'production') app.set('trust proxy', true);
app.use(helmet());
app.use(cors({ origin: env.clientOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(session({
  name: env.sessionCookieName,
  secret: env.sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: env.mongoUri, collectionName: 'sessions' }),
  cookie: { httpOnly: true, sameSite: 'lax', secure: env.secureCookie, maxAge: 1000 * 60 * 60 * 24 * 14 },
}));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/recipes', recipesRouter);
app.use('/api/me', userDataRouter);
app.use('/api', profileRouter);
app.use('/api/uploads', uploadsRouter);
app.use(notFound);
app.use(errorHandler);
