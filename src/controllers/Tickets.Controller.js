const Tickets = require('../models/Tickets.Model');
const TicketsReplyUpdates = require('../models/Tickets_Reply_Updates.Model');
const { generateTicketNumber } = require('../utils/ticketNumberGenerator');

// Create new ticket
const createTicket = async (req, res) => {
    try {
        const { Tickets_type_id, Description, Images } = req.body;
        
        // Generate unique ticket number
        const ticketNo = await generateTicketNumber();
        
        const ticket = new Tickets({
            Ticket_No: ticketNo,
            Tickets_type_id,
            Description,
            Images,
            CreateBy: req.user.user_id
        });

        const savedTicket = await ticket.save();
        
        res.status(201).json({
            success: true,
            message: 'Ticket created successfully',
            data: savedTicket
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating ticket',
            error: error.message
        });
    }
};

// Update ticket
const updateTicket = async (req, res) => {
    try {
    
        const {id,Tickets_type_id, Description, Images, IsAssigned, LastReply, Tickets_Status, Status } = req.body;
        
        const updateData = {
            Tickets_type_id,
            Description,
            Images,
            IsAssigned,
            LastReply,
            Tickets_Status,
            Status,
            UpdatedBy: req.user.user_id,
            UpdatedAt: new Date()
        };

        const updatedTicket = await Tickets.findOneAndUpdate(
            { Tickets_id: parseInt(id) },
            updateData,
            { new: true }
        );

        if (!updatedTicket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Ticket updated successfully',
            data: updatedTicket
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating ticket',
            error: error.message
        });
    }
};

// Get ticket by ID
const getTicketById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const ticket = await Tickets.findOne({ Tickets_id: parseInt(id) })
            .populate({ path: 'Tickets_type_id', localField: 'Tickets_type_id', foreignField: 'Tickets_type_id' })
            .populate({ path: 'IsAssigned', select: 'name email', localField: 'IsAssigned', foreignField: 'User_id' })
            .populate({ path: 'CreateBy', select: 'name email', localField: 'CreateBy', foreignField: 'User_id' })
            .populate({ path: 'UpdatedBy', select: 'name email', localField: 'UpdatedBy', foreignField: 'User_id' });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        res.status(200).json({
            success: true,
            data: ticket
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching ticket',
            error: error.message
        });
    }
};

// Get all tickets
const getAllTickets = async (req, res) => {
    try {
        const tickets = await Tickets.find()
            .populate({ path: 'Tickets_type_id', localField: 'Tickets_type_id', foreignField: 'Tickets_type_id' })
            .populate({ path: 'IsAssigned', select: 'name email', localField: 'IsAssigned', foreignField: 'User_id' })
            .populate({ path: 'CreateBy', select: 'name email', localField: 'CreateBy', foreignField: 'User_id' })
            .populate({ path: 'UpdatedBy', select: 'name email', localField: 'UpdatedBy', foreignField: 'User_id' })
            .sort({ CreateAt: -1 });

        res.status(200).json({
            success: true,
            count: tickets.length,
            data: tickets
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching tickets',
            error: error.message
        });
    }
};

// Reply to ticket
const replyTicket = async (req, res) => {
    try {
        const { Tickets_id, ReplyDescription, Images, Tickets_Status } = req.body;
        
        // Create reply update
        const replyUpdate = new TicketsReplyUpdates({
            Tickets_id,
            ReplyDescription,
            Images,
            Tickets_Status,
            CreateBy: req.user.user_id
        });

        const savedReply = await replyUpdate.save();

        // Update ticket with last reply and status
        const updatedTicket = await Tickets.findOneAndUpdate(
            { Tickets_id: parseInt(Tickets_id) },
            {
                LastReply: ReplyDescription,
                Tickets_Status,
                UpdatedBy: req.user.user_id,
                UpdatedAt: new Date()
            },
            { new: true }
        );

        if (!updatedTicket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        res.status(201).json({
            success: true,
            message: 'Reply added successfully',
            data: {
                reply: savedReply,
                ticket: updatedTicket
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding reply',
            error: error.message
        });
    }
};

module.exports = {
    createTicket,
    updateTicket,
    getTicketById,
    getAllTickets,
    replyTicket
};
