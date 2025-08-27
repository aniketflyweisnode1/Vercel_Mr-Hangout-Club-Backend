const Book_your_Slot_Astologer = require('../models/Book_your_Slot_Astologer.Model');
const Transaction = require('../models/Transaction.Model');
const Wallet = require('../models/Wallet.Model');
const User = require('../models/User.Model');

// Create a new book slot with transaction and wallet balance deduction
const createBookSlot = async (req, res) => {
  try {
    const { 
      emozi, 
      images, 
      Date: bookingDate, 
      Time, 
      Remarks, 
      Astologer_id, 
      Prices, 
      expiryDate 
    } = req.body;

    // Validate required fields
    if (!emozi || !bookingDate || !Time || !Astologer_id || !Prices || !expiryDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: emozi, Date, Time, Astologer_id, Prices, expiryDate'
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
      transaction_type_id: 1, // Assuming 1 is for booking payment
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

    // Create book slot
    const bookSlot = new Book_your_Slot_Astologer({
      emozi,
      images: images || [],
      Date: new Date(bookingDate),
      Time,
      Remarks,
      Astologer_id,
      Prices: Number(Prices),
      payment_status: 'Success',
      Trangaction_id: transaction.Transaction_id,
      expiryDate: new Date(expiryDate),
      CreateBy: req.user.user_id
    });

    await bookSlot.save();

    res.status(201).json({
      success: true,
      message: 'Book slot created successfully',
      data: {
        bookSlot,
        transaction: {
          Transaction_id: transaction.Transaction_id,
          Transaction_No: transaction.Transaction_No,
          Amount: transaction.Amount
        },
        remainingBalance: userWallet.Amount
      }
    });
  } catch (error) {
    console.error('Error creating book slot:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all book slots with pagination and search
const getAllBookSlots = async (req, res) => {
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

    const bookSlots = await Book_your_Slot_Astologer.find(query)
      .sort({ Book_Slot_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedBookSlots = await Promise.all(bookSlots.map(async (bookSlot) => {
      const astrologer = await User.findOne({ User_id: bookSlot.Astologer_id }, 'name email mobile');
      const creator = await User.findOne({ User_id: bookSlot.CreateBy }, 'name email mobile');
      const updater = bookSlot.UpdatedBy ? await User.findOne({ User_id: bookSlot.UpdatedBy }, 'name email mobile') : null;
      const transaction = bookSlot.Trangaction_id ? await Transaction.findOne({ Transaction_id: bookSlot.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;

      return {
        ...bookSlot.toObject(),
        Astologer_id: astrologer,
        CreateBy: creator,
        UpdatedBy: updater,
        Trangaction_id: transaction
      };
    }));

    const totalBookSlots = await Book_your_Slot_Astologer.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Book slots retrieved successfully',
      data: populatedBookSlots,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalBookSlots / limit),
        totalItems: totalBookSlots,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting book slots:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get book slot by ID
const getBookSlotById = async (req, res) => {
  try {
    const { id } = req.params;

    const bookSlot = await Book_your_Slot_Astologer.findOne({ 
      Book_Slot_id: parseInt(id), 
      Status: true 
    });

    if (!bookSlot) {
      return res.status(404).json({
        success: false,
        message: 'Book slot not found'
      });
    }

    // Manually populate user data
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
      message: 'Book slot retrieved successfully',
      data: populatedBookSlot
    });
  } catch (error) {
    console.error('Error getting book slot by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get book slots by Astologer ID
const getBookSlotsByAstologerId = async (req, res) => {
  try {
    const { astologerId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Check if astologer exists
    const astologer = await User.findOne({ User_id: parseInt(astologerId), Status: true });
    if (!astologer) {
      return res.status(404).json({
        success: false,
        message: 'Astologer not found'
      });
    }

    const bookSlots = await Book_your_Slot_Astologer.find({ 
      Astologer_id: parseInt(astologerId), 
      Status: true 
    })
    .sort({ Book_Slot_id: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    // Manually populate user data
    const populatedBookSlots = await Promise.all(bookSlots.map(async (bookSlot) => {
      const creator = await User.findOne({ User_id: bookSlot.CreateBy }, 'name email mobile');
      const updater = bookSlot.UpdatedBy ? await User.findOne({ User_id: bookSlot.UpdatedBy }, 'name email mobile') : null;
      const transaction = bookSlot.Trangaction_id ? await Transaction.findOne({ Transaction_id: bookSlot.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;

      return {
        ...bookSlot.toObject(),
        CreateBy: creator,
        UpdatedBy: updater,
        Trangaction_id: transaction
      };
    }));

    const totalBookSlots = await Book_your_Slot_Astologer.countDocuments({ 
      Astologer_id: parseInt(astologerId), 
      Status: true 
    });

    res.status(200).json({
      success: true,
      message: 'Book slots retrieved successfully',
      data: populatedBookSlots,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalBookSlots / limit),
        totalItems: totalBookSlots,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting book slots by astologer ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get book slots by authenticated user
const getBookSlotsByAuth = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const bookSlots = await Book_your_Slot_Astologer.find({ 
      CreateBy: req.user.user_id, 
      Status: true 
    })
    .sort({ Book_Slot_id: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    // Manually populate user data
    const populatedBookSlots = await Promise.all(bookSlots.map(async (bookSlot) => {
      const astrologer = await User.findOne({ User_id: bookSlot.Astologer_id }, 'name email mobile');
      const updater = bookSlot.UpdatedBy ? await User.findOne({ User_id: bookSlot.UpdatedBy }, 'name email mobile') : null;
      const transaction = bookSlot.Trangaction_id ? await Transaction.findOne({ Transaction_id: bookSlot.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;

      return {
        ...bookSlot.toObject(),
        Astologer_id: astrologer,
        UpdatedBy: updater,
        Trangaction_id: transaction
      };
    }));

    const totalBookSlots = await Book_your_Slot_Astologer.countDocuments({ 
      CreateBy: req.user.user_id, 
      Status: true 
    });

    res.status(200).json({
      success: true,
      message: 'Book slots retrieved successfully',
      data: populatedBookSlots,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalBookSlots / limit),
        totalItems: totalBookSlots,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting book slots by auth:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update book slot
const updateBookSlot = async (req, res) => {
  try {
    const { 
      id, 
      emozi, 
      images, 
      Date: bookingDate, 
      Time, 
      Remarks, 
      Prices, 
      expiryDate 
    } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Book slot ID is required'
      });
    }

    const bookSlot = await Book_your_Slot_Astologer.findOne({ 
      Book_Slot_id: parseInt(id), 
      Status: true 
    });

    if (!bookSlot) {
      return res.status(404).json({
        success: false,
        message: 'Book slot not found'
      });
          }
      // Only allow updates if payment is pending
    if (bookSlot.payment_status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update book slot after payment is processed'
      });
    }

    const updateData = {
      ...(emozi && { emozi }),
      ...(images && { images }),
      ...(bookingDate && { Date: new Date(bookingDate) }),
      ...(Time && { Time }),
      ...(Remarks && { Remarks }),
      ...(Prices && { Prices: Number(Prices) }),
      ...(expiryDate && { expiryDate: new Date(expiryDate) }),
      UpdatedBy: req.user.user_id,
      UpdatedAt: new Date()
    };

    const updatedBookSlot = await Book_your_Slot_Astologer.findOneAndUpdate(
      { Book_Slot_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const astrologer = await User.findOne({ User_id: updatedBookSlot.Astologer_id }, 'name email mobile');
    const creator = await User.findOne({ User_id: updatedBookSlot.CreateBy }, 'name email mobile');
    const updater = updatedBookSlot.UpdatedBy ? await User.findOne({ User_id: updatedBookSlot.UpdatedBy }, 'name email mobile') : null;
    const transaction = updatedBookSlot.Trangaction_id ? await Transaction.findOne({ Transaction_id: updatedBookSlot.Trangaction_id }, 'Transaction_No Amount Transaction_status') : null;

    const populatedUpdatedBookSlot = {
      ...updatedBookSlot.toObject(),
      Astologer_id: astrologer,
      CreateBy: creator,
      UpdatedBy: updater,
      Trangaction_id: transaction
    };

    res.status(200).json({
      success: true,
      message: 'Book slot updated successfully',
      data: populatedUpdatedBookSlot
    });
  } catch (error) {
    console.error('Error updating book slot:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createBookSlot,
  getAllBookSlots,
  getBookSlotById,
  getBookSlotsByAstologerId,
  getBookSlotsByAuth,
  updateBookSlot
};
