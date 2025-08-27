const Role = require('../models/Role.Model');

// Create a new role
const createRole = async (req, res) => {
  try {
    const { name } = req.body;

    // Check if role with same name already exists
    const existingRole = await Role.findOne({ name, Status: true });
    if (existingRole) {
      return res.status(400).json({
        success: false,
        message: 'Role with this name already exists'
      });
    }

    const role = new Role({
      name,
      CreateBy: req.user?.user_id,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await role.save();

    res.status(201).json({
      success: true,
      message: 'Role created successfully',
      data: role
    });
  } catch (error) {
    console.error('Error creating role:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all roles with pagination and search
const getAllRoles = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const roles = await Role.find(query)
      .sort({ role_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalRoles = await Role.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Roles retrieved successfully',
      data: roles,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalRoles / limit),
        totalItems: totalRoles,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting roles:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get role by ID
const getRoleById = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await Role.findOne({ role_id: parseInt(id), Status: true });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Role retrieved successfully',
      data: role
    });
  } catch (error) {
    console.error('Error getting role by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update role
const updateRole = async (req, res) => {
  try {
    const { id, name } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Role ID is required'
      });
    }

    const role = await Role.findOne({ role_id: parseInt(id), Status: true });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    // Check if name is being updated and if it already exists
    if (name && name !== role.name) {
      const existingRole = await Role.findOne({ 
        name, 
        Status: true, 
        role_id: { $ne: parseInt(id) } 
      });
      
      if (existingRole) {
        return res.status(400).json({
          success: false,
          message: 'Role with this name already exists'
        });
      }
    }

    const updateData = {
      ...(name && { name }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedRole = await Role.findOneAndUpdate(
      { role_id: parseInt(id) },
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Role updated successfully',
      data: updatedRole
    });
  } catch (error) {
    console.error('Error updating role:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete role (hard delete)
const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await Role.findOne({ role_id: parseInt(id) });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    await Role.deleteOne({ role_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'Role deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting role:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete role (deactivate)
const softDeleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await Role.findOne({ role_id: parseInt(id), Status: true });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found or already deactivated'
      });
    }

    await Role.findOneAndUpdate(
      { role_id: parseInt(id) },
      { 
        Status: false, 
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date() 
      }
    );

    res.status(200).json({
      success: true,
      message: 'Role deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating role:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  softDeleteRole
};
