import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ListTodo,
  TrendingUp,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import AnalyticsCharts from '../components/AnalyticsCharts';
import TaskDetailModal from '../components/TaskDetailModal';
import TaskFormModal from '../components/TaskFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, isTaskOverdue } from '../utils/taskHelpers';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export default function AnalyticsPage() {
  const {
    allTasksSnapshot,
    stats,
    updateTask,
    updateTaskStatus,
    deleteTask,
  } = useTasks();
  const { showToast } = useToast();

  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const overdueTasks = useMemo(
    () =>
      allTasksSnapshot
        .filter((t) => isTaskOverdue(t))
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)),
    [allTasksSnapshot]
  );

  const summaryCards = [
    {
      label: 'Completion Rate',
      value: `${stats.completionPercentage}%`,
      sub: `${stats.completed} of ${stats.total} completed`,
      icon: TrendingUp,
      color: 'var(--accent-primary)',
    },
    {
      label: 'Total Tracked',
      value: stats.total,
      sub: `${stats.pending} active remaining`,
      icon: ListTodo,
      color: '#6485FF',
    },
    {
      label: 'Completed Tasks',
      value: stats.completed,
      sub: 'Successfully finished',
      icon: CheckCircle2,
      color: '#32B889',
    },
    {
      label: 'Overdue Tasks',
      value: stats.overdue,
      sub: stats.overdue > 0 ? 'Past scheduled due date' : 'Zero overdue items',
      icon: AlertTriangle,
      color: '#F06B78',
    },
  ];

  const handleStatusChange = async (task, status) => {
    try {
      const updated = await updateTaskStatus(task._id, status);
      if (selectedTask?._id === task._id) setSelectedTask(updated);
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to update status'), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(taskToDelete._id);
      if (selectedTask?._id === taskToDelete._id) setSelectedTask(null);
      setTaskToDelete(null);
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete task'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="font-display text-2xl font-extrabold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Productivity Analytics
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Live insights calculated directly from your persisted tasks and completion history.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => (
          <div key={item.label} className="tf-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold tracking-wide uppercase"
                style={{ color: 'var(--text-secondary)' }}
              >
                {item.label}
              </span>
              <item.icon className="h-4.5 w-4.5" style={{ color: item.color }} />
            </div>
            <p
              className="font-display mt-3 text-3xl font-extrabold tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            >
              {item.value}
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {item.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Charts: Status Donut + Priority Bar + 7-Day Productivity Area */}
      <AnalyticsCharts stats={stats} showExtended />

      {/* Overdue Task Summary */}
      <section className="tf-card rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2
              className="font-display text-base font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Overdue Task Summary
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Tasks that need immediate attention or rescheduling
            </p>
          </div>
          <span
            className="rounded-full px-3 py-1 text-xs font-bold tabular-nums"
            style={{
              backgroundColor:
                overdueTasks.length > 0 ? 'rgba(240, 107, 120, 0.14)' : 'var(--bg-elevated)',
              color: overdueTasks.length > 0 ? '#F06B78' : 'var(--text-secondary)',
            }}
          >
            {overdueTasks.length} overdue
          </span>
        </div>

        <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-color)' }}>
          {overdueTasks.length === 0 ? (
            <p className="py-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              Great work! You have zero overdue tasks.
            </p>
          ) : (
            overdueTasks.map((task) => (
              <div
                key={task._id}
                onClick={() => setSelectedTask(task)}
                className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-black/[0.025]"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {task.title}
                  </p>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {task.category || 'General'} · {task.priority} Priority · {task.status}
                  </p>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                  style={{ backgroundColor: 'rgba(240, 107, 120, 0.14)', color: '#F06B78' }}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Due {formatDate(task.dueDate)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      <TaskFormModal
        open={formOpen}
        initialTask={editingTask}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={async (payload) => {
          if (editingTask) {
            const updated = await updateTask(editingTask._id, payload);
            if (selectedTask?._id === editingTask._id) setSelectedTask(updated);
          }
        }}
      />

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onEdit={(t) => {
          setSelectedTask(null);
          setEditingTask(t);
          setFormOpen(true);
        }}
        onDelete={(t) => setTaskToDelete(t)}
        onToggleComplete={(t) =>
          handleStatusChange(t, t.status === 'Completed' ? 'To Do' : 'Completed')
        }
        onStatusChange={handleStatusChange}
      />

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Are you sure you want to permanently delete "${taskToDelete?.title}"? This action cannot be undone.`}
        loading={deleting}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
