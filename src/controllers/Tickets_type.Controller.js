const TicketsType = require('../models/Tickets_type.Model');

// Create new tickets type
const createTicketsType = async (req, res) => {
    try {
        const { emozi, Tickets_type, Description, expiryDate } = req.body;
        
        const ticketsType = new TicketsType({
            emozi,
            Tickets_type,
            Description,
            expiryDate,
            CreateBy: req.user.user_id
        });

        const savedTicketsType = await ticketsType.save();
        
        res.status(201).json({
            success: true,
            message: 'Tickets type created successfully',
            data: savedTicketsType
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating tickets type',
            error: error.message
        });
    }
};

// Update tickets type
const updateTicketsType = async (req, res) => {
    try {

        const { id ,emozi, Tickets_type, Description, Status, expiryDate } = req.body;
        
        const updateData = {
            emozi,
            Tickets_type,
            Description,
            Status,
            expiryDate,
            UpdatedBy: req.user.user_id,
            UpdatedAt: new Date()
        };

        const updatedTicketsType = await TicketsType.findOneAndUpdate(
            { Tickets_type_id: parseInt(id) },
            updateData,
            { new: true }
        );

        if (!updatedTicketsType) {
            return res.status(404).json({
                success: false,
                message: 'Tickets type not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Tickets type updated successfully',
            data: updatedTicketsType
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating tickets type',
            error: error.message
        });
    }
};

// Get tickets type by ID
const getTicketsTypeById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const ticketsType = await TicketsType.findOne({ Tickets_type_id: parseInt(id) })
            .populate({ path: 'CreateBy', select: 'name email', localField: 'CreateBy', foreignField: 'User_id' })
            .populate({ path: 'UpdatedBy', select: 'name email', localField: 'UpdatedBy', foreignField: 'User_id' });

        if (!ticketsType) {
            return res.status(404).json({
                success: false,
                message: 'Tickets type not found'
            });
        }

        res.status(200).json({
            success: true,
            data: ticketsType
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching tickets type',
            error: error.message
        });
    }
};

// Get all tickets types
const getAllTicketsTypes = async (req, res) => {
    try {
        const ticketsTypes = await TicketsType.find()
            .populate({ path: 'CreateBy', select: 'name email', localField: 'CreateBy', foreignField: 'User_id' })
            .populate({ path: 'UpdatedBy', select: 'name email', localField: 'UpdatedBy', foreignField: 'User_id' })
            .sort({ CreateAt: -1 });

        res.status(200).json({
            success: true,
            count: ticketsTypes.length,
            data: ticketsTypes
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching tickets types',
            error: error.message
        });
    }
};

module.exports = {
    createTicketsType,
    updateTicketsType,
    getTicketsTypeById,
    getAllTicketsTypes
};
