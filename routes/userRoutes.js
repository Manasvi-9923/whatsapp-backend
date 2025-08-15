// BackEnd/routes/userRoutes.js
const express = require('express');
const router = express.Router();

// Dummy users for now
const users = [
  { _id: '1', name: 'Alice' },
  { _id: '2', name: 'Bob' },
  { _id: '3', name: 'Charlie' },
];

router.get('/', (req, res) => {
  res.json(users);
});

module.exports = router;
