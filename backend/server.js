const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

/* ── CORS ─────────────────────────────────────────
   Allow localhost in dev, your Vercel frontend URL in prod.
   Set FRONTEND_URL in your Vercel backend env vars.
───────────────────────────────────────────────── */
app.use(cors({
  origin: (origin, cb) => {
    // Allow: no origin (curl/Postman), localhost, any *.vercel.app
    if (
      !origin ||
      origin.includes('localhost') ||
      origin.endsWith('.vercel.app') ||
      origin === process.env.FRONTEND_URL
    ) {
      cb(null, true);
    } else {
      cb(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(express.json());

/* ── MongoDB connection cache (serverless-safe) ──
   Vercel functions are cold-started; caching the
   Mongoose connection avoids a new connection on
   every invocation.
───────────────────────────────────────────────── */
let cached = global._mongoCache;
if (!cached) cached = global._mongoCache = { conn: null, promise: null };

async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO_URI, {
      bufferCommands: false,
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

// Ensure DB is connected before every request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB connection error:', err.message);
    res.status(500).json({ message: 'Database connection failed' });
  }
});

/* ── Routes ───────────────────────────────────── */
app.use('/api/auth',  require('./routes/auth'));
app.use('/api/leads', require('./routes/leads'));
app.get('/', (_req, res) => res.json({ message: 'Lead CRM API ✅' }));

/* ── Export for Vercel (serverless handler) ───── */
module.exports = app;

/* ── Local dev: run express server directly ───── */
if (require.main === module) {
  connectDB()
    .then(() => {
      console.log('✅ MongoDB connected');
      app.listen(process.env.PORT || 5000, () =>
        console.log(`🚀 Server running on port ${process.env.PORT || 5000}`)
      );
    })
    .catch(err => {
      console.error('❌ MongoDB error:', err.message);
      process.exit(1);
    });
}
