const Schedule_Call = require('../models/Schedule_Call.Model');
const Book_your_Slot_Astologer = require('../models/Book_your_Slot_Astologer.Model');
const Call_type = require('../models/Call_type.Model');
const Transaction = require('../models/Transaction.Model');
const Wallet = require('../models/Wallet.Model');
const User = require('../models/User.Model');

// Create a new schedule call with transaction and wallet balance deduction
const createScheduleCall = async (req, res) => {
  try {
    const { 
      Call_type_id,
      emozi, 
      images, 
      Date: scheduleDate, 
      Time, 
      Remarks, 
      Astologer_id, 
      Prices, 
      expiryDate 
    } = req.body;

    // Validate required fields
    if (!Call_type_id || !emozi || !scheduleDate || !Time || !Astologer_id || !Prices || !expiryDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: Call_type_id, emozi, Date, Time, Astologer_id, Prices, expiryDate'
      });
    }

    // Check if call type exists
    const callType = await Call_type.findOne({ Call_type_id: parseInt(Call_type_id), Status: true });
    if (!callType) {
      return res.status(404).json({
        success: false,
        message: 'Call type not found'
      });
    }

    // Check if astrologer exists
    const astrologer = await User.findOne({ User_id: Astologer_id, Status: true });
    if (!astrologer) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer not found'
      });
    }

    // Check if user has sufficient balance
    const userWallet = await Wallet.findOne({ 
      user_id: req.user.user_id, 
      Status: true 
    });

    if (!userWallet || userWallet.Amount < Prices) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient wallet balance'
      });
    }

    // Create transaction
    const transaction = new Transaction({
      transaction_type_id: 1, // Assuming 1 is for schedule call payment
      'Send-By-User_id': req.user.user_id,
      AmountType_id: 1, // Assuming 1 is for debit
      Amount: Prices,
      walletType_id: userWallet.WalletType_id,
      Transaction_status: 'Success',
      Payment_Method_details_id: 1, // Assuming 1 is for wallet payment
      Transaction_No: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      CreateBy: req.user.user_id
    });

    await transaction.save();

    // Deduct balance from wallet
    userWallet.Amount -= Prices;
    userWallet.UpdatedBy = req.user.user_id;
    await userWallet.save();

    // Create schedule call
    const scheduleCall = new Schedule_Call({
      Call_type_id: parseInt(Call_type_id),
      emozi,
      images: images || [],
      Date: new Date(scheduleDate),
      Time,
      Remarks,
      Astologer_id,
      Prices: Number(Prices),
      payment_status: 'Success',
      Trangaction_id: transaction.Transaction_id,
      expiryDate: new Date(expiryDate),
      CreateBy: req.user.user_id
    });

    await scheduleCall.save();

    // Automatically create Book_your_Slot_Astologer entry
    const bookSlot = new Book_your_Slot_Astologer({
      emozi: scheduleCall.emozi,
      images: scheduleCall.images,
      Date: scheduleCall.Date,
      Time: scheduleCall.Time,
      Remarks: scheduleCall.Remarks,
      Astologer_id: scheduleCall.Astologer_id,
      Prices: scheduleCall.Prices,
      payment_status: scheduleCall.payment_status,
      Trangaction_id: scheduleCall.Trangaction_id,
      expiryDate: scheduleCall.expiryDate,
      CreateBy: scheduleCall.CreateBy
    });

    await bookSlot.save();

    res.status(201).json({
      success: true,
      message: 'Schedule call created successfully',
      data: {
        scheduleCall,
        bookSlot: {
          Book_Slot_id: bookSlot.Book_Slot_id,
          emozi: bookSlot.emozi,
          Date: bookSlot.Date,
          Time: bookSlot.Time,
          Astologer_id: bookSlot.Astologer_id,
          Prices: bookSlot.Prices,
          payment_status: bookSlot.payment_status
        },
        transaction: {
          Transaction_id: transaction.Transaction_id,
          Transaction_No: transaction.Transaction_No,
          Amount: transaction.Amount
        },
        remainingBalance: userWallet.Amount
      }
    });
  } catch (error) {
    console.error('Error creating schedule call:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all schedule calls with pagination and search
const getAllScheduleCalls = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { emozi: { $regex: search, $options: 'i' } },
        { Remarks: { $regex: search, $options: 'i' } },
        { Time: { $regex: search, $options: 'i' } }
      ];
    }

    const scheduleCalls = await Schedule_Call.find(query)
      .sort({ Schedule_Call_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedScheduleCalls = await Promise.all(scheduleCalls.map(async (scheduleCall) => {
      const callType = await Call_type.findOne({ Call_type_id: scheduleCall.Call_type_id }, 'Call_type emozi Description');
      const astrologer = await User.findOne({ User_id: scheduleCall.Astologer_id }, 'name email mobile');
      const creator = await User.findOne({ User_id: scheduleCall.CreateBy }, 'name email mobile');
      const updater = scheduleCall.UpdatedBy ? await User.findOne({ User_id: scheduleCall.UpdatedBy }, 'name email mobile') : null;
      const transaction = scheduleCall.Trangaction_id ? await Transaction.findOne({ Transaction_id: scheduleCall.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;

      return {
        ...scheduleCall.toObject(),
        Call_type_id: callType,
        Astologer_id: astrologer,
        CreateBy: creator,
        UpdatedBy: updater,
        Trangaction_id: transaction
      };
    }));

    const totalScheduleCalls = await Schedule_Call.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Schedule calls retrieved successfully',
      data: populatedScheduleCalls,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalScheduleCalls / limit),
        totalItems: totalScheduleCalls,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting schedule calls:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get schedule call by ID
const getScheduleCallById = async (req, res) => {
  try {
    const { id } = req.params;

    const scheduleCall = await Schedule_Call.findOne({ 
      Schedule_Call_id: parseInt(id), 
      Status: true 
    });

    if (!scheduleCall) {
      return res.status(404).json({
        success: false,
        message: 'Schedule call not found'
      });
    }

    // Manually populate user data
    const callType = await Call_type.findOne({ Call_type_id: scheduleCall.Call_type_id }, 'Call_type emozi Description');
    const astrologer = await User.findOne({ User_id: scheduleCall.Astologer_id }, 'name email mobile');
    const creator = await User.findOne({ User_id: scheduleCall.CreateBy }, 'name email mobile');
    const updater = scheduleCall.UpdatedBy ? await User.findOne({ User_id: scheduleCall.UpdatedBy }, 'name email mobile') : null;
    const transaction = scheduleCall.Trangaction_id ? await Transaction.findOne({ Transaction_id: scheduleCall.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;
    
    // Get associated book slot
    const bookSlot = await Book_your_Slot_Astologer.findOne({ 
      Date: scheduleCall.Date,
      Time: scheduleCall.Time,
      Astologer_id: scheduleCall.Astologer_id,
      CreateBy: scheduleCall.CreateBy,
      Status: true
    }, 'Book_Slot_id emozi Date Time Astologer_id Prices payment_status');

    const populatedScheduleCall = {
      ...scheduleCall.toObject(),
      Call_type_id: callType,
      Astologer_id: astrologer,
      CreateBy: creator,
      UpdatedBy: updater,
      Trangaction_id: transaction,
      associatedBookSlot: bookSlot
    };

    res.status(200).json({
      success: true,
      message: 'Schedule call retrieved successfully',
      data: populatedScheduleCall
    });
  } catch (error) {
    console.error('Error getting schedule call by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get schedule calls by Astologer ID
const getScheduleCallsByAstologerId = async (req, res) => {
  try {
    const { astologerId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Check if astologer exists
    const astrologer = await User.findOne({ User_id: parseInt(astologerId), Status: true });
    if (!astrologer) {
      return res.status(404).json({
        success: false,
        message: 'Astologer not found'
      });
    }

    const scheduleCalls = await Schedule_Call.find({ 
      Astologer_id: parseInt(astologerId), 
      Status: true 
    })
    .sort({ Schedule_Call_id: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    // Manually populate user data
    const populatedScheduleCalls = await Promise.all(scheduleCalls.map(async (scheduleCall) => {
      const callType = await Call_type.findOne({ Call_type_id: scheduleCall.Call_type_id }, 'Call_type emozi Description');
      const creator = await User.findOne({ User_id: scheduleCall.CreateBy }, 'name email mobile');
      const updater = scheduleCall.UpdatedBy ? await User.findOne({ User_id: scheduleCall.UpdatedBy }, 'name email mobile') : null;
      const transaction = scheduleCall.Trangaction_id ? await Transaction.findOne({ Transaction_id: scheduleCall.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;

      return {
        ...scheduleCall.toObject(),
        Call_type_id: callType,
        CreateBy: creator,
        UpdatedBy: updater,
        Trangaction_id: transaction
      };
    }));

    const totalScheduleCalls = await Schedule_Call.countDocuments({ 
      Astologer_id: parseInt(astologerId), 
      Status: true 
    });

    res.status(200).json({
      success: true,
      message: 'Schedule calls retrieved successfully',
      data: populatedScheduleCalls,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalScheduleCalls / limit),
        totalItems: totalScheduleCalls,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting schedule calls by astologer ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get schedule calls by authenticated user
const getScheduleCallsByAuth = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const scheduleCalls = await Schedule_Call.find({ 
      CreateBy: req.user.user_id, 
      Status: true 
    })
    .sort({ Schedule_Call_id: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    // Manually populate user data
    const populatedScheduleCalls = await Promise.all(scheduleCalls.map(async (scheduleCall) => {
      const callType = await Call_type.findOne({ Call_type_id: scheduleCall.Call_type_id }, 'Call_type emozi Description');
      const astrologer = await User.findOne({ User_id: scheduleCall.Astologer_id }, 'name email mobile');
      const updater = scheduleCall.UpdatedBy ? await User.findOne({ User_id: scheduleCall.UpdatedBy }, 'name email mobile') : null;
      const transaction = scheduleCall.Trangaction_id ? await Transaction.findOne({ Transaction_id: scheduleCall.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;

      return {
        ...scheduleCall.toObject(),
        Call_type_id: callType,
        Astologer_id: astrologer,
        UpdatedBy: updater,
        Trangaction_id: transaction
      };
    }));

    const totalScheduleCalls = await Schedule_Call.countDocuments({ 
      CreateBy: req.user.user_id, 
      Status: true 
    });

    res.status(200).json({
      success: true,
      message: 'Schedule calls retrieved successfully',
      data: populatedScheduleCalls,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalScheduleCalls / limit),
        totalItems: totalScheduleCalls,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting schedule calls by auth:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update schedule call
const updateScheduleCall = async (req, res) => {
  try {
    const { 
      id, 
      Call_type_id,
      emozi, 
      images, 
      Date: scheduleDate, 
      Time, 
      Remarks, 
      Prices, 
      expiryDate 
    } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Schedule call ID is required'
      });
    }

    const scheduleCall = await Schedule_Call.findOne({ 
      Schedule_Call_id: parseInt(id), 
      Status: true 
    });

    if (!scheduleCall) {
      return res.status(404).json({
        success: false,
        message: 'Schedule call not found'
      });
    }

    // Only allow updates if payment is pending
    if (scheduleCall.payment_status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update schedule call after payment is processed'
      });
    }

    const updateData = {
      ...(Call_type_id && { Call_type_id: parseInt(Call_type_id) }),
      ...(emozi && { emozi }),
      ...(images && { images }),
      ...(scheduleDate && { Date: new Date(scheduleDate) }),
      ...(Time && { Time }),
      ...(Remarks && { Remarks }),
      ...(Prices && { Prices: Number(Prices) }),
      ...(expiryDate && { expiryDate: new Date(expiryDate) }),
      UpdatedBy: req.user.user_id,
      UpdatedAt: new Date()
    };

    const updatedScheduleCall = await Schedule_Call.findOneAndUpdate(
      { Schedule_Call_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const callType = await Call_type.findOne({ Call_type_id: updatedScheduleCall.Call_type_id }, 'Call_type emozi Description');
    const astrologer = await User.findOne({ User_id: updatedScheduleCall.Astologer_id }, 'name email mobile');
    const creator = await User.findOne({ User_id: updatedScheduleCall.CreateBy }, 'name email mobile');
    const updater = updatedScheduleCall.UpdatedBy ? await User.findOne({ User_id: updatedScheduleCall.UpdatedBy }, 'name email mobile') : null;
    const transaction = updatedScheduleCall.Trangaction_id ? await Transaction.findOne({ Transaction_id: updatedScheduleCall.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;

    const populatedUpdatedScheduleCall = {
      ...updatedScheduleCall.toObject(),
      Call_type_id: callType,
      Astologer_id: astrologer,
      CreateBy: creator,
      UpdatedBy: updater,
      Trangaction_id: transaction
    };

    res.status(200).json({
      success: true,
      message: 'Schedule call updated successfully',
      data: populatedUpdatedScheduleCall
    });
  } catch (error) {
    console.error('Error updating schedule call:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get associated book slot for a schedule call
const getAssociatedBookSlot = async (req, res) => {
  try {
    const { scheduleCallId } = req.params;

    // First get the schedule call
    const scheduleCall = await Schedule_Call.findOne({ 
      Schedule_Call_id: parseInt(scheduleCallId), 
      Status: true 
    });

    if (!scheduleCall) {
      return res.status(404).json({
        success: false,
        message: 'Schedule call not found'
      });
    }

    // Find the associated book slot
    const bookSlot = await Book_your_Slot_Astologer.findOne({ 
      Date: scheduleCall.Date,
      Time: scheduleCall.Time,
      Astologer_id: scheduleCall.Astologer_id,
      CreateBy: scheduleCall.CreateBy,
      Status: true
    });

    if (!bookSlot) {
      return res.status(404).json({
        success: false,
        message: 'Associated book slot not found'
      });
    }

    // Manually populate book slot data
    const astrologer = await User.findOne({ User_id: bookSlot.Astologer_id }, 'name email mobile');
    const creator = await User.findOne({ User_id: bookSlot.CreateBy }, 'name email mobile');
    const updater = bookSlot.UpdatedBy ? await User.findOne({ User_id: bookSlot.UpdatedBy }, 'name email mobile') : null;
    const transaction = bookSlot.Trangaction_id ? await Transaction.findOne({ Transaction_id: bookSlot.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;

    const populatedBookSlot = {
      ...bookSlot.toObject(),
      Astologer_id: astrologer,
      CreateBy: creator,
      UpdatedBy: updater,
      Trangaction_id: transaction
    };

    res.status(200).json({
      success: true,
      message: 'Associated book slot retrieved successfully',
      data: populatedBookSlot
    });
  } catch (error) {
    console.error('Error getting associated book slot:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createScheduleCall,
  getAllScheduleCalls,
  getScheduleCallById,
  getScheduleCallsByAstologerId,
  getScheduleCallsByAuth,
  updateScheduleCall,
  getAssociatedBookSlot
};
