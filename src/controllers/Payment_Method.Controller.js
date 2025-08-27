const Payment_Method = require('../models/Payment_Method.Model');
const User = require('../models/User.Model');

// Helper function to populate Payment_Method relations
const populatePaymentMethodRelations = async (paymentMethod) => {
  const paymentMethodObj = paymentMethod.toObject ? paymentMethod.toObject() : paymentMethod;
  
  // Fetch CreateBy user data
  if (paymentMethod.CreateBy) {
    const createByUser = await User.findOne({ User_id: paymentMethod.CreateBy });
    paymentMethodObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (paymentMethod.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: paymentMethod.UpdatedBy });
    paymentMethodObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return paymentMethodObj;
};

// Create a new payment method
const createPaymentMethod = async (req, res) => {
  try {
    // Check if Payment_Method model is properly imported
    if (!Payment_Method || typeof Payment_Method.findOne !== 'function') {
      console.error('Payment_Method model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const {
      Payment_Method: paymentMethodName,
      Description,
      Status = true
    } = req.body;

    // Check if payment method already exists with same name
    const existingPaymentMethod = await Payment_Method.findOne({ Payment_Method: paymentMethodName });

    if (existingPaymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Payment method with this name already exists'
      });
    }

    const paymentMethodData = {
      Payment_Method: paymentMethodName,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const paymentMethod = new Payment_Method(paymentMethodData);
    await paymentMethod.save();

    res.status(201).json({
      success: true,
      message: 'Payment method created successfully',
      data: paymentMethod
    });

  } catch (error) {
    console.error('Error creating payment method:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all payment methods
const getAllPaymentMethods = async (req, res) => {
  try {
    // Check if Payment_Method model is properly imported
    if (!Payment_Method || typeof Payment_Method.find !== 'function') {
      console.error('Payment_Method model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Payment_Method: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const paymentMethods = await Payment_Method.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const paymentMethodsWithRelations = await Promise.all(paymentMethods.map(populatePaymentMethodRelations));

    const total = await Payment_Method.countDocuments(query);

    res.status(200).json({
      success: true,
      data: paymentMethodsWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching payment methods:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get payment method by ID
const getPaymentMethodById = async (req, res) => {
  try {
    // Check if Payment_Method model is properly imported
    if (!Payment_Method || typeof Payment_Method.findOne !== 'function') {
      console.error('Payment_Method model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { id } = req.params;
    
    const paymentMethod = await Payment_Method.findOne({ Payment_Method_id: id });

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    // Populate relations manually
    const paymentMethodWithRelations = await populatePaymentMethodRelations(paymentMethod);

    res.status(200).json({
      success: true,
      data: paymentMethodWithRelations
    });

  } catch (error) {
    console.error('Error fetching payment method:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update payment method
const updatePaymentMethod = async (req, res) => {
  try {
    // Check if Payment_Method model is properly imported
    if (!Payment_Method || typeof Payment_Method.findOne !== 'function') {
      console.error('Payment_Method model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { 
      id, 
      Payment_Method: paymentMethodName, 
      Description, 
      Status 
    } = req.body;

    // Check if payment method exists
    const existingPaymentMethod = await Payment_Method.findOne({ Payment_Method_id: id });
    if (!existingPaymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    // Check if name is already taken by another payment method
    if (paymentMethodName && paymentMethodName !== existingPaymentMethod.Payment_Method) {
      const duplicatePaymentMethod = await Payment_Method.findOne({
        Payment_Method: paymentMethodName,
        Payment_Method_id: { $ne: id }
      });

      if (duplicatePaymentMethod) {
        return res.status(400).json({
          success: false,
          message: 'Payment method with this name already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedPaymentMethod = await Payment_Method.findOneAndUpdate(
      { Payment_Method_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const paymentMethodWithRelations = await populatePaymentMethodRelations(updatedPaymentMethod);

    res.status(200).json({
      success: true,
      message: 'Payment method updated successfully',
      data: paymentMethodWithRelations
    });

  } catch (error) {
    console.error('Error updating payment method:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete payment method
const deletePaymentMethod = async (req, res) => {
  try {
    // Check if Payment_Method model is properly imported
    if (!Payment_Method || typeof Payment_Method.findOne !== 'function') {
      console.error('Payment_Method model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { id } = req.params;

    const paymentMethod = await Payment_Method.findOne({ Payment_Method_id: id });
    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    await Payment_Method.findOneAndDelete({ Payment_Method_id: id });

    res.status(200).json({
      success: true,
      message: 'Payment method deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting payment method:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete payment method (update status to false)
const softDeletePaymentMethod = async (req, res) => {
  try {
    // Check if Payment_Method model is properly imported
    if (!Payment_Method || typeof Payment_Method.findOne !== 'function') {
      console.error('Payment_Method model is not properly imported or initialized');
      return res.status(500).json({
        success: false,
        message: 'Database model not properly initialized'
      });
    }

    const { id } = req.params;

    const paymentMethod = await Payment_Method.findOne({ Payment_Method_id: id });
    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    const updatedPaymentMethod = await Payment_Method.findOneAndUpdate(
      { Payment_Method_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const paymentMethodWithRelations = await populatePaymentMethodRelations(updatedPaymentMethod);

    res.status(200).json({
      success: true,
      message: 'Payment method deactivated successfully',
      data: paymentMethodWithRelations
    });

  } catch (error) {
    console.error('Error deactivating payment method:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createPaymentMethod,
  getAllPaymentMethods,
  getPaymentMethodById,
  updatePaymentMethod,
  deletePaymentMethod,
  softDeletePaymentMethod
};
