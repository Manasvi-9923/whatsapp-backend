// BackEnd/controllers/messageController.js
const Message = require('../models/Message');

exports.listConversations = async (req, res) => {
  try {
    const pipeline = [
      { $sort: { timestamp: -1 } },
      { $group: { _id: '$wa_id', lastMessage: { $first: '$$ROOT' } } },
      { $project: {
          wa_id: '$_id',
          contactName: '$lastMessage.contactName',
          lastMessage: 1
        }
      }
    ];
    const rows = await Message.aggregate(pipeline).exec();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getMessagesByWaId = async (req, res) => {
  try {
    const { wa_id } = req.params;
    const { before, limit = 100 } = req.query;
    const q = { wa_id };
    if (before) q.timestamp = { $lt: new Date(before) };
    const messages = await Message.find(q).sort({ timestamp: 1 }).limit(Number(limit)).lean();
    res.json(messages);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.sendMessage = async (req, res) => {
  console.log("🔥 Received body:", req.body);
  try {
    const { wa_id, text } = req.body;
    if (!wa_id || !text) return res.status(400).json({ error: 'wa_id and text required' });

    const msg = await Message.create({
      wa_id,
      direction: 'out',
      type: 'text',
      text,
      status: 'sent',
      timestamp: new Date(),
      contactNumber: wa_id
    });

    res.json({ ok: true, message: msg });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
