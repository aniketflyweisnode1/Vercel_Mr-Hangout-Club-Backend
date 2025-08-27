const Favourite_Hosts = require('../models/Favourite_Hosts.Model');
const User = require('../models/User.Model');

// Create a new favourite host
const createFavouriteHost = async (req, res) => {
  try {
    const { Host_id, user_id, TotalCalls } = req.body;

    // Validate foreign key references
    const host = await User.findOne({ User_id: Host_id, Status: true });
    if (!host) {
      return res.status(400).json({
        success: false,
        message: 'Host not found'
      });
    }

    const user = await User.findOne({ User_id: user_id, Status: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if favourite host already exists for this user and host
    const existingFavouriteHost = await Favourite_Hosts.findOne({ 
      Host_id: Number(Host_id), 
      user_id: Number(user_id), 
      Status: true 
    });
    
    if (existingFavouriteHost) {
      return res.status(400).json({
        success: false,
        message: 'This host is already in your favourites'
      });
    }

    const favouriteHost = new Favourite_Hosts({
      Host_id: Number(Host_id),
      user_id: Number(user_id),
      TotalCalls: TotalCalls || 0,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await favouriteHost.save();

    res.status(201).json({
      success: true,
      message: 'Favourite host created successfully',
      data: favouriteHost
    });
  } catch (error) {
    console.error('Error creating favourite host:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all favourite hosts with pagination and search
const getAllFavouriteHosts = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', user_id, Host_id } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { TotalCalls: { $regex: search, $options: 'i' } }
      ];
    }

    // Add filters
    if (user_id) {
      query.user_id = Number(user_id);
    }

    if (Host_id) {
      query.Host_id = Number(Host_id);
    }

    const favouriteHosts = await Favourite_Hosts.find(query)
      .sort({ Favourite_Hosts_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalFavouriteHosts = await Favourite_Hosts.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Favourite hosts retrieved successfully',
      data: favouriteHosts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalFavouriteHosts / limit),
        totalItems: totalFavouriteHosts,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting favourite hosts:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get favourite host by ID
const getFavouriteHostById = async (req, res) => {
  try {
    const { id } = req.params;

    const favouriteHost = await Favourite_Hosts.findOne({ 
      Favourite_Hosts_id: parseInt(id), 
      Status: true 
    });

    if (!favouriteHost) {
      return res.status(404).json({
        success: false,
        message: 'Favourite host not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Favourite host retrieved successfully',
      data: favouriteHost
    });
  } catch (error) {
    console.error('Error getting favourite host by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update favourite host
const updateFavouriteHost = async (req, res) => {
  try {
    const { id, Host_id, user_id, TotalCalls } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Favourite host ID is required'
      });
    }

    const favouriteHost = await Favourite_Hosts.findOne({ 
      Favourite_Hosts_id: parseInt(id), 
      Status: true 
    });

    if (!favouriteHost) {
      return res.status(404).json({
        success: false,
        message: 'Favourite host not found'
      });
    }

    // Validate foreign key references if being updated
    if (Host_id) {
      const host = await User.findOne({ User_id: Host_id, Status: true });
      if (!host) {
        return res.status(400).json({
          success: false,
          message: 'Host not found'
        });
      }
    }

    if (user_id) {
      const user = await User.findOne({ User_id: user_id, Status: true });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    // Check if the new combination already exists (if Host_id or user_id is being updated)
    if ((Host_id && Host_id !== favouriteHost.Host_id) || (user_id && user_id !== favouriteHost.user_id)) {
      const newHostId = Host_id || favouriteHost.Host_id;
      const newUserId = user_id || favouriteHost.user_id;
      
      const existingFavouriteHost = await Favourite_Hosts.findOne({ 
        Host_id: Number(newHostId), 
        user_id: Number(newUserId), 
        Status: true,
        Favourite_Hosts_id: { $ne: parseInt(id) }
      });
      
      if (existingFavouriteHost) {
        return res.status(400).json({
          success: false,
          message: 'This host is already in your favourites'
        });
      }
    }

    const updateData = {
      ...(Host_id && { Host_id: Number(Host_id) }),
      ...(user_id && { user_id: Number(user_id) }),
      ...(TotalCalls !== undefined && { TotalCalls: Number(TotalCalls) }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedFavouriteHost = await Favourite_Hosts.findOneAndUpdate(
      { Favourite_Hosts_id: parseInt(id) },
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Favourite host updated successfully',
      data: updatedFavouriteHost
    });
  } catch (error) {
    console.error('Error updating favourite host:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete favourite host (hard delete)
const deleteFavouriteHost = async (req, res) => {
  try {
    const { id } = req.params;

    const favouriteHost = await Favourite_Hosts.findOne({ 
      Favourite_Hosts_id: parseInt(id) 
    });

    if (!favouriteHost) {
      return res.status(404).json({
        success: false,
        message: 'Favourite host not found'
      });
    }

    await Favourite_Hosts.deleteOne({ Favourite_Hosts_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Favourite host deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting favourite host:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete favourite host (deactivate)
const softDeleteFavouriteHost = async (req, res) => {
  try {
    const { id } = req.params;

    const favouriteHost = await Favourite_Hosts.findOne({ 
      Favourite_Hosts_id: parseInt(id), 
      Status: true 
    });

    if (!favouriteHost) {
      return res.status(404).json({
        success: false,
        message: 'Favourite host not found'
      });
    }

    favouriteHost.Status = false;
    favouriteHost.UpdatedBy = req.user?.user_id;
    favouriteHost.UpdatedAt = new Date();
    await favouriteHost.save();

    res.status(200).json({
      success: true,
      message: 'Favourite host deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating favourite host:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createFavouriteHost,
  getAllFavouriteHosts,
  getFavouriteHostById,
  updateFavouriteHost,
  deleteFavouriteHost,
  softDeleteFavouriteHost
};
