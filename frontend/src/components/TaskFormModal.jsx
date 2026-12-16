import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Calendar, Tag, Flag, Layers } from 'lucide-react';
import {
  DEFAULT_CATEGORIES,
  PRIORITIES,
  STATUSES,
  toDateInputValue,
} from '../utils/taskHelpers';
import { getErrorMessage } from '../services/api';

export default function TaskFormModal({
  open,
  initialTask = null,
  defaultStatus = 'To Do',
  defaultDueDate = '',
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialTask?._id);
  const titleInputRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Work',
    priority: 'Medium',
    status: 'To Do',
    startDate: '',
    dueDate: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialTask) {
      setForm({
        title: initialTask.title || '',
        description: initialTask.description || '',
        category: initialTask.category || 'General',
        priority: initialTask.priority || 'Medium',
        status: initialTask.status || 'To Do',
        startDate: toDateInputValue(initialTask.startDate),
        dueDate: toDateInputValue(initialTask.dueDate),
      });
    } else {
      setForm({
        title: '',
        description: '',
        category: 'Work',
        priority: 'Medium',
        status: defaultStatus || 'To Do',
        startDate: toDateInputValue(new Date()),
        dueDate: defaultDueDate || '',
      });
    }
    setErrors({});
    setServerError('');

    const timer = setTimeout(() => {
      titleInputRef.current?.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, [open, initialTask, defaultStatus, defaultDueDate]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Task title is required.';
    } else if (form.title.trim().length > 150) {
      nextErrors.title = 'Task title cannot exceed 150 characters.';
    }

    if (form.startDate && form.dueDate && form.dueDate < form.startDate) {
      nextErrors.dueDate = 'Due date cannot be earlier than start date.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim() || 'General',
        priority: form.priority,
        status: form.status,
        startDate: form.startDate || null,
        dueDate: form.dueDate || null,
      });
      onClose();
    } catch (error) {
      setServerError(getErrorMessage(error, 'Failed to save task.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => !submitting && onClose()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-form-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            <div
              className="sticky top-0 z-10 flex items-center justify-between border-b px-6 py-4"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div>
                <h2
                  id="task-form-title"
                  className="font-display text-lg font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {isEditing ? 'Edit Task' : 'Create New Task'}
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {isEditing
                    ? 'Update task details, priority, or schedule.'
                    : 'Plan smarter with clear priorities, categories, and deadlines.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-xl p-2 transition-colors hover:bg-black/5"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl px-4 py-3 text-sm font-medium"
                  style={{
                    backgroundColor: 'rgba(240, 107, 120, 0.12)',
                    border: '1px solid rgba(240, 107, 120, 0.35)',
                    color: '#F06B78',
                  }}
                >
                  {serverError}
                </div>
              )}

              <div>
                <label
                  htmlFor="task-title"
                  className="mb-1.5 block text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Task Title <span style={{ color: '#F06B78' }}>*</span>
                </label>
                <input
                  ref={titleInputRef}
                  id="task-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g., Finalize Q4 product roadmap presentation"
                  className="tf-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  style={errors.title ? { borderColor: '#F06B78' } : undefined}
                />
                {errors.title && (
                  <p className="mt-1 text-xs font-medium" style={{ color: '#F06B78' }}>
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="task-description"
                  className="mb-1.5 block text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Description
                </label>
                <textarea
                  id="task-description"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Add context, acceptance criteria, or notes..."
                  className="tf-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="task-category"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Tag className="h-3.5 w-3.5" style={{ color: 'var(--text-secondary)' }} />
                    Category
                  </label>
                  <input
                    id="task-category"
                    list="taskflow-categories"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    placeholder="Work"
                    className="tf-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <datalist id="taskflow-categories">
                    {DEFAULT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor="task-priority"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Flag className="h-3.5 w-3.5" style={{ color: 'var(--text-secondary)' }} />
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    value={form.priority}
                    onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                    className="tf-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="task-status"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Layers className="h-3.5 w-3.5" style={{ color: 'var(--text-secondary)' }} />
                    Status
                  </label>
                  <select
                    id="task-status"
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                    className="tf-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="task-start-date"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Calendar className="h-3.5 w-3.5" style={{ color: 'var(--text-secondary)' }} />
                    Start Date
                  </label>
                  <input
                    id="task-start-date"
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                    className="tf-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="task-due-date"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Calendar className="h-3.5 w-3.5" style={{ color: 'var(--text-secondary)' }} />
                    Due Date
                  </label>
                  <input
                    id="task-due-date"
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                    className="tf-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    style={errors.dueDate ? { borderColor: '#F06B78' } : undefined}
                  />
                  {errors.dueDate && (
                    <p className="mt-1 text-xs font-medium" style={{ color: '#F06B78' }}>
                      {errors.dueDate}
                    </p>
                  )}
                </div>
              </div>

              <div
                className="flex items-center justify-end gap-3 border-t pt-4"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="tf-btn-secondary rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="tf-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Saving...
                    </>
                  ) : isEditing ? (
                    'Save Changes'
                  ) : (
                    'Create Task'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
