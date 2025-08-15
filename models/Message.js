// BackEnd/models/Message.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const MessageSchema = new Schema({
  wa_id: { type: String, index: true, required: true },   // phone number
  meta_msg_id: { type: String, unique: true, sparse: true, index: true }, // message id from webhook
  direction: { type: String, enum: ['in', 'out'], required: true },       // inbound/outbound
  type: { type: String, default: 'text' },
  text: String,
  mediaUrl: String,
  status: { type: String, enum: ['queued', 'sent', 'delivered', 'read', 'failed'], default: 'sent', index: true },
  timestamp: { type: Date, default: Date.now, index: true },
  contactName: String,
  contactNumber: String,
  raw: Schema.Types.Mixed, // full original payload (debug)
}, { timestamps: true });

MessageSchema.index({ wa_id: 1, timestamp: -1 });

module.exports = mongoose.model('Message', MessageSchema);
