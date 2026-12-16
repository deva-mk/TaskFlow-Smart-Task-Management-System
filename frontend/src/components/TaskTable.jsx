import { AlertCircle, Check, Edit3, Trash2 } from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  STATUSES,
  formatDate,
  isTaskOverdue,
} from '../utils/taskHelpers';

export default function TaskTable({
  tasks,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <div className="tf-card overflow-hidden rounded-2xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr
              className="border-b text-[11px] font-semibold tracking-wider uppercase"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
              }}
            >
              <th className="px-5 py-3.5">Task</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Priority</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Due Date</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm" style={{ borderColor: 'var(--border-color)' }}>
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task);
              const isCompleted = task.status === 'Completed';
              const priority = PRIORITY_META[task.priority] || PRIORITY_META.Medium;
              const statusMeta = STATUS_META[task.status] || STATUS_META['To Do'];

              return (
                <tr
                  key={task._id}
                  onClick={() => onSelect(task)}
                  className="cursor-pointer transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <td className="max-w-xs px-5 py-3.5">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStatusChange(task, isCompleted ? 'To Do' : 'Completed');
                        }}
                        aria-label={`Toggle completion for ${task.title}`}
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors"
                        style={
                          isCompleted
                            ? { backgroundColor: '#32B889', borderColor: '#32B889', color: '#FFFFFF' }
                            : { borderColor: 'var(--border-color)' }
                        }
                      >
                        {isCompleted && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`truncate font-semibold ${
                            isCompleted ? 'line-through opacity-55' : ''
                          }`}
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p
                            className="mt-0.5 truncate text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {task.category || 'General'}
                    </span>
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      style={{ backgroundColor: priority.bg, color: priority.color }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: priority.dot }}
                      />
                      {task.priority}
                    </span>
                  </td>

                  <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={task.status}
                      onChange={(e) => onStatusChange(task, e.target.value)}
                      aria-label={`Change status for ${task.title}`}
                      className="cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold focus:outline-none"
                      style={{
                        backgroundColor: statusMeta.bg,
                        color: statusMeta.color,
                        borderColor: 'transparent',
                      }}
                    >
                      {STATUSES.map((s) => (
                        <option
                          key={s}
                          value={s}
                          style={{
                            backgroundColor: 'var(--bg-card)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {task.dueDate ? (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-medium"
                        style={{ color: overdue ? '#F06B78' : 'var(--text-secondary)' }}
                      >
                        {overdue && <AlertCircle className="h-3.5 w-3.5" />}
                        {formatDate(task.dueDate)}
                      </span>
                    ) : (
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        —
                      </span>
                    )}
                  </td>

                  <td
                    className="px-5 py-3.5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        className="rounded-lg p-1.5 transition-colors hover:bg-black/5"
                        style={{ color: 'var(--text-secondary)' }}
                        title="Edit task"
                        aria-label={`Edit ${task.title}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        className="rounded-lg p-1.5 text-[#F06B78] transition-colors hover:bg-[#F06B78]/10"
                        title="Delete task"
                        aria-label={`Delete ${task.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
