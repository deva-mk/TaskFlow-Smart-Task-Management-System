import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Calendar,
  Clock,
  Tag,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  STATUSES,
  formatDate,
  formatDateTime,
  isTaskOverdue,
} from '../utils/taskHelpers';

export default function TaskDetailModal({
  task,
  onClose,
  onEdit,
  onDelete,
  onToggleComplete,
  onStatusChange,
}) {
  useEffect(() => {
    if (!task) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [task, onClose]);

  const overdue = task ? isTaskOverdue(task) : false;
  const isCompleted = task?.status === 'Completed';
  const priority = task ? PRIORITY_META[task.priority] || PRIORITY_META.Medium : PRIORITY_META.Medium;
  const statusMeta = task ? STATUS_META[task.status] || STATUS_META['To Do'] : STATUS_META['To Do'];

  return (
    <AnimatePresence>
      {task && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-detail-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            <div
              className="flex items-start justify-between gap-4 border-b px-6 py-5"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    style={{ backgroundColor: priority.bg, color: priority.color }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: priority.dot }}
                    />
                    {task.priority} Priority
                  </span>
                  <span
                    className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    style={{ backgroundColor: statusMeta.bg, color: statusMeta.color }}
                  >
                    {task.status}
                  </span>
                  {overdue && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      style={{ backgroundColor: 'rgba(240, 107, 120, 0.14)', color: '#F06B78' }}
                    >
                      <AlertCircle className="h-3.5 w-3.5" />
                      Overdue
                    </span>
                  )}
                </div>

                <h2
                  id="task-detail-title"
                  className={`font-display text-xl font-bold tracking-tight ${
                    isCompleted ? 'line-through opacity-65' : ''
                  }`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {task.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 transition-colors hover:bg-black/5"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Close task details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <h3
                  className="text-xs font-semibold tracking-wider uppercase"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Description
                </h3>
                <p
                  className="mt-2 whitespace-pre-wrap text-sm leading-relaxed"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {task.description?.trim()
                    ? task.description
                    : 'No description provided for this task.'}
                </p>
              </div>

              {onStatusChange && (
                <div>
                  <h3
                    className="mb-2 text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Workflow Status
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {STATUSES.map((s) => {
                      const active = task.status === s;
                      const sMeta = STATUS_META[s];
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => onStatusChange(task, s)}
                          className="rounded-xl px-3 py-2 text-xs font-semibold transition-all"
                          style={
                            active
                              ? {
                                  backgroundColor: sMeta.bg,
                                  color: sMeta.color,
                                  border: `1.5px solid ${sMeta.color}`,
                                }
                              : {
                                  backgroundColor: 'var(--bg-elevated)',
                                  color: 'var(--text-secondary)',
                                  border: '1px solid var(--border-color)',
                                }
                          }
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div
                className="grid grid-cols-1 gap-3.5 rounded-xl p-4 sm:grid-cols-2"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' }}
                  >
                    <Tag className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Category
                    </p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {task.category || 'General'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      color: overdue ? '#F06B78' : 'var(--text-secondary)',
                    }}
                  >
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Due Date
                    </p>
                    <p
                      className="text-sm font-semibold"
                      style={{ color: overdue ? '#F06B78' : 'var(--text-primary)' }}
                    >
                      {formatDate(task.dueDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' }}
                  >
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Start Date
                    </p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatDate(task.startDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' }}
                  >
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Created
                    </p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatDateTime(task.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:col-span-2">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' }}
                  >
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Last Updated
                    </p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatDateTime(task.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <button
                  type="button"
                  onClick={() => onDelete(task)}
                  className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#F06B78] transition-colors hover:bg-[#F06B78]/10"
                  style={{ border: '1px solid rgba(240, 107, 120, 0.3)' }}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onEdit(task)}
                    className="tf-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleComplete(task)}
                    className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-105"
                    style={{
                      backgroundColor: isCompleted ? '#6485FF' : '#32B889',
                    }}
                  >
                    {isCompleted ? (
                      <>
                        <RotateCcw className="h-4 w-4" />
                        Reopen Task
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Mark Completed
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
