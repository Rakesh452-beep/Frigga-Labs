const router = require('express').Router();
const auth = require('../middleware/auth');
const { listMessages, sendMessage } = require('../controllers/messageController');

router.use(auth);
router.get('/:connectionId', listMessages);
router.post('/:connectionId', sendMessage);

module.exports = router;
