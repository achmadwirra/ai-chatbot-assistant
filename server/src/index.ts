import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import { errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import conversationRoutes from './routes/conversation.js';
import uploadRoutes from './routes/upload.js';
import testRoutes from './routes/test.js';
import userRoutes from './routes/user.js';

const app = express();


app.use(helmet({
  crossOriginResourcePolicy: false,
}));
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);
app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(express.json());
app.use(cookieParser());
const publicDir = path.join(__dirname, '../public');
app.use(express.static(publicDir));
app.use('/uploads', express.static(path.join(publicDir, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/test', testRoutes);
app.use('/api/user', userRoutes);


app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});
app.get('/api/test2', (req, res) => res.json({ cookies: req.cookies, type: typeof req.cookies }));


app.use(errorHandler);

const port = env.PORT;

app.listen(port, () => {
  console.log(`🚀 Server ready at http://localhost:${port}`);
});
