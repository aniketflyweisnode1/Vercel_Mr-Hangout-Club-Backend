const State = require('../models/State.Model');
const Country = require('../models/Country.Model');
const User = require('../models/User.Model');

// Helper function to populate State relations
const populateStateRelations = async (state) => {
  const stateObj = state.toObject ? state.toObject() : state;
  
  // Fetch country data
  const country = await Country.findOne({ country_id: state.country_id });
  stateObj.country = country ? { name: country.name, country_id: country.country_id } : null;
  
  // Fetch CreateBy user data
  if (state.CreateBy) {
    const createByUser = await User.findOne({ User_id: state.CreateBy });
    stateObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (state.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: state.UpdatedBy });
    stateObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return stateObj;
};

// Create a new state
const createState = async (req, res) => {
  try {
    const { name, country_id } = req.body;

    // Check if country exists
    const country = await Country.findOne({ country_id: country_id, Status: true });
    if (!country) {
      return res.status(400).json({
        success: false,
        message: 'Country not found'
      });
    }

    // Check if state with same name already exists in the same country
    const existingState = await State.findOne({ 
      name, 
      Status: true 
    });
    if (existingState) {
      return res.status(400).json({
        success: false,
        message: 'State with this name already exists in this country'
      });
    }

    const state = new State({
      name,
      country_id: country_id,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await state.save();

    // Populate relations manually
    const stateWithRelations = await populateStateRelations(state);

    res.status(201).json({
      success: true,
      message: 'State created successfully',
      data: stateWithRelations
    });
  } catch (error) {
    console.error('Error creating state:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all states with pagination and search
const getAllStates = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', country_id } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Filter by country
    if (country_id) {
      query.country_id = parseInt(country_id);
    }

    const states = await State.find(query)
      .sort({ state_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Populate relations manually
    const statesWithRelations = await Promise.all(states.map(populateStateRelations));

    const totalStates = await State.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'States retrieved successfully',
      data: statesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalStates / limit),
        totalItems: totalStates,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting states:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get state by ID
const getStateById = async (req, res) => {
  try {
    const { id } = req.params;

    const state = await State.findOne({ state_id: parseInt(id), Status: true });

    if (!state) {
      return res.status(404).json({
        success: false,
        message: 'State not found'
      });
    }

    // Populate relations manually
    const stateWithRelations = await populateStateRelations(state);

    res.status(200).json({
      success: true,
      message: 'State retrieved successfully',
      data: stateWithRelations
    });
  } catch (error) {
    console.error('Error getting state by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update state
const updateState = async (req, res) => {
  try {
    const { id, name, country_id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'State ID is required'
      });
    }

    const state = await State.findOne({ state_id: parseInt(id), Status: true });

    if (!state) {
      return res.status(404).json({
        success: false,
        message: 'State not found'
      });
    }

    // Check if country exists (if country_id is being updated)
    if (country_id) {
      const country = await Country.findOne({ country_id: parseInt(country_id), Status: true });
      if (!country) {
        return res.status(400).json({
          success: false,
          message: 'Country not found'
        });
      }
    }

    // Check if name is being updated and if it already exists in the same country
    if (name && name !== state.name) {
      const existingState = await State.findOne({ 
        name, 
        country_id: country_id ? parseInt(country_id) : state.country_id, 
        Status: true, 
        state_id: { $ne: parseInt(id) } 
      });
      
      if (existingState) {
        return res.status(400).json({
          success: false,
          message: 'State with this name already exists in this country'
        });
      }
    }

    const updateData = {
      ...(name && { name }),
      ...(country_id && { country_id: parseInt(country_id) }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedState = await State.findOneAndUpdate(
      { state_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Populate relations manually
    const stateWithRelations = await populateStateRelations(updatedState);

    res.status(200).json({
      success: true,
      message: 'State updated successfully',
      data: stateWithRelations
    });
  } catch (error) {
    console.error('Error updating state:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete state (hard delete)
const deleteState = async (req, res) => {
  try {
    const { id } = req.params;

    const state = await State.findOne({ state_id: parseInt(id) });

    if (!state) {
      return res.status(404).json({
        success: false,
        message: 'State not found'
      });
    }

    await State.findOneAndDelete({ state_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'State deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting state:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete state (deactivate)
const softDeleteState = async (req, res) => {
  try {
    const { id } = req.params;

    const state = await State.findOne({ state_id: parseInt(id), Status: true });

    if (!state) {
      return res.status(404).json({
        success: false,
        message: 'State not found or already deactivated'
      });
    }

    const updatedState = await State.findOneAndUpdate(
      { state_id: parseInt(id) },
      { 
        Status: false, 
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date() 
      },
      { new: true }
    );

    // Populate relations manually
    const stateWithRelations = await populateStateRelations(updatedState);

    res.status(200).json({
      success: true,
      message: 'State deactivated successfully',
      data: stateWithRelations
    });
  } catch (error) {
    console.error('Error deactivating state:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createState,
  getAllStates,
  getStateById,
  updateState,
  deleteState,
  softDeleteState
};
