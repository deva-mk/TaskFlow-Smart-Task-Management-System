const express = require('express');
const { body } = require('express-validator');
const {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidation } = require('../middleware/errorMiddleware');
const { PRIORITIES, STATUSES } = require('../models/Task');

const router = express.Router();

// Every task endpoint requires authentication
router.use(protect);

const taskCreateValidators = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 150 })
    .withMessage('Task title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Category cannot exceed 60 characters'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
];

const taskUpdateValidators = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Task title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Category cannot exceed 60 characters'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
];

router.route('/').get(getTasks).post(taskCreateValidators, handleValidation, createTask);

router
  .route('/:id')
  .get(getTaskById)
  .put(taskUpdateValidators, handleValidation, updateTask)
  .delete(deleteTask);

router.patch(
  '/:id/status',
  [
    body('status')
      .notEmpty()
      .withMessage('Status is required')
      .isIn(STATUSES)
      .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  ],
  handleValidation,
  updateTaskStatus
);

module.exports = router;
