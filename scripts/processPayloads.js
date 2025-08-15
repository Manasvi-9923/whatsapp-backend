// scripts/processPayloads.js
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Message = require('../models/Message');

// MongoDB connect (only connect if not connected already)
async function connectDB() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/whatsapp');
    console.log("✅ MongoDB connected");
  }
}

// Process a single payload
async function processPayload(payload) {
  try {
    if (payload.payload_type === 'whatsapp_webhook') {
      const messages = payload.metaData.entry[0].changes[0].value.messages;
      for (const msg of messages) {
        await Message.findOneAndUpdate(
          { messageId: msg.id || msg.meta_msg_id },
          {
            wa_id: payload.metaData.entry[0].changes[0].value.contacts[0].wa_id,
            direction: 'in',
            type: msg.type,
            text: msg.text?.body,
            status: 'sent',
            timestamp: msg.timestamp,
            contactNumber: payload.metaData.entry[0].changes[0].value.contacts[0].wa_id,
          },
          { upsert: true, new: true }
        );
      }
    }

    if (payload.payload_type === 'whatsapp_status') {
      const statusData = payload.metaData.entry[0].changes[0].value.statuses;
      for (const s of statusData) {
        await Message.findOneAndUpdate(
          { messageId: s.id || s.meta_msg_id },
          { status: s.status },
          { new: true }
        );
      }
    }
  } catch (err) {
    console.error("❌ Error processing payload:", err.message);
  }
}

// Express webhook handler
async function webhookHandler(req, res) {
  try {
    await connectDB();
    const payload = req.body;
    await processPayload(payload);
    res.json({ ok: true });
  } catch (err) {
    console.error("❌ Webhook error:", err.message);
    res.status(500).json({ error: err.message });
  }
}

// Standalone runner for JSON files (optional)
async function runSamples() {
  await connectDB();
  const dir = path.join(__dirname, 'sample_payloads');
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    console.log(`📂 Processing: ${file}`);
    await processPayload(data);
  }

  console.log("✅ All payloads processed");
  mongoose.disconnect();
}

// 👉 Export only what server.js needs
module.exports = webhookHandler;

// If you want to run this file directly: `node scripts/processPayloads.js`
if (require.main === module) {
  runSamples();
}
