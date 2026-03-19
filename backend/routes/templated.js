const express = require('express');
const router = express.Router();
const { getTemplates } = require('../controllers/templatedController');
const auth = require('../middleware/authMiddleware');

router.get('/templates', auth, getTemplates);

module.exports = router;
