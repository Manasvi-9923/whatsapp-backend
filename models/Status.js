// backend/models/Status.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const StatusSchema = new Schema({
  messageId: { type: String, required: true, index: true }, // Links to Message.meta_msg_id
  status: { type: String, enum: ['queued', 'sent', 'delivered', 'read', 'failed'], required: true },
  timestamp: { type: Date, default: Date.now, index: true },
  recipientId: String,
  raw: Schema.Types.Mixed // store full original payload
}, { timestamps: true });

module.exports = mongoose.model('Status', StatusSchema);
