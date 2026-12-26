import mongoose from 'mongoose';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../utils/constants.js';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required.'],
      trim: true,
      minlength: [2, 'Task title must be at least 2 characters.'],
      maxlength: [100, 'Task title cannot exceed 100 characters.'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters.'],
    },
    category: {
      type: String,
      enum: {
        values: TASK_CATEGORIES,
        message: 'Category must be one of: Personal, Work, Study, Shopping, Other.',
      },
      default: 'Personal',
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: 'Priority must be one of: Low, Medium, High.',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: 'Status must be one of: Todo, In Progress, Completed.',
      },
      default: 'Todo',
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required.'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task must belong to a user.'],
      index: true,
    },
  },
  { timestamps: true },
);

// These indexes match the queries used by the task list and dashboard.
taskSchema.index({ user: 1, createdAt: -1 });
taskSchema.index({ user: 1, dueDate: 1 });
taskSchema.index({ user: 1, status: 1 });

taskSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    delete returnedObject.__v;
    return returnedObject;
  },
});

const Task = mongoose.model('Task', taskSchema);

export default Task;
