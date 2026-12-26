import mongoose from 'mongoose';
import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  assertKnownTaskQueryParams,
  buildTaskFilter,
  buildTaskPagination,
  buildTaskSort,
} from '../utils/taskQuery.js';

/**
 * Picks only fields a client is allowed to set and normalizes them.
 * `user` is deliberately absent: ownership always comes from req.user.
 */
const buildTaskFields = (body, { partial = false } = {}) => {
  const fields = {};

  if (!partial || body.title !== undefined) {
    fields.title = body.title.trim();
  }

  if (body.description !== undefined) {
    fields.description = body.description.trim();
  }

  if (body.category !== undefined) {
    fields.category = body.category;
  }

  if (body.priority !== undefined) {
    fields.priority = body.priority;
  }

  if (body.status !== undefined) {
    fields.status = body.status;
  }

  if (!partial || body.dueDate !== undefined) {
    fields.dueDate = new Date(body.dueDate);
  }

  return fields;
};

export const assertValidTaskId = (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new ApiError(400, 'Invalid task ID.');
  }
};

// POST /api/tasks
export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...buildTaskFields(req.body),
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully.',
    data: { task: task.toJSON() },
  });
});

// GET /api/tasks
export const getTasks = asyncHandler(async (req, res) => {
  // Invalid filters, sorts, or pagination throw a 400 ApiError before any
  // database work happens.
  assertKnownTaskQueryParams(req.query);
  const filter = buildTaskFilter(req.user._id, req.query);
  const sort = buildTaskSort(req.query.sort);
  const { page, limit, skip } = buildTaskPagination(req.query);

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sort).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);
  const totalPages = Math.ceil(total / limit);

  res.status(200).json({
    success: true,
    message: 'Tasks retrieved successfully.',
    data: {
      tasks,
      // Total number of tasks matching the filters across every page.
      count: total,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    },
  });
});

// GET /api/tasks/:id
export const getTaskById = asyncHandler(async (req, res) => {
  assertValidTaskId(req.params.id);

  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Task retrieved successfully.',
    data: { task },
  });
});

// PUT /api/tasks/:id
export const updateTask = asyncHandler(async (req, res) => {
  assertValidTaskId(req.params.id);

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    buildTaskFields(req.body, { partial: true }),
    { returnDocument: 'after', runValidators: true },
  );

  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Task updated successfully.',
    data: { task },
  });
});

// DELETE /api/tasks/:id
export const deleteTask = asyncHandler(async (req, res) => {
  assertValidTaskId(req.params.id);

  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
    data: null,
  });
});
