const Country = require('../models/Country.Model');

// Create a new country
const createCountry = async (req, res) => {
  try {
    const { name } = req.body;

    // Check if country with same name already exists
    const existingCountry = await Country.findOne({ name, Status: true });
    if (existingCountry) {
      return res.status(400).json({
        success: false,
        message: 'Country with this name already exists'
      });
    }

    const country = new Country({
      name,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await country.save();

    res.status(201).json({
      success: true,
      message: 'Country created successfully',
      data: country
    });
  } catch (error) {
    console.error('Error creating country:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all countries with pagination and search
const getAllCountries = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const countries = await Country.find(query)
      .sort({ country_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalCountries = await Country.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Countries retrieved successfully',
      data: countries,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCountries / limit),
        totalItems: totalCountries,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting countries:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get country by ID
const getCountryById = async (req, res) => {
  try {
    const { id } = req.params;

    const country = await Country.findOne({ country_id: parseInt(id), Status: true });

    if (!country) {
      return res.status(404).json({
        success: false,
        message: 'Country not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Country retrieved successfully',
      data: country
    });
  } catch (error) {
    console.error('Error getting country by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update country
const updateCountry = async (req, res) => {
  try {
    const { id, name } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Country ID is required'
      });
    }

    const country = await Country.findOne({ country_id: parseInt(id), Status: true });

    if (!country) {
      return res.status(404).json({
        success: false,
        message: 'Country not found'
      });
    }

    // Check if name is being updated and if it already exists
    if (name && name !== country.name) {
      const existingCountry = await Country.findOne({ 
        name, 
        Status: true, 
        country_id: { $ne: parseInt(id) } 
      });
      
      if (existingCountry) {
        return res.status(400).json({
          success: false,
          message: 'Country with this name already exists'
        });
      }
    }

    const updateData = {
      ...(name && { name }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedCountry = await Country.findOneAndUpdate(
      { country_id: parseInt(id) },
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Country updated successfully',
      data: updatedCountry
    });
  } catch (error) {
    console.error('Error updating country:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete country (hard delete)
const deleteCountry = async (req, res) => {
  try {
    const { id } = req.params;

    const country = await Country.findOne({ country_id: parseInt(id) });

    if (!country) {
      return res.status(404).json({
        success: false,
        message: 'Country not found'
      });
    }

    await Country.findOneAndDelete({ country_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Country deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting country:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete country (deactivate)
const softDeleteCountry = async (req, res) => {
  try {
    const { id } = req.params;

    const country = await Country.findOne({ country_id: parseInt(id), Status: true });

    if (!country) {
      return res.status(404).json({
        success: false,
        message: 'Country not found or already deactivated'
      });
    }

    await Country.findOneAndUpdate(
      { country_id: parseInt(id) },
      { 
        Status: false, 
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date() 
      }
    );

    res.status(200).json({
      success: true,
      message: 'Country deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating country:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createCountry,
  getAllCountries,
  getCountryById,
  updateCountry,
  deleteCountry,
  softDeleteCountry
};
