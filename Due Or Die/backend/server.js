require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const { getDb } = require('./db');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth',  require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 5000;

getDb()
  .then(() =>
    app.listen(PORT, () =>
      console.log(`✅  TaskFlow API  →  http://localhost:${PORT}`)
    )
  )
  .catch(err => {
    console.error('Database init failed:', err);
    process.exit(1);
  });