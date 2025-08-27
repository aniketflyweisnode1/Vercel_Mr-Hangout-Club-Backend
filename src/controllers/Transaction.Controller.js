const Transaction = require('../models/Transaction.Model');
const User = require('../models/User.Model');
const Transaction_Type = require('../models/Transaction_Type.Model');
const AmountType = require('../models/AmountType.Model');
const WalletType = require('../models/WalletType.Model');
const Payment_Method_details = require('../models/Payment_Method_details.Model');
const { updateWalletAmount } = require('./Wallet.Controller');

// Helper function to populate Transaction relations
const populateTransactionRelations = async (transaction) => {
  const transactionObj = transaction.toObject ? transaction.toObject() : transaction;
  
  // Fetch Transaction_Type data
  if (transaction.transaction_type_id) {
    const transactionType = await Transaction_Type.findOne({ transaction_type_id: transaction.transaction_type_id });
    transactionObj.transactionType = transactionType ? { transaction_type: transactionType.transaction_type, emozi: transactionType.emozi } : null;
  }
  
  // Fetch Send-By-User data
  if (transaction['Send-By-User_id']) {
    const sendByUser = await User.findOne({ User_id: transaction['Send-By-User_id'] });
    transactionObj.sendByUser = sendByUser ? { name: sendByUser.name, email: sendByUser.email } : null;
  }
  
  // Fetch AmountType data
  if (transaction.AmountType_id) {
    const amountType = await AmountType.findOne({ AmountType_id: transaction.AmountType_id });
    transactionObj.amountType = amountType ? { AmountType: amountType.AmountType, Description: amountType.Description } : null;
  }
  
  // Fetch WalletType data
  if (transaction.walletType_id) {
    const walletType = await WalletType.findOne({ walletType_id: transaction.walletType_id });
    transactionObj.walletType = walletType ? { walletType: walletType.walletType, Description: walletType.Description } : null;
  }
  
  // Fetch Payment_Method_details data
  if (transaction.Payment_Method_details_id) {
    const paymentMethodDetails = await Payment_Method_details.findOne({ Payment_Method_details_id: transaction.Payment_Method_details_id });
    transactionObj.paymentMethodDetails = paymentMethodDetails ? { 
      Holder_name: paymentMethodDetails.Holder_name,
      Mobile: paymentMethodDetails.Mobile,
      Bank_name: paymentMethodDetails.Bank_name
    } : null;
  }
  
  // Fetch CreateBy user data
  if (transaction.CreateBy) {
    const createByUser = await User.findOne({ User_id: transaction.CreateBy });
    transactionObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (transaction.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: transaction.UpdatedBy });
    transactionObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return transactionObj;
};

// Generate unique transaction number
const generateTransactionNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `TXN${timestamp}${random}`;
};

// Create a new transaction
const createTransaction = async (req, res) => {
  try {
    const {
      transaction_type_id,
      'Send-By-User_id': sendByUserId,
      AmountType_id,
      Amount,
      walletType_id,
      Transaction_status = 'Pending',
      Payment_Method_details_id,
      Status = true
    } = req.body;

    // Validate foreign key references
    const transactionType = await Transaction_Type.findOne({ transaction_type_id, Status: true });
    if (!transactionType) {
      return res.status(400).json({
        success: false,
        message: 'Transaction type not found'
      });
    }

    const sendByUser = await User.findOne({ User_id: sendByUserId });
    if (!sendByUser) {
      return res.status(400).json({
        success: false,
        message: 'Send by user not found'
      });
    }

    const amountType = await AmountType.findOne({ AmountType_id, Status: true });
    if (!amountType) {
      return res.status(400).json({
        success: false,
        message: 'Amount type not found'
      });
    }

    const walletType = await WalletType.findOne({ walletType_id, Status: true });
    if (!walletType) {
      return res.status(400).json({
        success: false,
        message: 'Wallet type not found'
      });
    }

    const paymentMethodDetails = await Payment_Method_details.findOne({ Payment_Method_details_id, Status: true });
    if (!paymentMethodDetails) {
      return res.status(400).json({
        success: false,
        message: 'Payment method details not found'
      });
    }

    const transactionData = {
      transaction_type_id,
      'Send-By-User_id': sendByUserId,
      AmountType_id,
      Amount,
      walletType_id,
      Transaction_status,
      Payment_Method_details_id,
      Transaction_No: generateTransactionNumber(),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const transaction = new Transaction(transactionData);
    await transaction.save();

    // If transaction is successful, update wallet
    if (Transaction_status === 'Success') {
      try {
        await updateWalletAmount(walletType_id, sendByUserId, Amount, true);
      } catch (walletError) {
        console.error('Error updating wallet for successful transaction:', walletError);
        // Update transaction status to failed if wallet update fails
        await Transaction.findOneAndUpdate(
          { Transaction_id: transaction.Transaction_id },
          { 
            Transaction_status: 'Failed',
            UpdatedAt: new Date()
          }
        );
        
        return res.status(500).json({
          success: false,
          message: 'Transaction created but wallet update failed',
          data: transaction
        });
      }
    }

    // Populate relations
    const transactionWithRelations = await populateTransactionRelations(transaction);

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transactionWithRelations
    });

  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all transactions
const getAllTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, transaction_status, user_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Transaction_No: { $regex: search, $options: 'i' } },
        { Amount: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Transaction status filter
    if (transaction_status) {
      query.Transaction_status = transaction_status;
    }

    // User filter
    if (user_id) {
      query['Send-By-User_id'] = parseInt(user_id);
    }

    const transactions = await Transaction.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const transactionsWithRelations = await Promise.all(transactions.map(populateTransactionRelations));

    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      data: transactionsWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get transaction by ID
const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const transaction = await Transaction.findOne({ Transaction_id: id });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Populate relations manually
    const transactionWithRelations = await populateTransactionRelations(transaction);

    res.status(200).json({
      success: true,
      data: transactionWithRelations
    });

  } catch (error) {
    console.error('Error fetching transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update transaction status
const updateTransactionStatus = async (req, res) => {
  try {
    const { 
      id, 
      Transaction_status 
    } = req.body;

    // Check if transaction exists
    const existingTransaction = await Transaction.findOne({ Transaction_id: id });
    if (!existingTransaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // If updating to Success and it wasn't Success before, update wallet
    if (Transaction_status === 'Success' && existingTransaction.Transaction_status !== 'Success') {
      try {
        await updateWalletAmount(
          existingTransaction.walletType_id, 
          existingTransaction['Send-By-User_id'], 
          existingTransaction.Amount, 
          true
        );
      } catch (walletError) {
        console.error('Error updating wallet for transaction status change:', walletError);
        return res.status(500).json({
          success: false,
          message: 'Failed to update wallet',
          error: walletError.message
        });
      }
    }

    // If updating from Success to something else, reverse the wallet update
    if (existingTransaction.Transaction_status === 'Success' && Transaction_status !== 'Success') {
      try {
        await updateWalletAmount(
          existingTransaction.walletType_id, 
          existingTransaction['Send-By-User_id'], 
          existingTransaction.Amount, 
          false
        );
      } catch (walletError) {
        console.error('Error reversing wallet update:', walletError);
        return res.status(500).json({
          success: false,
          message: 'Failed to reverse wallet update',
          error: walletError.message
        });
      }
    }

    const updateData = {
      Transaction_status,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedTransaction = await Transaction.findOneAndUpdate(
      { Transaction_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const transactionWithRelations = await populateTransactionRelations(updatedTransaction);

    res.status(200).json({
      success: true,
      message: 'Transaction status updated successfully',
      data: transactionWithRelations
    });

  } catch (error) {
    console.error('Error updating transaction status:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update transaction
const updateTransaction = async (req, res) => {
  try {
    const { 
      id, 
      transaction_type_id, 
      'Send-By-User_id': sendByUserId, 
      AmountType_id, 
      Amount, 
      walletType_id, 
      Transaction_status, 
      Payment_Method_details_id, 
      Status 
    } = req.body;

    // Check if transaction exists
    const existingTransaction = await Transaction.findOne({ Transaction_id: id });
    if (!existingTransaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedTransaction = await Transaction.findOneAndUpdate(
      { Transaction_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const transactionWithRelations = await populateTransactionRelations(updatedTransaction);

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      data: transactionWithRelations
    });

  } catch (error) {
    console.error('Error updating transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete transaction
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({ Transaction_id: id });
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    await Transaction.findOneAndDelete({ Transaction_id: id });

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete transaction (update status to false)
const softDeleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({ Transaction_id: id });
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    const updatedTransaction = await Transaction.findOneAndUpdate(
      { Transaction_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const transactionWithRelations = await populateTransactionRelations(updatedTransaction);

    res.status(200).json({
      success: true,
      message: 'Transaction deactivated successfully',
      data: transactionWithRelations
    });

  } catch (error) {
    console.error('Error deactivating transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransactionStatus,
  updateTransaction,
  deleteTransaction,
  softDeleteTransaction
};
