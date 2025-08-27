const Payment_Method_details = require('../models/Payment_Method_details.Model');
const Payment_Method = require('../models/Payment_Method.Model');
const User = require('../models/User.Model');

// Helper function to populate Payment_Method_details relations
const populatePaymentMethodDetailsRelations = async (paymentMethodDetails) => {
  const paymentMethodDetailsObj = paymentMethodDetails.toObject ? paymentMethodDetails.toObject() : paymentMethodDetails;
  
  // Fetch Payment_Method data
  if (paymentMethodDetails.Payment_Method_id) {
    const paymentMethod = await Payment_Method.findOne({ Payment_Method_id: paymentMethodDetails.Payment_Method_id });
    paymentMethodDetailsObj.paymentMethod = paymentMethod ? { Payment_Method: paymentMethod.Payment_Method, Description: paymentMethod.Description } : null;
  }
  
  // Fetch CreateBy user data
  if (paymentMethodDetails.CreateBy) {
    const createByUser = await User.findOne({ User_id: paymentMethodDetails.CreateBy });
    paymentMethodDetailsObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (paymentMethodDetails.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: paymentMethodDetails.UpdatedBy });
    paymentMethodDetailsObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return paymentMethodDetailsObj;
};

// Create a new payment method details
const createPaymentMethodDetails = async (req, res) => {
  try {
    const {
      Payment_Method_id,
      Mobile,
      UPI_Id,
      Bank_name,
      Holder_name,
      Account_no,
      IFSC_code,
      MICR_code,
      Description,
      Status = true
    } = req.body;

    // Validate Payment_Method exists
    const paymentMethod = await Payment_Method.findOne({ Payment_Method_id, Status: true });
    if (!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    const paymentMethodDetailsData = {
      Payment_Method_id,
      Mobile,
      UPI_Id,
      Bank_name,
      Holder_name,
      Account_no,
      IFSC_code,
      MICR_code,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const paymentMethodDetails = new Payment_Method_details(paymentMethodDetailsData);
    await paymentMethodDetails.save();

    // Populate relations
    const paymentMethodDetailsWithRelations = await populatePaymentMethodDetailsRelations(paymentMethodDetails);

    res.status(201).json({
      success: true,
      message: 'Payment method details created successfully',
      data: paymentMethodDetailsWithRelations
    });

  } catch (error) {
    console.error('Error creating payment method details:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all payment method details
const getAllPaymentMethodDetails = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, payment_method_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Holder_name: { $regex: search, $options: 'i' } },
        { Mobile: { $regex: search, $options: 'i' } },
        { UPI_Id: { $regex: search, $options: 'i' } },
        { Bank_name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Payment method filter
    if (payment_method_id) {
      query.Payment_Method_id = parseInt(payment_method_id);
    }

    const paymentMethodDetails = await Payment_Method_details.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const paymentMethodDetailsWithRelations = await Promise.all(paymentMethodDetails.map(populatePaymentMethodDetailsRelations));

    const total = await Payment_Method_details.countDocuments(query);

    res.status(200).json({
      success: true,
      data: paymentMethodDetailsWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching payment method details:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get payment method details by ID
const getPaymentMethodDetailsById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const paymentMethodDetails = await Payment_Method_details.findOne({ Payment_Method_details_id: id });

    if (!paymentMethodDetails) {
      return res.status(404).json({
        success: false,
        message: 'Payment method details not found'
      });
    }

    // Populate relations manually
    const paymentMethodDetailsWithRelations = await populatePaymentMethodDetailsRelations(paymentMethodDetails);

    res.status(200).json({
      success: true,
      data: paymentMethodDetailsWithRelations
    });

  } catch (error) {
    console.error('Error fetching payment method details:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update payment method details
const updatePaymentMethodDetails = async (req, res) => {
  try {
    const { 
      id, 
      Payment_Method_id, 
      Mobile, 
      UPI_Id, 
      Bank_name, 
      Holder_name, 
      Account_no, 
      IFSC_code, 
      MICR_code, 
      Description, 
      Status 
    } = req.body;

    // Check if payment method details exists
    const existingPaymentMethodDetails = await Payment_Method_details.findOne({ Payment_Method_details_id: id });
    if (!existingPaymentMethodDetails) {
      return res.status(404).json({
        success: false,
        message: 'Payment method details not found'
      });
    }

    // Validate Payment_Method if changing
    if (Payment_Method_id && Payment_Method_id !== existingPaymentMethodDetails.Payment_Method_id) {
      const paymentMethod = await Payment_Method.findOne({ Payment_Method_id, Status: true });
      if (!paymentMethod) {
        return res.status(400).json({
          success: false,
          message: 'Payment method not found'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedPaymentMethodDetails = await Payment_Method_details.findOneAndUpdate(
      { Payment_Method_details_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const paymentMethodDetailsWithRelations = await populatePaymentMethodDetailsRelations(updatedPaymentMethodDetails);

    res.status(200).json({
      success: true,
      message: 'Payment method details updated successfully',
      data: paymentMethodDetailsWithRelations
    });

  } catch (error) {
    console.error('Error updating payment method details:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete payment method details
const deletePaymentMethodDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const paymentMethodDetails = await Payment_Method_details.findOne({ Payment_Method_details_id: id });
    if (!paymentMethodDetails) {
      return res.status(404).json({
        success: false,
        message: 'Payment method details not found'
      });
    }

    await Payment_Method_details.findOneAndDelete({ Payment_Method_details_id: id });

    res.status(200).json({
      success: true,
      message: 'Payment method details deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting payment method details:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete payment method details (update status to false)
const softDeletePaymentMethodDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const paymentMethodDetails = await Payment_Method_details.findOne({ Payment_Method_details_id: id });
    if (!paymentMethodDetails) {
      return res.status(404).json({
        success: false,
        message: 'Payment method details not found'
      });
    }

    const updatedPaymentMethodDetails = await Payment_Method_details.findOneAndUpdate(
      { Payment_Method_details_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const paymentMethodDetailsWithRelations = await populatePaymentMethodDetailsRelations(updatedPaymentMethodDetails);

    res.status(200).json({
      success: true,
      message: 'Payment method details deactivated successfully',
      data: paymentMethodDetailsWithRelations
    });

  } catch (error) {
    console.error('Error deactivating payment method details:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createPaymentMethodDetails,
  getAllPaymentMethodDetails,
  getPaymentMethodDetailsById,
  updatePaymentMethodDetails,
  deletePaymentMethodDetails,
  softDeletePaymentMethodDetails
};
