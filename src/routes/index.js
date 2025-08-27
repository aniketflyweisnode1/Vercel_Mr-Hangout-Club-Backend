
const userRoutes = require('./user/user.route.js');
const otpTypeRoutes = require('./Master/otp-type/otp-type.route.js');
const otpRoutes = require('./Master/otp/otp.route.js');
const roleRoutes = require('./Master/role/role.route.js');
const countryRoutes = require('./Master/country/country.route.js');
const stateRoutes = require('./Master/state/state.route.js');
const cityRoutes = require('./Master/city/city.route.js');
const levelRoutes = require('./Master/level/level.route.js');
const levelNextUserRoutes = require('./Master/level-next-user/level-next-user.route.js');
const trendingVibesRoutes = require('./Master/trending-vibes/trending-vibes.route.js');
const userTypeRoutes = require('./Master/user-type/user-type.route.js');
const notificationTypeRoutes = require('./Master/notification-type/notification-type.route.js');
const notificationRoutes = require('./Master/notification/notification.route.js');
const notificationMapUserRoutes = require('./Master/notification-map-user/notification-map-user.route.js');
const offerTypeRoutes = require('./Master/offer-type/offer-type.route.js');
const offerRoutes = require('./Master/offer/offer.route.js');
const offerMapUserRoutes = require('./Master/offer-map-user/offer-map-user.route.js');
const userMoodsRoutes = require('./Master/user-moods/user-moods.route.js');

// New routes for financial and additional features
const transactionTypeRoutes = require('./Master/transaction-type/transaction-type.route.js');
const amountTypeRoutes = require('./Master/amount-type/amount-type.route.js');
const paymentMethodRoutes = require('./Master/payment-method/payment-method.route.js');
const paymentMethodDetailsRoutes = require('./Master/payment-method-details/payment-method-details.route.js');
const walletTypeRoutes = require('./Master/wallet-type/wallet-type.route.js');
const walletRoutes = require('./Master/wallet/wallet.route.js');
const transactionRoutes = require('./Master/transaction/transaction.route.js');
const referallMapUserRoutes = require('./Master/referall-map-user/referall-map-user.route.js');

// Additional routes for chat, advice, avatars, and astro features
const chatTypeRoutes = require('./Master/chat-type/chat-type.route.js');
const adviceTypeRoutes = require('./Master/advice-type/advice-type.route.js');
const adviceTypeMapRoutes = require('./Master/advice-type-map/advice-type-map.route.js');
const avatarsRoutes = require('./Master/avatars/avatars.route.js');
const astrologerDailyTipsRoutes = require('./Master/astrologer-daily-tips/astrologer-daily-tips.route.js');
const dailyAstroBoostRoutes = require('./Master/daily-astro-boost/daily-astro-boost.route.js');
const dailyAstroBoostMapUserRoutes = require('./Master/daily-astro-boost-map-user/daily-astro-boost-map-user.route.js');
// New routes for languages, interest tags, and blocked users
const languagesRoutes = require('./Master/languages/languages.route.js');
const interestTagsRoutes = require('./Master/interest-tags/interest-tags.route.js');
const blockedUserRoutes = require('./Master/blocked-user/blocked-user.route.js');
// New routes for store live compaings and store live compaings map user
const storeLiveCompaingsRoutes = require('./Master/store-live-compaings/store-live-compaings.route.js');
const storeLiveCompaingsMapUserRoutes = require('./Master/store-live-compaings-map-user/store-live-compaings-map-user.route.js');
// New routes for feedback
const feedbackRoutes = require('./Master/feedback/feedback.route.js');
// New routes for app services
const appServicesRoutes = require('./Master/app-services/app-services.route.js');
// New routes for leaderboard
const leaderBoardRoutes = require('./Master/leaderboard/leaderboard.route.js');
// New routes for HC Coins Packs
const hcCoinsPacksRoutes = require('./Master/store_hc-coins-packs/hc-coins-packs.route.js');
const hcCoinsPacksMapUserRoutes = require('./Master/store_hc-coins-packs-map-user/hc-coins-packs-map-user.route.js');
// New routes for Tickets Management
const ticketsTypeRoutes = require('./Master/tickets-type/tickets-type.route.js');
const ticketsRoutes = require('./Master/tickets/tickets.route.js');
const ticketsReplyUpdatesRoutes = require('./Master/tickets-reply-updates/tickets-reply-updates.route.js');
// New routes for Information Management
const informationRoutes = require('./Master/information/information.route.js');
// New routes for My Call History Management
const myCallHistoryRoutes = require('./Master/my-call-history/my-call-history.route.js');
// New routes for Game History Management
const gameHistoryRoutes = require('./Master/game-history/game-history.route.js');
// New routes for Streak Management
const streakRoutes = require('./Master/streak/streak.route.js');
// New routes for Chat Reports Management
const chatReportsRoutes = require('./Master/chat-reports/chat-reports.route.js');
const chatReportsMapUserRoutes = require('./Master/chat-reports-map-user/chat-reports-map-user.route.js');
// New routes for Chat Question Management
const chatQuestionRoutes = require('./Master/chat-question/chat-question.route.js');
const chatQuestionWithAnswerRoutes = require('./Master/chat-question-with-answer/chat-question-with-answer.route.js');
const chatQuestionWithAnswerMapUserRoutes = require('./Master/chat-question-with-answer-map-user/chat-question-with-answer-map-user.route.js');

// New routes for Scratch Card and Games Management
const scratchCardRoutes = require('./Master/scratch-card/scratch-card.route.js');
const gamesRoutes = require('./Master/games/games.route.js');
const scratchCardMapUserRoutes = require('./Master/scratch-card-map-user/scratch-card-map-user.route.js');
const gamesMapUserRoutes = require('./Master/games-map-user/games-map-user.route.js');

// New routes for Favourite Hosts Management
const favouriteHostsRoutes = require('./Master/favourite-hosts/favourite-hosts.route.js');

// New routes for Astologer Book Plan Management
const astologerBookPlanRoutes = require('./Master/astologer-book-plan/astologer-book-plan.route.js');

// New routes for Book Your Slot Astologer Management
const bookYourSlotAstologerRoutes = require('./Master/book-your-slot-astologer/book-your-slot-astologer.route.js');

// New routes for Cosmic Advantage Plan Management
const cosmicAdvantagePlanRoutes = require('./Master/cosmic-advantage-plan/cosmic-advantage-plan.route.js');

// New routes for Cosmic Advantage Management
const cosmicAdvantageRoutes = require('./Master/cosmic-advantage/cosmic-advantage.route.js');

// New routes for Cosmic Advantage Plan Map User Management
const cosmicAdvantagePlanMapUserRoutes = require('./Master/cosmic-advantage-plan-map-user/cosmic-advantage-plan-map-user.route.js');

// New routes for Kundli Plan Management
const kundliPlanRoutes = require('./Master/kundli-plan/kundli-plan.route.js');

// New routes for Kundli Service Management
const kundliServiceRoutes = require('./Master/kundli-service/kundli-service.route.js');

// New routes for Kundli Plan Map User Management
const kundliPlanMapUserRoutes = require('./Master/kundli-plan-map-user/kundli-plan-map-user.route.js');

// New routes for Call Type Management
const callTypeRoutes = require('./Master/call-type/call-type.route.js');

// New routes for Schedule Call Management
const scheduleCallRoutes = require('./Master/schedule-call/schedule-call.route.js');

// New routes for Refunds Policy Management
const refundsPolicyRoutes = require('./Master/refunds-policy/refunds-policy.route.js');

// New routes for User KYC Management
const userKYCRoutes = require('./Master/user-kyc/user-kyc.route.js');

// New routes for FAQ Management
const faqRoutes = require('./Master/faq/faq.route.js');

// New routes for Emozis Management
const emozisRoutes = require('./Master/emozis/emozis.route.js');

// New routes for Review Type Management
const reviewTypeRoutes = require('./Master/review-type/review-type.route.js');

// New routes for Review Management
const reviewRoutes = require('./Master/review/review.route.js');

// New routes for Gift Type Management
const giftTypeRoutes = require('./Master/gift-type/gift-type.route.js');

// New routes for Gift Management
const giftRoutes = require('./Master/gift/gift.route.js');

// New routes for Gift Send User Management
const giftSendUserRoutes = require('./Master/gift-send-user/gift-send-user.route.js');

// New routes for Background Color Management
const backgroundColorRoutes = require('./Master/background-color/background-color.route.js');

// New routes for Background Color Map Avatar Management
const backgroundColorMapAvatarRoutes = require('./Master/background-color-map-avatar/background-color-map-avatar.route.js');

// New routes for File Upload Management
const fileUploadRoutes = require('./Master/file-upload/file-upload.route.js');

// New routes for File Map User Management
const fileMapUserRoutes = require('./Master/file-map-user/file-map-user.route.js');

function routes(app) {
    app.use('/api/user', userRoutes);
    app.use('/api/otp-type', otpTypeRoutes);
    app.use('/api/otp', otpRoutes);
    app.use('/api/role', roleRoutes);
    app.use('/api/country', countryRoutes);
    app.use('/api/state', stateRoutes);
    app.use('/api/city', cityRoutes);
    app.use('/api/level', levelRoutes);
    app.use('/api/level-next-user', levelNextUserRoutes);
    app.use('/api/trending-vibes', trendingVibesRoutes);
    app.use('/api/user-type', userTypeRoutes);
    app.use('/api/notification-type', notificationTypeRoutes);
    app.use('/api/notification', notificationRoutes);
    app.use('/api/notification-map-user', notificationMapUserRoutes);
    app.use('/api/offer-type', offerTypeRoutes);
    app.use('/api/offer', offerRoutes);
    app.use('/api/offer-map-user', offerMapUserRoutes);
    app.use('/api/user-moods', userMoodsRoutes);
    
    // New routes for financial and additional features
    app.use('/api/transaction-type', transactionTypeRoutes);
    app.use('/api/amount-type', amountTypeRoutes);
    app.use('/api/payment-method', paymentMethodRoutes);
    app.use('/api/payment-method-details', paymentMethodDetailsRoutes);
    app.use('/api/wallet-type', walletTypeRoutes);
    app.use('/api/wallet', walletRoutes);
    app.use('/api/transaction', transactionRoutes);
    app.use('/api/referall-map-user', referallMapUserRoutes);
    
    // Additional routes for chat, advice, avatars, and astro features
    app.use('/api/chat-type', chatTypeRoutes);
    app.use('/api/advice-type', adviceTypeRoutes);
    app.use('/api/advice-type-map', adviceTypeMapRoutes);
    app.use('/api/avatars', avatarsRoutes);
    app.use('/api/astrologer-daily-tips', astrologerDailyTipsRoutes);
    app.use('/api/daily-astro-boost', dailyAstroBoostRoutes);
    app.use('/api/daily-astro-boost-map-user', dailyAstroBoostMapUserRoutes);
    
    // New routes for languages, interest tags, and blocked users
    app.use('/api/languages', languagesRoutes);
    app.use('/api/interest-tags', interestTagsRoutes);
    app.use('/api/blocked-user', blockedUserRoutes);
    
    // New routes for store live compaings and store live compaings map user
    app.use('/api/store-live-compaings', storeLiveCompaingsRoutes);
    app.use('/api/store-live-compaings-map-user', storeLiveCompaingsMapUserRoutes);
    
    // New routes for HC Coins Packs
    app.use('/api/hc-coins-packs', hcCoinsPacksRoutes);
    app.use('/api/hc-coins-packs-map-user', hcCoinsPacksMapUserRoutes);

    // New routes for Tickets Management
    app.use('/api/tickets-type', ticketsTypeRoutes);
    app.use('/api/tickets', ticketsRoutes);
    app.use('/api/tickets-reply-updates', ticketsReplyUpdatesRoutes);
    
    // New routes for Information Management
    app.use('/api/information', informationRoutes);
    
    // New routes for My Call History Management
    app.use('/api/my-call-history', myCallHistoryRoutes);
    
    // New routes for Game History Management
    app.use('/api/game-history', gameHistoryRoutes);
    
    // New routes for Streak Management
    app.use('/api/streak', streakRoutes);
    
    // New routes for Chat Reports Management
    app.use('/api/chat-reports', chatReportsRoutes);
    app.use('/api/chat-reports-map-user', chatReportsMapUserRoutes);
    
    // New routes for Chat Question Management
    app.use('/api/chat-question', chatQuestionRoutes);
    app.use('/api/chat-question-with-answer', chatQuestionWithAnswerRoutes);
    app.use('/api/chat-question-with-answer-map-user', chatQuestionWithAnswerMapUserRoutes);
    
    // New routes for Scratch Card and Games Management
    app.use('/api/scratch-card', scratchCardRoutes);
    app.use('/api/games', gamesRoutes);
    app.use('/api/scratch-card-map-user', scratchCardMapUserRoutes);
    app.use('/api/games-map-user', gamesMapUserRoutes);
    
    // New routes for Favourite Hosts Management
    app.use('/api/favourite-hosts', favouriteHostsRoutes);
    
    // New routes for Astologer Book Plan Management
    app.use('/api/astologer-book-plan', astologerBookPlanRoutes);
    
    // New routes for Book Your Slot Astologer Management
    app.use('/api/book-your-slot-astologer', bookYourSlotAstologerRoutes);
    
    // New routes for Cosmic Advantage Plan Management
    app.use('/api/cosmic-advantage-plan', cosmicAdvantagePlanRoutes);
    
    // New routes for Cosmic Advantage Management
    app.use('/api/cosmic-advantage', cosmicAdvantageRoutes);
    
    // New routes for Cosmic Advantage Plan Map User Management
    app.use('/api/cosmic-advantage-plan-map-user', cosmicAdvantagePlanMapUserRoutes);
    
    // New routes for Kundli Plan Management
    app.use('/api/kundli-plan', kundliPlanRoutes);
    
    // New routes for Kundli Service Management
    app.use('/api/kundli-service', kundliServiceRoutes);
    
    // New routes for Kundli Plan Map User Management
    app.use('/api/kundli-plan-map-user', kundliPlanMapUserRoutes);
    
    // New routes for Call Type Management
    app.use('/api/call-type', callTypeRoutes);
    
    // New routes for Schedule Call Management
    app.use('/api/schedule-call', scheduleCallRoutes);
    
    // New routes for Refunds Policy Management
    app.use('/api/refunds-policy', refundsPolicyRoutes);
    
    // New routes for User KYC Management
    app.use('/api/user-kyc', userKYCRoutes);
    
    // New routes for FAQ Management
    app.use('/api/faq', faqRoutes);
    
    // New routes for Emozis Management
    app.use('/api/emozis', emozisRoutes);
    
    // New routes for Review Type Management
    app.use('/api/review-type', reviewTypeRoutes);
    
    // New routes for Review Management
    app.use('/api/review', reviewRoutes);
    
    // New routes for Gift Type Management
    app.use('/api/gift-type', giftTypeRoutes);
    
    // New routes for Gift Management
    app.use('/api/gift', giftRoutes);
    
    // New routes for Gift Send User Management
    app.use('/api/gift-send-user', giftSendUserRoutes);
    
    // New routes for Background Color Management
    app.use('/api/background-color', backgroundColorRoutes);
    
    // New routes for Background Color Map Avatar Management
    app.use('/api/background-color-map-avatar', backgroundColorMapAvatarRoutes);
    
    // New routes for File Upload Management
    app.use('/api/file-upload', fileUploadRoutes);
    
    // New routes for File Map User Management
    app.use('/api/file-map-user', fileMapUserRoutes);
    
    // New routes for feedback
    app.use('/api/feedback', feedbackRoutes);
    
    // New routes for app services
    app.use('/api/app-services', appServicesRoutes);

    // New routes for leaderboard
    app.use('/api/leaderboard', leaderBoardRoutes);

}

module.exports = routes;