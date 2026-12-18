const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const auth = require('../middleware/auth');
const { getMe, updateMe, listUsers, getUserById, uploadAvatar } = require('../controllers/userController');
const { isCloudinaryConfigured } = require('../utils/cloudinary');

const useCloudinary = isCloudinaryConfigured();
let storage;

if (useCloudinary) {
  // Store file in memory, then upload to Cloudinary in controller.
  storage = multer.memoryStorage();
} else {
  const avatarsDir = path.resolve(__dirname, '../../uploads/avatars');
  fs.mkdirSync(avatarsDir, { recursive: true });
  storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, avatarsDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
      cb(null, `${req.user._id}-${Date.now()}${safeExt}`);
    },
  });
}

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  },
});

router.use(auth);
router.get('/me', getMe);
router.put('/me', updateMe);
router.post('/me/avatar', upload.single('avatar'), uploadAvatar);
router.get('/', listUsers);
router.get('/:id', getUserById);

module.exports = router;
