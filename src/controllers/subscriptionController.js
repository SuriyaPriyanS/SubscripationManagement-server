const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');

// GET /api/plans
const getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true }).sort({ price: 1 });
    res.json({ success: true, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch plans.' });
  }
};

// POST /api/subscribe/:planId
const subscribe = async (req, res) => {
  try {
    const { planId } = req.params;
    const { base } = req.body;
    const userId = req.user._id;

    const plan = await Plan.findById(planId);
    if (!plan || !plan.isActive) {
      return res.status(404).json({ success: false, message: 'Plan not found or inactive.' });
    }

    // Cancel any existing active subscription
    await Subscription.updateMany(
      { user_id: userId, status: 'active' },
      { status: 'cancelled' }
    );

    const startDate = new Date();
    const endDate = new Date();

    // Determine duration based on the selected base or default plan duration
    let durationInDays = plan.duration;
    if (base === 'yearly') {
      durationInDays = 365;
    } else if (base === 'monthly') {
      durationInDays = 30;
    }
    
    endDate.setDate(endDate.getDate() + durationInDays);

    const subscription = await Subscription.create({
      user_id: userId,
      plan_id: plan._id,
      start_date: startDate,
      end_date: endDate,
      base: base || 'monthly',
      status: 'active',
    });

    const populated = await subscription.populate('plan_id');

    res.status(201).json({
      success: true,
      message: `Successfully subscribed to ${plan.name} plan.`,
      data: populated,
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ success: false, message: 'Failed to subscribe.' });
  }
};

// GET /api/my-subscription
const getMySubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      user_id: req.user._id,
      status: 'active',
    })
      .populate('plan_id')
      .sort({ createdAt: -1 });

    if (!subscription) {
      return res.json({
        success: true,
        data: null,
        message: 'No active subscription found.',
      });
    }

    // Auto-expire if end_date passed
    if (new Date() > subscription.end_date) {
      subscription.status = 'expired';
      await subscription.save();
      return res.json({ success: true, data: null, message: 'Subscription has expired.' });
    }

    res.json({ success: true, data: subscription });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch subscription.' });
  }
};

// GET /api/admin/subscriptions
const getAllSubscriptions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const statusFilter = req.query.status;

    const query = statusFilter ? { status: statusFilter } : {};

    const [subscriptions, total] = await Promise.all([
      Subscription.find(query)
        .populate('user_id', 'name email role')
        .populate('plan_id', 'name price duration')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Subscription.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        subscriptions,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch subscriptions.' });
  }
};

// POST /api/admin/plans
const createPlan = async (req, res) => {
  try {
    const { name, price, duration, badge, features } = req.body;
    
    // Simple validation
    if (!name || price === undefined || !duration || !features) {
      return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    const plan = await Plan.create({
      name,
      price,
      duration,
      badge: badge || null,
      features,
    });

    res.status(201).json({
      success: true,
      message: 'Plan created successfully.',
      data: plan,
    });
  } catch (error) {
    console.error('Create plan error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Plan name must be unique.' });
    }
    res.status(500).json({ success: false, message: 'Failed to create plan.' });
  }
};

module.exports = { getPlans, subscribe, getMySubscription, getAllSubscriptions, createPlan };
