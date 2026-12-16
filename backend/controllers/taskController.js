const mongoose = require('mongoose');
const Task = require('../models/Task');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getDayBounds = (dateInput = new Date()) => {
  const start = new Date(dateInput);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dateInput);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

/**
 * Parse a date string (YYYY-MM-DD or ISO) into a local Date without off-by-one UTC shift.
 */
const parseDateInput = (value) => {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day, 12, 0, 0, 0);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Compute real-time task analytics for a specific user from MongoDB.
 */
const computeUserStats = async (userId) => {
  const today = new Date();
  const { start: startOfToday, end: endOfToday } = getDayBounds(today);

  const tasks = await Task.find({ userId })
    .select('status priority dueDate category createdAt completedAt')
    .lean();

  let completed = 0;
  let todo = 0;
  let inProgress = 0;
  let overdue = 0;
  let dueToday = 0;
  const byPriority = { High: 0, Medium: 0, Low: 0 };
  const categorySet = new Set();

  // Build real 7-day productivity buckets (oldest -> today)
  const dayBuckets = [];
  const bucketMap = new Map();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const entry = { date: key, day: label, created: 0, completed: 0 };
    dayBuckets.push(entry);
    bucketMap.set(key, entry);
  }

  const toDayKey = (val) => {
    if (!val) return null;
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return null;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };

  for (const task of tasks) {
    if (task.category) {
      categorySet.add(task.category);
    }
    if (byPriority[task.priority] !== undefined) {
      byPriority[task.priority] += 1;
    }

    if (task.status === 'Completed') {
      completed += 1;
    } else if (task.status === 'In Progress') {
      inProgress += 1;
    } else {
      todo += 1;
    }

    if (task.status !== 'Completed' && task.dueDate) {
      const due = new Date(task.dueDate);
      if (due < startOfToday) {
        overdue += 1;
      } else if (due >= startOfToday && due <= endOfToday) {
        dueToday += 1;
      }
    }

    const createdKey = toDayKey(task.createdAt);
    if (createdKey && bucketMap.has(createdKey)) {
      bucketMap.get(createdKey).created += 1;
    }

    if (task.status === 'Completed') {
      const completedKey = toDayKey(task.completedAt || task.updatedAt);
      if (completedKey && bucketMap.has(completedKey)) {
        bucketMap.get(completedKey).completed += 1;
      }
    }
  }

  const total = tasks.length;
  const pending = todo + inProgress;
  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    stats: {
      total,
      completed,
      pending,
      todo,
      inProgress,
      overdue,
      dueToday,
      completionPercentage,
      byPriority,
      byStatus: {
        'To Do': todo,
        'In Progress': inProgress,
        Completed: completed,
      },
      weeklyActivity: dayBuckets,
    },
    categories: Array.from(categorySet).sort((a, b) => a.localeCompare(b)),
  };
};

/**
 * Verify task existence and ownership before reading or mutating.
 */
const findOwnedTask = async (taskId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    const err = new Error('Invalid task ID format.');
    err.statusCode = 400;
    throw err;
  }

  const task = await Task.findById(taskId);
  if (!task) {
    const err = new Error('Task not found.');
    err.statusCode = 404;
    throw err;
  }

  if (task.userId.toString() !== userId.toString()) {
    const err = new Error('You do not have permission to access this task.');
    err.statusCode = 403;
    throw err;
  }

  return task;
};

const emitUserTaskEvent = async (req, eventName, payload) => {
  const io = req.app.get('io');
  if (!io) return;

  const { stats, categories } = await computeUserStats(req.user._id);
  io.to(`user:${req.user._id}`).emit(eventName, {
    ...payload,
    stats,
    categories,
  });
};

/**
 * @desc    Get all tasks for the logged-in user with filtering, searching, sorting, and live analytics
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const { search, status, priority, category, dueDate, view, sort = 'newest' } = req.query;
    const query = { userId: req.user._id };

    if (search && search.trim()) {
      query.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (status && ['To Do', 'In Progress', 'Completed'].includes(status)) {
      query.status = status;
    }

    if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
      query.priority = priority;
    }

    if (category && category.trim() && category !== 'All') {
      query.category = { $regex: `^${escapeRegex(category.trim())}$`, $options: 'i' };
    }

    const { start: startOfToday, end: endOfToday } = getDayBounds(new Date());

    if (dueDate && dueDate.trim()) {
      const targetDate = parseDateInput(dueDate.trim());
      if (targetDate) {
        const { start, end } = getDayBounds(targetDate);
        query.dueDate = { $gte: start, $lte: end };
      }
    } else if (view === 'today') {
      query.dueDate = { $gte: startOfToday, $lte: endOfToday };
    } else if (view === 'upcoming') {
      query.dueDate = { $gte: startOfToday };
      if (!query.status) {
        query.status = { $ne: 'Completed' };
      }
    } else if (view === 'overdue') {
      query.dueDate = { $lt: startOfToday };
      query.status = { $ne: 'Completed' };
    } else if (view === 'completed') {
      query.status = 'Completed';
    }

    let tasks;

    if (sort === 'priority') {
      tasks = await Task.aggregate([
        { $match: query },
        {
          $addFields: {
            priorityWeight: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'High'] }, then: 3 },
                  { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'Low'] }, then: 1 },
                ],
                default: 0,
              },
            },
          },
        },
        { $sort: { priorityWeight: -1, createdAt: -1 } },
        { $project: { priorityWeight: 0 } },
      ]);
    } else if (sort === 'dueDate') {
      tasks = await Task.aggregate([
        { $match: query },
        {
          $addFields: {
            hasDueDate: { $cond: [{ $ifNull: ['$dueDate', false] }, 1, 0] },
          },
        },
        { $sort: { hasDueDate: -1, dueDate: 1, createdAt: -1 } },
        { $project: { hasDueDate: 0 } },
      ]);
    } else if (sort === 'oldest') {
      tasks = await Task.find(query).sort({ createdAt: 1 }).lean();
    } else {
      tasks = await Task.find(query).sort({ createdAt: -1 }).lean();
    }

    const { stats, categories } = await computeUserStats(req.user._id);

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
      stats,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, category, priority, status, startDate, dueDate } = req.body;

    const parsedStart = parseDateInput(startDate);
    const parsedDue = parseDateInput(dueDate);

    if (parsedStart && parsedDue && parsedDue < parsedStart) {
      const startDay = getDayBounds(parsedStart).start;
      const dueDay = getDayBounds(parsedDue).start;
      if (dueDay < startDay) {
        return res.status(400).json({
          success: false,
          message: 'Due date cannot be earlier than the start date.',
        });
      }
    }

    const resolvedStatus = status || 'To Do';

    const task = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      category: category && category.trim() ? category.trim() : 'General',
      priority: priority || 'Medium',
      status: resolvedStatus,
      startDate: parsedStart,
      dueDate: parsedDue,
      completedAt: resolvedStatus === 'Completed' ? new Date() : null,
      userId: req.user._id,
    });

    await emitUserTaskEvent(req, 'task:created', { task });

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single task by ID
 * @route   GET /api/tasks/:id
 * @access  Private
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id);
    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id);
    const { title, description, category, priority, status, startDate, dueDate } = req.body;

    const nextStart = startDate !== undefined ? parseDateInput(startDate) : task.startDate;
    const nextDue = dueDate !== undefined ? parseDateInput(dueDate) : task.dueDate;

    if (nextStart && nextDue) {
      const startDay = getDayBounds(nextStart).start;
      const dueDay = getDayBounds(nextDue).start;
      if (dueDay < startDay) {
        return res.status(400).json({
          success: false,
          message: 'Due date cannot be earlier than the start date.',
        });
      }
    }

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (category !== undefined) task.category = category.trim() || 'General';
    if (priority !== undefined) task.priority = priority;
    if (startDate !== undefined) task.startDate = nextStart;
    if (dueDate !== undefined) task.dueDate = nextDue;

    if (status !== undefined) {
      task.status = status;
      task.completedAt = status === 'Completed' ? task.completedAt || new Date() : null;
    }

    await task.save();
    await emitUserTaskEvent(req, 'task:updated', { task });

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task status only
 * @route   PATCH /api/tasks/:id/status
 * @access  Private
 */
const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id);
    const { status } = req.body;

    task.status = status;
    task.completedAt = status === 'Completed' ? task.completedAt || new Date() : null;

    await task.save();
    await emitUserTaskEvent(req, 'task:updated', { task });

    res.status(200).json({
      success: true,
      message: `Task marked as ${status}.`,
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id);
    const deletedId = task._id.toString();

    await task.deleteOne();
    await emitUserTaskEvent(req, 'task:deleted', { id: deletedId });

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
      id: deletedId,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
  computeUserStats,
};
