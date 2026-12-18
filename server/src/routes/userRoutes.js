const router = require('express').Router();
const auth = require('../middleware/auth');
const { getMe, updateMe, listUsers, getUserById } = require('../controllers/userController');

router.use(auth);
router.get('/me', getMe);
router.put('/me', updateMe);
router.get('/', listUsers);
router.get('/:id', getUserById);

module.exports = router;
