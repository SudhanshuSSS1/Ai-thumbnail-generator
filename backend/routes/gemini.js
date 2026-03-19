const express = require('express');
const router = express.Router();
const { chat, rateThumbnail, generateThumbnail, listModels } = require('../controllers/geminiController');
const auth = require('../middleware/authMiddleware');

router.get('/models', listModels);
router.post('/chat', auth, chat);
router.post('/rate', auth, rateThumbnail);
router.post('/generate-thumbnail', auth, generateThumbnail);

module.exports = router;
