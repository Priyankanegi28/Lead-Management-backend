const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Test route working!' });
});

router.get('/health', (req, res) => {
  res.json({ 
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Lead Management API'
  });
});

module.exports = router;