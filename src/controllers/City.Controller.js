const City = require('../models/City.Model');
const State = require('../models/State.Model');
const Country = require('../models/Country.Model');
const User = require('../models/User.Model');

// Helper function to populate City relations
const populateCityRelations = async (city) => {
  const cityObj = city.toObject ? city.toObject() : city;
  
  // Fetch state data
  const state = await State.findOne({ state_id: city.state_id });
  if (state) {
    cityObj.state = { name: state.name, state_id: state.state_id };
    
    // Fetch country data for the state
    const country = await Country.findOne({ country_id: state.country_id });
    cityObj.state.country = country ? { name: country.name, country_id: country.country_id } : null;
  } else {
    cityObj.state = null;
  }
  
  // Fetch CreateBy user data
  if (city.CreateBy) {
    const createByUser = await User.findOne({ User_id: city.CreateBy });
    cityObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (city.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: city.UpdatedBy });
    cityObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return cityObj;
};

// Create a new city
const createCity = async (req, res) => {
  try {
    const { name, state_id } = req.body;

    // Check if state exists
    const state = await State.findOne({ state_id: state_id, Status: true });
    if (!state) {
      return res.status(400).json({
        success: false,
        message: 'State not found'
      });
    }

    // Check if city with same name already exists in the same state
    const existingCity = await City.findOne({ 
      name, 
      state_id: state_id, 
      Status: true 
    });
    if (existingCity) {
      return res.status(400).json({
        success: false,
        message: 'City with this name already exists in this state'
      });
    }

    const city = new City({
      name,
      state_id: state_id,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await city.save();

    // Populate relations manually
    const cityWithRelations = await populateCityRelations(city);

    res.status(201).json({
      success: true,
      message: 'City created successfully',
      data: cityWithRelations
    });
  } catch (error) {
    console.error('Error creating city:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all cities with pagination and search
const getAllCities = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', state_id } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Filter by state
    if (state_id) {
      query.state_id = state_id;
    }

    const cities = await City.find(query)
      .sort({ city_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Populate relations manually
    const citiesWithRelations = await Promise.all(cities.map(populateCityRelations));

    const totalCities = await City.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Cities retrieved successfully',
      data: citiesWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCities / limit),
        totalItems: totalCities,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting cities:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get city by ID
const getCityById = async (req, res) => {
  try {
    const { id } = req.params;

    const city = await City.findOne({ city_id: id, Status: true });

    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'City not found'
      });
    }

    // Populate relations manually
    const cityWithRelations = await populateCityRelations(city);

    res.status(200).json({
      success: true,
      message: 'City retrieved successfully',
      data: cityWithRelations
    });
  } catch (error) {
    console.error('Error getting city by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update city
const updateCity = async (req, res) => {
  try {
    const { id, name, state_id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'City ID is required'
      });
    }

    const city = await City.findOne({ city_id: id, Status: true });

    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'City not found'
      });
    }

    // Check if state exists (if state_id is being updated)
    if (state_id) {
      const state = await State.findOne({ state_id: state_id, Status: true });
      if (!state) {
        return res.status(400).json({
          success: false,
          message: 'State not found'
        });
      }
    }

    // Check if name is being updated and if it already exists in the same state
    if (name && name !== city.name) {
      const existingCity = await City.findOne({ 
        name, 
        state_id: state_id ? parseInt(state_id) : city.state_id, 
        Status: true, 
        city_id: { $ne: parseInt(id) } 
      });
      
      if (existingCity) {
        return res.status(400).json({
          success: false,
          message: 'City with this name already exists in this state'
        });
      }
    }

    const updateData = {
      ...(name && { name }),
      ...(state_id && { state_id: parseInt(state_id) }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedCity = await City.findOneAndUpdate(
      { city_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Populate relations manually
    const cityWithRelations = await populateCityRelations(updatedCity);

    res.status(200).json({
      success: true,
      message: 'City updated successfully',
      data: cityWithRelations
    });
  } catch (error) {
    console.error('Error updating city:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete city (hard delete)
const deleteCity = async (req, res) => {
  try {
    const { id } = req.params;

    const city = await City.findOne({ city_id: parseInt(id) });

    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'City not found'
      });
    }

    await City.findOneAndDelete({ city_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'City deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting city:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete city (deactivate)
const softDeleteCity = async (req, res) => {
  try {
    const { id } = req.params;

    const city = await City.findOne({ city_id: parseInt(id), Status: true });

    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'City not found or already deactivated'
      });
    }

    const updatedCity = await City.findOneAndUpdate(
      { city_id: parseInt(id) },
      { 
        Status: false, 
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date() 
      },
      { new: true }
    );

    // Populate relations manually
    const cityWithRelations = await populateCityRelations(updatedCity);

    res.status(200).json({
      success: true,
      message: 'City deactivated successfully',
      data: cityWithRelations
    });
  } catch (error) {
    console.error('Error deactivating city:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createCity,
  getAllCities,
  getCityById,
  updateCity,
  deleteCity,
  softDeleteCity
};
