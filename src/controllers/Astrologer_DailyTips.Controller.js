const Astrologer_DailyTips = require('../models/Astrologer_DailyTips.Model');
const User = require('../models/User.Model');

// Helper function to populate user data
const populateUserData = async (data) => {
  if (data.CreateBy) {
    const createByUser = await User.findOne({ User_id: data.CreateBy });
    data.CreateBy = createByUser ? {
      User_id: createByUser.User_id,
      name: createByUser.name,
      email: createByUser.email
    } : null;
  }
  if (data.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: data.UpdatedBy });
    data.UpdatedBy = updatedByUser ? {
      User_id: updatedByUser.User_id,
      name: updatedByUser.name,
      email: updatedByUser.email
    } : null;
  }
  return data;
};

// Create new astrologer daily tip
const createAstrologerDailyTip = async (req, res) => {
  try {
    const {
      Heading,
      SubHeading,
      image,
      emozi,
      Description,
      Status = true
    } = req.body;

    const dailyTipData = {
      Heading: Heading.trim(),
      SubHeading: SubHeading.trim(),
      image: image.trim(),
      emozi: emozi.trim(),
      Description: Description.trim(),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const dailyTip = new Astrologer_DailyTips(dailyTipData);
    await dailyTip.save();

    // Populate user data
    const populatedData = await populateUserData(dailyTip.toObject());

    res.status(201).json({
      success: true,
      message: 'Astrologer daily tip created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating astrologer daily tip:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all astrologer daily tips with search and pagination
const getAllAstrologerDailyTips = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    if (search) {
      query.$or = [
        { Heading: { $regex: search, $options: 'i' } },
        { SubHeading: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const dailyTips = await Astrologer_DailyTips.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Astrologer_DailyTips.countDocuments(query);

    // Populate user data for each daily tip
    const populatedDailyTips = await Promise.all(
      dailyTips.map(async (tip) => {
        return await populateUserData(tip.toObject());
      })
    );

    res.status(200).json({
      success: true,
      message: 'Astrologer daily tips retrieved successfully',
      data: populatedDailyTips,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting astrologer daily tips:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get astrologer daily tip by ID
const getAstrologerDailyTipById = async (req, res) => {
  try {
    const { id } = req.params;
    const dailyTip = await Astrologer_DailyTips.findOne({ Astrologer_DailyTips_id: parseInt(id), Status: true });

    if (!dailyTip) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer daily tip not found'
      });
    }

    // Populate user data
    const populatedData = await populateUserData(dailyTip.toObject());

    res.status(200).json({
      success: true,
      message: 'Astrologer daily tip retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error getting astrologer daily tip by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update astrologer daily tip
const updateAstrologerDailyTip = async (req, res) => {
  try {
  
    const {
      id ,
      Heading,
      SubHeading,
      image,
      emozi,
      Description,
      Status
    } = req.body;

    const existingDailyTip = await Astrologer_DailyTips.findOne({ Astrologer_DailyTips_id: parseInt(id) });
    if (!existingDailyTip) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer daily tip not found'
      });
    }

    const updateData = {
      UpdatedBy: req.user?.user_id || null,
      UpdatedAt: new Date()
    };

    if (Heading) updateData.Heading = Heading.trim();
    if (SubHeading) updateData.SubHeading = SubHeading.trim();
    if (image) updateData.image = image.trim();
    if (emozi) updateData.emozi = emozi.trim();
    if (Description) updateData.Description = Description.trim();
    if (Status !== undefined) updateData.Status = Status;

    const updatedDailyTip = await Astrologer_DailyTips.findOneAndUpdate(
      { Astrologer_DailyTips_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Populate user data
    const populatedData = await populateUserData(updatedDailyTip.toObject());

    res.status(200).json({
      success: true,
      message: 'Astrologer daily tip updated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error updating astrologer daily tip:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete astrologer daily tip (hard delete)
const deleteAstrologerDailyTip = async (req, res) => {
  try {
    const { id } = req.params;
    const dailyTip = await Astrologer_DailyTips.findOneAndDelete({ Astrologer_DailyTips_id: parseInt(id) });

    if (!dailyTip) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer daily tip not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Astrologer daily tip deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting astrologer daily tip:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete astrologer daily tip
const softDeleteAstrologerDailyTip = async (req, res) => {
  try {
    const { id } = req.params;
    const dailyTip = await Astrologer_DailyTips.findOneAndUpdate(
      { Astrologer_DailyTips_id: parseInt(id) },
      { 
        Status: false,
        UpdatedBy: req.user?.user_id || null,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    if (!dailyTip) {
      return res.status(404).json({
        success: false,
        message: 'Astrologer daily tip not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Astrologer daily tip deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating astrologer daily tip:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createAstrologerDailyTip,
  getAllAstrologerDailyTips,
  getAstrologerDailyTipById,
  updateAstrologerDailyTip,
  deleteAstrologerDailyTip,
  softDeleteAstrologerDailyTip
};
