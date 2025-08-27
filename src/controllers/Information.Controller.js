const Information = require('../models/Information.Model');
const User = require('../models/User.Model');

// Helper function to populate Information relations
const populateInformationRelations = async (information) => {
  const informationObj = information.toObject ? information.toObject() : information;

  // Fetch CreateBy user data
  if (information.CreateBy) {
    const createByUser = await User.findOne({ User_id: information.CreateBy });
    informationObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (information.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: information.UpdatedBy });
    informationObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return informationObj;
};

// Create a new information
const createInformation = async (req, res) => {
  try {
    const {
      Emozi,
      Images,
      Heading,
      SubHeading,
      Description,
      Status = true,
      expiryDate
    } = req.body;

    const informationData = {
      Emozi,
      Images: Array.isArray(Images) ? Images : [],
      Heading,
      SubHeading,
      Description,
      Status,
      expiryDate: new Date(expiryDate),
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const information = new Information(informationData);
    await information.save();

    // Populate relations manually
    const informationWithRelations = await populateInformationRelations(information);

    res.status(201).json({
      success: true,
      message: 'Information created successfully',
      data: informationWithRelations
    });

  } catch (error) {
    console.error('Error creating information:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all information
const getAllInformation = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { Heading: { $regex: search, $options: 'i' } },
        { SubHeading: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const skip = (page - 1) * limit;
    
    const information = await Information.find(query)
      .sort({ CreateAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Information.countDocuments(query);

    // Populate relations for each information
    const informationWithRelations = await Promise.all(
      information.map(info => populateInformationRelations(info))
    );

    res.status(200).json({
      success: true,
      message: 'Information retrieved successfully',
      data: informationWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error getting information:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get information by ID
const getInformationById = async (req, res) => {
  try {
    const { id } = req.params;

    const information = await Information.findOne({ Information_id: parseInt(id) });

    if (!information) {
      return res.status(404).json({
        success: false,
        message: 'Information not found'
      });
    }

    // Populate relations manually
    const informationWithRelations = await populateInformationRelations(information);

    res.status(200).json({
      success: true,
      message: 'Information retrieved successfully',
      data: informationWithRelations
    });

  } catch (error) {
    console.error('Error getting information by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update information
const updateInformation = async (req, res) => {
  try {
    const { 
      Information_id,
      Emozi,
      Images,
      Heading,
      SubHeading,
      Description,
      Status,
      expiryDate
    } = req.body;

    const information = await Information.findOne({ Information_id: parseInt(Information_id) });

    if (!information) {
      return res.status(404).json({
        success: false,
        message: 'Information not found'
      });
    }

    // Update fields
    if (Emozi !== undefined) information.Emozi = Emozi;
    if (Images !== undefined) information.Images = Array.isArray(Images) ? Images : [];
    if (Heading !== undefined) information.Heading = Heading;
    if (SubHeading !== undefined) information.SubHeading = SubHeading;
    if (Description !== undefined) information.Description = Description;
    if (Status !== undefined) information.Status = Status;
    if (expiryDate !== undefined) information.expiryDate = new Date(expiryDate);
    
    information.UpdatedBy = req.user?.user_id || null;
    information.UpdatedAt = new Date();

    await information.save();

    // Populate relations manually
    const informationWithRelations = await populateInformationRelations(information);

    res.status(200).json({
      success: true,
      message: 'Information updated successfully',
      data: informationWithRelations
    });

  } catch (error) {
    console.error('Error updating information:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete information
const deleteInformation = async (req, res) => {
  try {
    const { id } = req.params;

    const information = await Information.findOne({ Information_id: parseInt(id) });

    if (!information) {
      return res.status(404).json({
        success: false,
        message: 'Information not found'
      });
    }

    await Information.deleteOne({ Information_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Information deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting information:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete information (deactivate)
const softDeleteInformation = async (req, res) => {
  try {
    const { id } = req.params;

    const information = await Information.findOne({ Information_id: parseInt(id) });

    if (!information) {
      return res.status(404).json({
        success: false,
        message: 'Information not found'
      });
    }

    information.Status = false;
    information.UpdatedBy = req.user?.user_id || null;
    information.UpdatedAt = new Date();

    await information.save();

    res.status(200).json({
      success: true,
      message: 'Information deactivated successfully'
    });

  } catch (error) {
    console.error('Error deactivating information:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createInformation,
  getAllInformation,
  getInformationById,
  updateInformation,
  deleteInformation,
  softDeleteInformation
};
