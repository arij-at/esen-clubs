const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const UPLOAD_ROOT = path.resolve(__dirname, '../uploads');

const STORAGE = {
  clubs: path.join(UPLOAD_ROOT, 'clubs'),
  events: path.join(UPLOAD_ROOT, 'events')
};

for (const dir of Object.values(STORAGE)) {
  fs.mkdirSync(dir, { recursive: true });
}

const ALLOWED_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

function makeStorage(subdir) {
  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, STORAGE[subdir]),
    filename: (req, file, cb) => {
      const name = crypto.randomBytes(12).toString('hex') + ALLOWED_TYPES[file.mimetype];
      cb(null, name);
    }
  });
}

function makeUploader(subdir) {
  return multer({
    storage: makeStorage(subdir),
    limits: { fileSize: 3 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (ALLOWED_TYPES[file.mimetype]) return cb(null, true);
      cb(new Error('Only JPG, PNG or WebP images are allowed.'));
    }
  });
}

module.exports = { UPLOAD_ROOT, makeUploader };
