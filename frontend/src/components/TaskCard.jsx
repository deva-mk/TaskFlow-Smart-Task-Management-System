import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Check,
  Edit3,
  Trash2,
  AlertCircle,
  MoreHorizontal,
  Tag,
  ArrowRightCircle,
  GripVertical,
} from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  STATUSES,
  formatDate,
  isTaskOverdue,
} from '../utils/taskHelpers';

export default function TaskCard({
  task,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
  draggable = false,
  onDragStart,
  onDragEnd,
  compact = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const overdue = isTaskOverdue(task);
  const isCompleted = task.status === 'Completed';
  const priority = PRIORITY_META[task.priority] || PRIORITY_META.Medium;
  const statusMeta = STATUS_META[task.status] || STATUS_META['To Do'];

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={() => onSelect(task)}
      className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl transition-colors ${
        compact ? 'p-4' : 'p-4.5'
      }`}
      style={{
        backgroundColor: 'var(--bg-card)',
        border: `1px solid ${overdue ? 'rgba(240, 107, 120, 0.45)' : 'var(--border-color)'}`,
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-start gap-2.5">
            {draggable && (
              <span
                className="mt-1 hidden shrink-0 cursor-grab opacity-40 transition-opacity group-hover:opacity-90 sm:inline-flex"
                style={{ color: 'var(--text-secondary)' }}
                title="Drag to move column"
              >
                <GripVertical className="h-4 w-4" />
              </span>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStatusChange(task, isCompleted ? 'To Do' : 'Completed');
              }}
              aria-label={isCompleted ? 'Mark task as To Do' : 'Mark task as Completed'}
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-150"
              style={
                isCompleted
                  ? {
                      backgroundColor: '#32B889',
                      borderColor: '#32B889',
                      color: '#FFFFFF',
                    }
                  : {
                      backgroundColor: 'transparent',
                      borderColor: 'var(--border-color)',
                    }
              }
            >
              <motion.span
                initial={false}
                animate={{ scale: isCompleted ? 1 : 0, opacity: isCompleted ? 1 : 0 }}
                transition={{ duration: 0.14 }}
                className="flex items-center justify-center"
              >
                <Check className="h-3.5 w-3.5 stroke-[2.8]" />
              </motion.span>
            </button>

            <div className="min-w-0">
              <h3
                className={`line-clamp-2 text-sm font-semibold leading-snug transition-colors ${
                  isCompleted ? 'line-through opacity-55' : ''
                }`}
                style={{ color: 'var(--text-primary)' }}
              >
                {task.title}
              </h3>
            </div>
          </div>

          {/* More Actions Menu */}
          <div
            className="relative shrink-0"
            ref={menuRef}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={`More actions for ${task.title}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:opacity-90"
              style={{
                color: 'var(--text-secondary)',
                backgroundColor: menuOpen ? 'var(--bg-elevated)' : 'transparent',
              }}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 z-30 mt-1.5 w-44 rounded-xl p-1.5"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-elevated)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(task);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <Edit3 className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                  Edit task
                </button>

                <div
                  className="my-1 border-t"
                  style={{ borderColor: 'var(--border-color)' }}
                />

                {STATUSES.filter((s) => s !== task.status).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onStatusChange(task, s);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors hover:bg-black/5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <ArrowRightCircle className="h-3.5 w-3.5" />
                    Move to {s}
                  </button>
                ))}

                <div
                  className="my-1 border-t"
                  style={{ borderColor: 'var(--border-color)' }}
                />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(task);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#F06B78] transition-colors hover:bg-[#F06B78]/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete task
                </button>
              </div>
            )}
          </div>
        </div>

        {task.description?.trim() && (
          <p
            className="mt-2 line-clamp-2 pl-7.5 text-xs leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {task.description}
          </p>
        )}
      </div>

      <div
        className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold"
            style={{ backgroundColor: priority.bg, color: priority.color }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: priority.dot }} />
            {task.priority}
          </span>

          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
            }}
          >
            <Tag className="h-2.5 w-2.5" />
            {task.category || 'General'}
          </span>

          {!compact && (
            <span
              className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{ backgroundColor: statusMeta.bg, color: statusMeta.color }}
            >
              {task.status}
            </span>
          )}
        </div>

        <span
          className="inline-flex items-center gap-1 text-[11px] font-medium"
          style={{ color: overdue ? '#F06B78' : 'var(--text-secondary)' }}
        >
          {overdue ? <AlertCircle className="h-3 w-3" /> : <Calendar className="h-3 w-3" />}
          {task.dueDate
            ? overdue
              ? `Overdue · ${formatDate(task.dueDate, { month: 'short', day: 'numeric' })}`
              : formatDate(task.dueDate, { month: 'short', day: 'numeric' })
            : 'No due date'}
        </span>
      </div>
    </motion.article>
  );
}
