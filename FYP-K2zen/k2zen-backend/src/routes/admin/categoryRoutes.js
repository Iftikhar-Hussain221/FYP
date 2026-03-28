const express = require('express');
const router = express.Router();
const {
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory
} = require('../../controllers/admin/categoryController');

const { protect } = require('../../middleware/auth');
const { authorize } = require('../../middleware/roleCheck');

// All routes require authentication and admin role
router.use(protect, authorize('admin'));

router.route('/')
    .get(getAllCategories)
    .post(createCategory);

router.route('/:id')
    .put(updateCategory)
    .delete(deleteCategory);

module.exports = router;
