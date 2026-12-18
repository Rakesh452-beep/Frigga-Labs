const router = require('express').Router();
const { register, login, me, verifyOtp, resendOtp } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/register', register);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/login', login);
router.get('/me', auth, me);

module.exports = router;
