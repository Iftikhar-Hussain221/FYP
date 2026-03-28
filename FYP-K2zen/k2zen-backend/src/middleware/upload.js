const multer = require('multer');
const path = require('path');
const fs = require('fs');
const AppError = require('../utils/AppError');

// Ensure upload directories exist
const createUploadDirs = () => {
  const dirs = [
    'uploads/packages',
    'uploads/hotels',
    'uploads/cars',
    'uploads/users',
    'uploads/temp'
  ];
  
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

createUploadDirs();

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/';
    const url = req.originalUrl || req.baseUrl || '';
    
    if (url.includes('package')) {
      uploadPath += 'packages/';
    } else if (url.includes('hotel')) {
      uploadPath += 'hotels/';
    } else if (url.includes('car')) {
      uploadPath += 'cars/';
    } else if (url.includes('user') || url.includes('profile')) {
      uploadPath += 'users/';
    } else {
      uploadPath += 'temp/';
    }
    
    console.log(`[STORAGE] Target path: ${uploadPath} for URL: ${url}`);
    
    // Ensure directory exists (last minute check)
    if (!fs.existsSync(uploadPath)) {
      console.log(`[STORAGE] Creating missing directory: ${uploadPath}`);
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|svg/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new AppError('Only image files are allowed (jpeg, jpg, png, gif, webp, svg)', 400));
  }
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// Handle multiple file uploads
const uploadPackageImages = upload.fields([
  { name: 'featuredImage', maxCount: 1 },
  { name: 'galleryImages', maxCount: 10 }
]);

const uploadHotelImages = upload.any();

const uploadCarImages = upload.fields([
  { name: 'featuredImage', maxCount: 1 },
  { name: 'galleryImages', maxCount: 5 }
]);

const uploadUserImage = upload.single('profileImage');

const uploadMultiple = upload.array('images', 10);

module.exports = {
  upload,
  uploadPackageImages,
  uploadHotelImages,
  uploadCarImages,
  uploadUserImage,
  uploadMultiple
};
// const multer = require('multer');
// const path = require('path');
// const fs = require('fs');
// const AppError = require('../utils/AppError');

// // Ensure upload directories exist
// const createUploadDirs = () => {
//   const dirs = [
//     'uploads/packages',
//     'uploads/hotels',
//     'uploads/cars',
//     'uploads/users',
//     'uploads/temp'
//   ];
  
//   dirs.forEach(dir => {
//     if (!fs.existsSync(dir)) {
//       fs.mkdirSync(dir, { recursive: true });
//       console.log(`Created directory: ${dir}`);
//     }
//   });
// };

// createUploadDirs();

// // Configure storage
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     let uploadPath = 'uploads/';
    
//     if (req.baseUrl && req.baseUrl.includes('profile')) {
//       uploadPath += 'users/';
//     } else if (req.baseUrl && req.baseUrl.includes('package')) {
//       uploadPath += 'packages/';
//     } else if (req.baseUrl && req.baseUrl.includes('hotel')) {
//       uploadPath += 'hotels/';
//     } else if (req.baseUrl && req.baseUrl.includes('car')) {
//       uploadPath += 'cars/';
//     } else {
//       uploadPath += 'temp/';
//     }
    
//     cb(null, uploadPath);
//   },
//   filename: (req, file, cb) => {
//     const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
//     const ext = path.extname(file.originalname);
//     // Use fieldname instead of hardcoded 'profile'
//     cb(null, file.fieldname + '-' + uniqueSuffix + ext);
//   }
// });

// // File filter
// const fileFilter = (req, file, cb) => {
//   const allowedTypes = /jpeg|jpg|png|gif|webp/;
//   const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
//   const mimetype = allowedTypes.test(file.mimetype);

//   if (mimetype && extname) {
//     return cb(null, true);
//   } else {
//     cb(new AppError('Only image files are allowed (jpeg, jpg, png, gif, webp)', 400));
//   }
// };

// // Create multer upload instance
// const upload = multer({
//   storage: storage,
//   limits: {
//     fileSize: 5 * 1024 * 1024 // 5MB limit
//   },
//   fileFilter: fileFilter
// });

// // Export different upload configurations
// const uploadUserImage = upload.single('profileImage');

// // For package images - allows multiple images
// const uploadPackageImages = upload.fields([
//   { name: 'featuredImage', maxCount: 1 },
//   { name: 'galleryImages', maxCount: 10 }
// ]);

// // For hotel images
// const uploadHotelImages = upload.fields([
//   { name: 'featuredImage', maxCount: 1 },
//   { name: 'galleryImages', maxCount: 10 }
// ]);

// // For car images
// const uploadCarImages = upload.fields([
//   { name: 'featuredImage', maxCount: 1 },
//   { name: 'galleryImages', maxCount: 5 }
// ]);

// // For multiple image uploads
// const uploadMultiple = upload.array('images', 10);

// module.exports = {
//   upload,
//   uploadUserImage,
//   uploadPackageImages,
//   uploadHotelImages,
//   uploadCarImages,
//   uploadMultiple
// };