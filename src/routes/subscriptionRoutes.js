const express = require('express');
const router = express.Router();
const {
  getPlans,
  subscribe,
  getMySubscription,
  getAllSubscriptions,
  createPlan,
} = require('../controllers/subscriptionController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/plans', getPlans);
router.post('/subscribe/:planId', protect, subscribe);
router.get('/my-subscription', protect, getMySubscription);
router.get('/admin/subscriptions', protect, adminOnly, getAllSubscriptions);
router.post('/admin/plans', protect, adminOnly, createPlan);

module.exports = router;
