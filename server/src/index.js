import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import interviewRoutes from './routes/interview.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    rimeConfigured: Boolean(process.env.RIME_API_KEY),
    qdrantConfigured: Boolean(process.env.QDRANT_URL),
  });
});

app.use('/api/interview', interviewRoutes);

// Global error handler — never let the process crash on a request error.
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Something went wrong on the server.', details: err.message });
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`VoxMentor server running on http://localhost:${PORT}`);
  console.log(`Gemini configured: ${Boolean(process.env.GEMINI_API_KEY)}`);
  console.log(`Rime configured: ${Boolean(process.env.RIME_API_KEY)}`);
  console.log(`Qdrant configured: ${Boolean(process.env.QDRANT_URL)}`);
});
