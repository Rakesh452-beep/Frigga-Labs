const router = require('express').Router();
const auth = require('../middleware/auth');
const { sendRequest, listMine, respond } = require('../controllers/connectionController');

router.use(auth);
router.post('/', sendRequest);
router.get('/', listMine);
router.put('/:id', respond);

module.exports = router;
