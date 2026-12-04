const express = require('express');
const router = express.Router();
const {
  addOrderItems,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').post(protect, addOrderItems).get(protect, admin, getAllOrders);
router.get('/my-orders', protect, getMyOrders);
router.get('/stats/summary', protect, admin, getOrderStats);
router.get('/:id', protect, getOrderById);
router.patch('/:id/cancel', protect, cancelMyOrder);
router.patch('/:id/status', protect, admin, updateOrderStatus);

module.exports = router;
