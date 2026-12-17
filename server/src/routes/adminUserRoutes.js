const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');
const adminUserController = require('../controllers/adminUserController');

// All endpoints in this router require an authenticated administrator.
router.use(requireAuth, requireAdmin);
router.get('/', adminUserController.getUsers);
router.delete('/:id', adminUserController.deleteUser);

module.exports = router;
