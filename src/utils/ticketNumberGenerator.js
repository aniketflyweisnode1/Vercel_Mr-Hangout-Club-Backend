const Tickets = require('../models/Tickets.Model');

/**
 * Generate unique 8-digit Ticket_No based on creation time
 * Format: YYMMDDHHMMSS (last 6 digits) + 2-digit counter
 */
const generateTicketNumber = async () => {
    try {
        // Get current timestamp
        const now = new Date();
        const year = now.getFullYear().toString().slice(-2); // Last 2 digits of year
        const month = (now.getMonth() + 1).toString().padStart(2, '0'); // Month with leading zero
        const day = now.getDate().toString().padStart(2, '0'); // Day with leading zero
        const hours = now.getHours().toString().padStart(2, '0'); // Hours with leading zero
        const minutes = now.getMinutes().toString().padStart(2, '0'); // Minutes with leading zero
        const seconds = now.getSeconds().toString().padStart(2, '0'); // Seconds with leading zero
        
        // Create base number: YYMMDDHHMMSS (12 digits)
        const baseNumber = year + month + day + hours + minutes + seconds;
        
        // Get total count of tickets to ensure uniqueness
        const totalTickets = await Tickets.countDocuments();
        
        // Create unique 8-digit number: last 6 digits of timestamp + 2-digit counter
        const counter = (totalTickets + 1).toString().padStart(2, '0');
        const ticketNo = baseNumber.slice(-6) + counter; // Last 6 digits + 2-digit counter
        
        return ticketNo;
    } catch (error) {
        throw new Error(`Error generating ticket number: ${error.message}`);
    }
};

module.exports = {
    generateTicketNumber
};
