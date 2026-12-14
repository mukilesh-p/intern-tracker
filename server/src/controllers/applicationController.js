const Application = require('../models/Application');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { STATUSES, CLOSED_STATUSES } = require('../constants');

// Only these fields may be set by the client. This stops a request from
// changing "user" (the owner) or other internal fields.
const EDITABLE_FIELDS = ['company', 'role', 'status', 'location', 'jobLink', 'appliedDate', 'deadline', 'notes'];

const pickEditable = (body) =>
  Object.fromEntries(EDITABLE_FIELDS.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]));

// Escape regex special characters so user search text is matched literally.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  company: { company: 1 },
  deadline: { deadline: 1 },
};

// GET /api/applications?status=&search=&sort=
const listApplications = asyncHandler(async (req, res) => {
  const { status, search, sort } = req.query;

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: regex }, { role: regex }];
  }

  let applications = await Application.find(filter).sort(SORTS[sort] || SORTS.newest);

  // MongoDB puts empty (null) deadlines first when sorting ascending;
  // move them to the end so the nearest real deadline shows first.
  if (sort === 'deadline') {
    applications = [...applications.filter((a) => a.deadline), ...applications.filter((a) => !a.deadline)];
  }

  res.json({ success: true, count: applications.length, data: applications });
});

// POST /api/applications
const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create({ ...pickEditable(req.body), user: req.user._id });
  res.status(201).json({ success: true, data: application });
});

// Finds an application by id that belongs to the current user, or throws 404.
// Using 404 (not 403) for other users' records avoids revealing that they exist.
const findOwned = async (id, userId) => {
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) throw new AppError('Application not found', 404);
  return application;
};

// GET /api/applications/:id
const getApplication = asyncHandler(async (req, res) => {
  const application = await findOwned(req.params.id, req.user._id);
  res.json({ success: true, data: application });
});

// PUT /api/applications/:id
const updateApplication = asyncHandler(async (req, res) => {
  const updates = pickEditable(req.body);
  if (Object.keys(updates).length === 0) throw new AppError('No valid fields to update', 400);

  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true } // return the updated doc and enforce schema rules
  );
  if (!application) throw new AppError('Application not found', 404);

  res.json({ success: true, data: application });
});

// DELETE /api/applications/:id
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!application) throw new AppError('Application not found', 404);

  res.json({ success: true, message: 'Application deleted' });
});

// GET /api/applications/stats
const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Count applications per status in one database round trip.
  const grouped = await Application.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  grouped.forEach(({ _id, count }) => {
    byStatus[_id] = count;
  });
  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

  // Open applications whose deadline is today or within the next 7 days.
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const weekAhead = new Date(startOfToday.getTime() + 8 * 24 * 60 * 60 * 1000);

  const upcomingDeadlines = await Application.find({
    user: userId,
    status: { $nin: CLOSED_STATUSES },
    deadline: { $gte: startOfToday, $lt: weekAhead },
  })
    .sort({ deadline: 1 })
    .limit(5);

  res.json({ success: true, data: { total, byStatus, upcomingDeadlines } });
});

module.exports = {
  listApplications,
  createApplication,
  getApplication,
  updateApplication,
  deleteApplication,
  getStats,
};
