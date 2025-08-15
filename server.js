// BackEnd/server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const messageRoutes = require('./routes/messageRoutes');
const userRoutes = require('./routes/userRoutes');   // 👈 add this line
const webhookHandler = require('./scripts/processPayloads');

dotenv.config();
const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));


app.use(cors({
  origin: "http://localhost:3000", // allow frontend access
  credentials: true
}));
// DB
connectDB().catch(err => {
  console.error('Mongo connection failed:', err);
  process.exit(1);
});

// health
app.get('/health', (_req, res) => res.json({ ok: true }));

// APIs
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);   // 👈 mount users route here

// Webhook simulation endpoint
app.post('/webhook', webhookHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
