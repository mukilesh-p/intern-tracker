const { body, param, query } = require('express-validator');
const { STATUSES } = require('../constants');

const SORT_OPTIONS = ['newest', 'oldest', 'company', 'deadline'];

const idRule = param('id').isMongoId().withMessage('Invalid application id');

// Rules for fields that are optional on both create and update.
const optionalFieldRules = [
  body('status')
    .optional()
    .isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('location')
    .optional()
    .isString().trim()
    .isLength({ max: 100 }).withMessage('Location must be at most 100 characters'),
  body('jobLink')
    .optional({ values: 'falsy' }) // empty string allowed (clears the link)
    .trim()
    .isURL().withMessage('Job link must be a valid URL'),
  body('appliedDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Applied date must be a valid date'),
  body('deadline')
    .optional({ values: 'falsy' }) // empty string / null clears the deadline
    .isISO8601().withMessage('Deadline must be a valid date'),
  body('notes')
    .optional()
    .isString()
    .isLength({ max: 1000 }).withMessage('Notes must be at most 1000 characters'),
];

const createRules = [
  body('company')
    .isString().withMessage('Company is required').trim()
    .notEmpty().withMessage('Company is required')
    .isLength({ max: 100 }).withMessage('Company must be at most 100 characters'),
  body('role')
    .isString().withMessage('Role is required').trim()
    .notEmpty().withMessage('Role is required')
    .isLength({ max: 100 }).withMessage('Role must be at most 100 characters'),
  ...optionalFieldRules,
];

const updateRules = [
  idRule,
  body('company')
    .optional()
    .isString().trim()
    .notEmpty().withMessage('Company cannot be empty')
    .isLength({ max: 100 }).withMessage('Company must be at most 100 characters'),
  body('role')
    .optional()
    .isString().trim()
    .notEmpty().withMessage('Role cannot be empty')
    .isLength({ max: 100 }).withMessage('Role must be at most 100 characters'),
  ...optionalFieldRules,
];

const listRules = [
  query('status').optional({ values: 'falsy' }).isIn(STATUSES).withMessage('Invalid status filter'),
  query('search').optional().isString().trim().isLength({ max: 100 }).withMessage('Search is too long'),
  query('sort').optional({ values: 'falsy' }).isIn(SORT_OPTIONS).withMessage(`Sort must be one of: ${SORT_OPTIONS.join(', ')}`),
];

module.exports = { idRule, createRules, updateRules, listRules };
