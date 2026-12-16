import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';
import { STATUS_COLORS } from '../utils/taskHelpers';

const COLUMNS = [
  { id: 'To Do', title: 'To Do', color: STATUS_COLORS['To Do'] },
  { id: 'In Progress', title: 'In Progress', color: STATUS_COLORS['In Progress'] },
  { id: 'Completed', title: 'Completed', color: STATUS_COLORS.Completed },
];

export default function KanbanBoard({
  tasks,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
  onQuickCreate,
}) {
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleDragStart = (e, task) => {
    setDraggedTaskId(task._id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task._id);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverCol(null);
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== columnId) {
      setDragOverCol(columnId);
    }
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDragOverCol(null);
    setDraggedTaskId(null);

    if (!taskId) return;
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === targetStatus) return;

    try {
      await onStatusChange(task, targetStatus);
    } catch {
      // Rollback & error toast handled in TaskContext
    }
  };

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      <div className="grid min-w-[820px] grid-cols-3 gap-4 lg:min-w-0">
        {COLUMNS.map((col) => {
          const columnTasks = tasks.filter((t) => t.status === col.id);
          const isOver = dragOverCol === col.id;

          return (
            <div
              key={col.id}
              data-kanban-column={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setDragOverCol((prev) => (prev === col.id ? null : prev));
                }
              }}
              onDrop={(e) => handleDrop(e, col.id)}
              className="flex min-h-[420px] flex-col rounded-2xl p-3.5 transition-all duration-150"
              style={{
                backgroundColor: isOver
                  ? 'color-mix(in srgb, var(--accent-primary) 8%, var(--bg-elevated))'
                  : 'var(--bg-elevated)',
                border: isOver
                  ? '1.5px dashed var(--accent-primary)'
                  : '1px solid var(--border-color)',
              }}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: col.color }}
                  />
                  <h3
                    className="font-display text-sm font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {col.title}
                  </h3>
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    {columnTasks.length}
                  </span>
                </div>

                {onQuickCreate && (
                  <button
                    type="button"
                    onClick={() => onQuickCreate(col.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:opacity-80"
                    style={{
                      color: 'var(--text-secondary)',
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                    }}
                    title={`Add task to ${col.title}`}
                    aria-label={`Add task to ${col.title}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-3">
                <AnimatePresence initial={false}>
                  {columnTasks.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center"
                      style={{
                        borderColor: 'var(--border-color)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <p className="text-xs font-medium">
                        {isOver ? `Drop to move to ${col.title}` : `No tasks in ${col.title}`}
                      </p>
                    </motion.div>
                  ) : (
                    columnTasks.map((task) => (
                      <div
                        key={task._id}
                        style={{
                          opacity: draggedTaskId === task._id ? 0.45 : 1,
                          transition: 'opacity 150ms ease',
                        }}
                      >
                        <TaskCard
                          task={task}
                          compact
                          draggable
                          onDragStart={(e) => handleDragStart(e, task)}
                          onDragEnd={handleDragEnd}
                          onSelect={onSelect}
                          onEdit={onEdit}
                          onDelete={onDelete}
                          onStatusChange={onStatusChange}
                        />
                      </div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
