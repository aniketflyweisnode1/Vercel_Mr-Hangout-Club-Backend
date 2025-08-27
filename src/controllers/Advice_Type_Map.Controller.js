const Advice_Type_Map = require('../models/Advice_Type_Map.Model');
const Advice_type = require('../models/Advice_type.Model');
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

// Helper function to populate related data
const populateRelatedData = async (data) => {
  if (data.Advice_type_id) {
    const adviceType = await Advice_type.findOne({ Advice_type_id: data.Advice_type_id });
    data.Advice_type = adviceType ? {
      Advice_type_id: adviceType.Advice_type_id,
      Advice_type: adviceType.Advice_type,
      emozi: adviceType.emozi,
      Description: adviceType.Description
    } : null;
  }
  if (data.user_id) {
    const user = await User.findOne({ User_id: data.user_id });
    data.user = user ? {
      User_id: user.User_id,
      name: user.name,
      email: user.email
    } : null;
  }
  return data;
};

// Create new advice type map
const createAdviceTypeMap = async (req, res) => {
  try {
    const {
      Advice_type_id,
      user_id,
      emozi,
      Description,
      Status = true
    } = req.body;

    // Validate Advice_type_id exists
    const adviceType = await Advice_type.findOne({ Advice_type_id: parseInt(Advice_type_id), Status: true });
    if (!adviceType) {
      return res.status(400).json({
        success: false,
        message: 'Advice type not found'
      });
    }

    // Validate user_id exists
    const user = await User.findOne({ User_id: parseInt(user_id), Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if mapping already exists
    const existingMapping = await Advice_Type_Map.findOne({ 
      Advice_type_id: parseInt(Advice_type_id), 
      user_id: parseInt(user_id) 
    });
    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: 'Advice type mapping already exists for this user'
      });
    }

    const adviceTypeMapData = {
      Advice_type_id: parseInt(Advice_type_id),
      user_id: parseInt(user_id),
      emozi: emozi.trim(),
      Description: Description.trim(),
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const adviceTypeMap = new Advice_Type_Map(adviceTypeMapData);
    await adviceTypeMap.save();

    // Populate user and related data
    let populatedData = await populateUserData(adviceTypeMap.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(201).json({
      success: true,
      message: 'Advice type mapping created successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error creating advice type mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all advice type mappings with search and pagination
const getAllAdviceTypeMaps = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    if (search) {
      query.$or = [
        { Description: { $regex: search, $options: 'i' } },
        { emozi: { $regex: search, $options: 'i' } }
      ];
    }

    const adviceTypeMaps = await Advice_Type_Map.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Advice_Type_Map.countDocuments(query);

    // Populate user and related data for each mapping
    const populatedAdviceTypeMaps = await Promise.all(
      adviceTypeMaps.map(async (mapping) => {
        let populatedData = await populateUserData(mapping.toObject());
        return await populateRelatedData(populatedData);
      })
    );

    res.status(200).json({
      success: true,
      message: 'Advice type mappings retrieved successfully',
      data: populatedAdviceTypeMaps,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting advice type mappings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get advice type mapping by ID
const getAdviceTypeMapById = async (req, res) => {
  try {
    const { id } = req.params;
    const adviceTypeMap = await Advice_Type_Map.findOne({ Advice_Type_Map_id: parseInt(id), Status: true });

    if (!adviceTypeMap) {
      return res.status(404).json({
        success: false,
        message: 'Advice type mapping not found'
      });
    }

    // Populate user and related data
    let populatedData = await populateUserData(adviceTypeMap.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(200).json({
      success: true,
      message: 'Advice type mapping retrieved successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error getting advice type mapping by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get advice type mappings by user ID
const getAdviceTypeMapsByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;
    const adviceTypeMaps = await Advice_Type_Map.find({ user_id: parseInt(user_id), Status: true })
      .sort({ CreateAt: -1 });

    // Populate user and related data for each mapping
    const populatedAdviceTypeMaps = await Promise.all(
      adviceTypeMaps.map(async (mapping) => {
        let populatedData = await populateUserData(mapping.toObject());
        return await populateRelatedData(populatedData);
      })
    );

    res.status(200).json({
      success: true,
      message: 'Advice type mappings retrieved successfully',
      data: populatedAdviceTypeMaps
    });
  } catch (error) {
    console.error('Error getting advice type mappings by user ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update advice type mapping
const updateAdviceTypeMap = async (req, res) => {
  try {
    const {
      id,
      Advice_type_id,
      user_id,
      emozi,
      Description,
      Status
    } = req.body;

    const existingMapping = await Advice_Type_Map.findOne({ Advice_Type_Map_id: parseInt(id) });
    if (!existingMapping) {
      return res.status(404).json({
        success: false,
        message: 'Advice type mapping not found'
      });
    }

    // Validate Advice_type_id if provided
    if (Advice_type_id) {
      const adviceType = await Advice_type.findOne({ Advice_type_id: parseInt(Advice_type_id), Status: true });
      if (!adviceType) {
        return res.status(400).json({
          success: false,
          message: 'Advice type not found'
        });
      }
    }

    // Validate user_id if provided
    if (user_id) {
      const user = await User.findOne({ User_id: parseInt(user_id), Status: true });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    // Check if new mapping already exists (excluding current record)
    if (Advice_type_id && user_id) {
      const duplicateMapping = await Advice_Type_Map.findOne({ 
        Advice_type_id: parseInt(Advice_type_id),
        user_id: parseInt(user_id),
        Advice_Type_Map_id: { $ne: parseInt(id) }
      });
      if (duplicateMapping) {
        return res.status(400).json({
          success: false,
          message: 'Advice type mapping already exists for this user'
        });
      }
    }

    const updateData = {
      UpdatedBy: req.user?.user_id || null,
      UpdatedAt: new Date()
    };

    if (Advice_type_id) updateData.Advice_type_id = parseInt(Advice_type_id);
    if (user_id) updateData.user_id = parseInt(user_id);
    if (emozi) updateData.emozi = emozi.trim();
    if (Description) updateData.Description = Description.trim();
    if (Status !== undefined) updateData.Status = Status;

    const updatedMapping = await Advice_Type_Map.findOneAndUpdate(
        { Advice_Type_Map_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Populate user and related data
    let populatedData = await populateUserData(updatedMapping.toObject());
    populatedData = await populateRelatedData(populatedData);

    res.status(200).json({
      success: true,
      message: 'Advice type mapping updated successfully',
      data: populatedData
    });
  } catch (error) {
    console.error('Error updating advice type mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete advice type mapping (hard delete)
const deleteAdviceTypeMap = async (req, res) => {
  try {
    const { id } = req.params;
    const adviceTypeMap = await Advice_Type_Map.findOneAndDelete({ Advice_Type_Map_id: parseInt(id) });

    if (!adviceTypeMap) {
      return res.status(404).json({
        success: false,
        message: 'Advice type mapping not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Advice type mapping deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting advice type mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete advice type mapping
const softDeleteAdviceTypeMap = async (req, res) => {
  try {
    const { id } = req.params;
    const adviceTypeMap = await Advice_Type_Map.findOneAndUpdate(
      { Advice_Type_Map_id: parseInt(id) },
      { 
        Status: false,
        UpdatedBy: req.user?.user_id || null,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    if (!adviceTypeMap) {
      return res.status(404).json({
        success: false,
        message: 'Advice type mapping not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Advice type mapping deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating advice type mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createAdviceTypeMap,
  getAllAdviceTypeMaps,
  getAdviceTypeMapById,
  getAdviceTypeMapsByUserId,
  updateAdviceTypeMap,
  deleteAdviceTypeMap,
  softDeleteAdviceTypeMap
};
