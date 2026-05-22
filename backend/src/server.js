import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { initDatabase } from './config/database.js';
import { redirect } from './controllers/redirectController.js';
import apiRoutes from './routes/index.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting untuk redirect endpoint
const redirectLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 menit
  max: 100,
  message: { error: 'Terlalu banyak request, coba lagi nanti' },
});

// Rate limiting untuk API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 200,
  message: { error: 'Terlalu banyak request, coba lagi nanti' },
});

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api', apiLimiter, apiRoutes);

// Redirect route — HARUS setelah API routes
app.get('/:slug', redirectLimiter, redirect);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Terjadi kesalahan internal server' });
});

// Start server
async function start() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
      console.log(`📊 API tersedia di http://localhost:${PORT}/api`);
    });
  } catch (err) {
    console.error('❌ Gagal memulai server:', err);
    process.exit(1);
  }
}

// Hanya jalankan server jika tidak di Vercel
if (process.env.VERCEL !== '1') {
  start();
}

export default app;