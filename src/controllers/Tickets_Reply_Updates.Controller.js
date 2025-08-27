const TicketsReplyUpdates = require('../models/Tickets_Reply_Updates.Model');

// Update reply
const updateReply = async (req, res) => {
    try {
      
        const { id, ReplyDescription, Images, Tickets_Status, Status } = req.body;
        
        const updateData = {
            ReplyDescription,
            Images,
            Tickets_Status,
            Status,
            UpdatedBy: req.user.user_id,
            UpdatedAt: new Date()
        };

        const updatedReply = await TicketsReplyUpdates.findOneAndUpdate(
            { Tickets_Reply_Updates_id: parseInt(id) },
            updateData,
            { new: true }
        );

        if (!updatedReply) {
            return res.status(404).json({
                success: false,
                message: 'Reply not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Reply updated successfully',
            data: updatedReply
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating reply',
            error: error.message
        });
    }
};

// Get reply by ID
const getReplyById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const reply = await TicketsReplyUpdates.findOne({ Tickets_Reply_Updates_id: parseInt(id) })
            .populate({ path: 'Tickets_id', localField: 'Tickets_id', foreignField: 'Tickets_id' })
            .populate({ path: 'CreateBy', select: 'name email', localField: 'CreateBy', foreignField: 'User_id' })
            .populate({ path: 'UpdatedBy', select: 'name email', localField: 'UpdatedBy', foreignField: 'User_id' });

        if (!reply) {
            return res.status(404).json({
                success: false,
                message: 'Reply not found'
            });
        }

        res.status(200).json({
            success: true,
            data: reply
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching reply',
            error: error.message
        });
    }
};

// Get all replies
const getAllReplies = async (req, res) => {
    try {
        const replies = await TicketsReplyUpdates.find()
            .populate({ path: 'Tickets_id', localField: 'Tickets_id', foreignField: 'Tickets_id' })
            .populate({ path: 'CreateBy', select: 'name email', localField: 'CreateBy', foreignField: 'User_id' })
            .populate({ path: 'UpdatedBy', select: 'name email', localField: 'UpdatedBy', foreignField: 'User_id' })
            .sort({ CreateAt: -1 });

        res.status(200).json({
            success: true,
            count: replies.length,
            data: replies
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching replies',
            error: error.message
        });
    }
};

// Get replies by ticket ID
const getRepliesByTicketId = async (req, res) => {
    try {
        const { ticketId } = req.params;
        
        const replies = await TicketsReplyUpdates.find({ Tickets_id: parseInt(ticketId) })
            .populate({ path: 'CreateBy', select: 'name email', localField: 'CreateBy', foreignField: 'User_id' })
            .populate({ path: 'UpdatedBy', select: 'name email', localField: 'UpdatedBy', foreignField: 'User_id' })
            .sort({ CreateAt: -1 });

        res.status(200).json({
            success: true,
            count: replies.length,
            data: replies
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching replies for ticket',
            error: error.message
        });
    }
};

module.exports = {
    updateReply,
    getReplyById,
    getAllReplies,
    getRepliesByTicketId
};
