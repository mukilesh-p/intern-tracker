// The stages an internship application moves through.
const STATUSES = ['Wishlist', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

// Stages where the application is finished, so deadlines no longer matter.
const CLOSED_STATUSES = ['Offer', 'Rejected'];

module.exports = { STATUSES, CLOSED_STATUSES };
