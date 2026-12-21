import { useEffect, useState } from 'react';
import { AlertCircle, Check, LoaderCircle } from 'lucide-react';
import { getApiError, getFieldErrors } from '../../services/api.js';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../../utils/constants.js';
import { dateInputToISO, formatDateInput } from '../../utils/formatters.js';
import { hasErrors, validateTaskForm } from '../../utils/validators.js';

const EMPTY_VALUES = {
  title: '',
  description: '',
  category: 'Personal',
  priority: 'Medium',
  status: 'Todo',
  dueDate: '',
};

const toFormValues = (task) => {
  if (!task) {
    return { ...EMPTY_VALUES };
  }

  return {
    title: task.title || '',
    description: task.description || '',
    category: task.category || 'Personal',
    priority: task.priority || 'Medium',
    status: task.status || 'Todo',
    dueDate: task.dueDate ? formatDateInput(task.dueDate) : '',
  };
};

/**
 * Shared task form used by Create Task, Edit Task, and the dashboard's Quick
 * Add modal. It validates locally, then calls `onSubmit(payload)` and shows
 * any errors thrown by that async function (including server field errors).
 */
export default function TaskForm({
  initialValues = null,
  onSubmit,
  onCancel = null,
  submitLabel = 'Save task',
}) {
  const [values, setValues] = useState(() => toFormValues(initialValues));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load task values when editing an existing task after it finishes loading.
  useEffect(() => {
    setValues(toFormValues(initialValues));
    setErrors({});
    setFormError('');
  }, [initialValues]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) {
        return current;
      }

      const next = { ...current };
      delete next[name];
      return next;
    });
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateTaskForm(values);

    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      setFormError('Please fix the highlighted fields and try again.');
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setFormError('');

    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category,
        priority: values.priority,
        status: values.status,
        dueDate: dateInputToISO(values.dueDate),
      });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getApiError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `input-field ${errors[field] ? 'input-error' : ''}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm leading-6 font-medium text-danger-dark"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="task-title" className="form-label">
            Task title <span className="text-danger-dark">*</span>
          </label>
          <span className="text-[11px] font-medium text-muted">
            {values.title.length}/100
          </span>
        </div>
        <input
          id="task-title"
          name="title"
          type="text"
          value={values.title}
          onChange={handleChange}
          maxLength={100}
          required
          autoComplete="off"
          placeholder="e.g. Prepare the quarterly presentation"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'task-title-error' : undefined}
          className={inputClass('title')}
        />
        {errors.title && (
          <span id="task-title-error" className="form-error">
            {errors.title}
          </span>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="task-description" className="form-label">
            Description <span className="font-normal text-muted">(optional)</span>
          </label>
          <span className="text-[11px] font-medium text-muted">
            {values.description.length}/1000
          </span>
        </div>
        <textarea
          id="task-description"
          name="description"
          rows={4}
          value={values.description}
          onChange={handleChange}
          maxLength={1000}
          placeholder="Add context, notes, or a quick checklist..."
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'task-description-error' : undefined}
          className={`${inputClass('description')} resize-y`}
        />
        {errors.description && (
          <span id="task-description-error" className="form-error">
            {errors.description}
          </span>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="task-category" className="form-label">
            Category
          </label>
          <select
            id="task-category"
            name="category"
            value={values.category}
            onChange={handleChange}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? 'task-category-error' : undefined}
            className={`${inputClass('category')} cursor-pointer`}
          >
            {TASK_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <span id="task-category-error" className="form-error">
              {errors.category}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="task-priority" className="form-label">
            Priority
          </label>
          <select
            id="task-priority"
            name="priority"
            value={values.priority}
            onChange={handleChange}
            aria-invalid={Boolean(errors.priority)}
            aria-describedby={errors.priority ? 'task-priority-error' : undefined}
            className={`${inputClass('priority')} cursor-pointer`}
          >
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
          {errors.priority && (
            <span id="task-priority-error" className="form-error">
              {errors.priority}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="task-status" className="form-label">
            Status
          </label>
          <select
            id="task-status"
            name="status"
            value={values.status}
            onChange={handleChange}
            aria-invalid={Boolean(errors.status)}
            aria-describedby={errors.status ? 'task-status-error' : undefined}
            className={`${inputClass('status')} cursor-pointer`}
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {errors.status && (
            <span id="task-status-error" className="form-error">
              {errors.status}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="task-due-date" className="form-label">
            Due date <span className="text-danger-dark">*</span>
          </label>
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            value={values.dueDate}
            onChange={handleChange}
            required
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={errors.dueDate ? 'task-due-date-error' : undefined}
            className={inputClass('dueDate')}
          />
          {errors.dueDate && (
            <span id="task-due-date-error" className="form-error">
              {errors.dueDate}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="btn btn-secondary sm:min-w-28"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary sm:min-w-36"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
              Saving...
            </>
          ) : (
            <>
              <Check size={17} strokeWidth={2.6} aria-hidden="true" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
