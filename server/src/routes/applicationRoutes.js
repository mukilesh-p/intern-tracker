const express = require('express');
const {
  listApplications,
  createApplication,
  getApplication,
  updateApplication,
  deleteApplication,
  getStats,
} = require('../controllers/applicationController');
const { idRule, createRules, updateRules, listRules } = require('../validators/applicationValidators');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');

const router = express.Router();

router.use(protect); 
router.get('/stats', getStats);

router.route('/')
  .get(listRules, validate, listApplications)
  .post(createRules, validate, createApplication);

router.route('/:id')
  .get(idRule, validate, getApplication)
  .put(updateRules, validate, updateApplication)
  .delete(idRule, validate, deleteApplication);

module.exports = router;
