import { LoaderCircle, Trash2 } from 'lucide-react';
import TaskModal from './TaskModal.jsx';

/**
 * Confirmation dialog shown before a task is permanently deleted. The parent
 * owns the API call and passes `isDeleting` so the buttons can show progress.
 */
export default function ConfirmDeleteModal({
  task,
  onCancel,
  onConfirm,
  isDeleting = false,
}) {
  const handleClose = () => {
    if (!isDeleting) {
      onCancel();
    }
  };

  return (
    <TaskModal title="Delete task?" onClose={handleClose} size="sm">
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-danger-soft text-danger-dark">
          <Trash2 size={22} aria-hidden="true" />
        </span>
        <p className="pt-1 text-sm leading-6 text-muted-dark">
          Are you sure you want to delete{' '}
          <span className="font-bold break-words text-ink">“{task.title}”</span>?
          This action cannot be undone.
        </p>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleClose}
          disabled={isDeleting}
          className="btn btn-secondary"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isDeleting}
          className="btn btn-danger"
        >
          {isDeleting ? (
            <>
              <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
              Deleting...
            </>
          ) : (
            <>
              <Trash2 size={16} aria-hidden="true" />
              Delete task
            </>
          )}
        </button>
      </div>
    </TaskModal>
  );
}
