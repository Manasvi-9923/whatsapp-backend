const express = require('express');
const c = require('../controllers/messageController');
const router = express.Router();

// Add this welcome route
router.get('/', (req, res) => {
  res.json({
    message: 'WhatsApp Web Clone Messages API',
    available_endpoints: [
      'GET    /conversations - List all conversations',
      'GET    /:wa_id - Get messages for specific user',
      'POST   /send - Send new message'
    ]
  });
});

// Your existing routes
router.get('/conversations', c.listConversations);
router.get('/:wa_id', c.getMessagesByWaId);
router.post('/send', c.sendMessage);

module.exports = router;