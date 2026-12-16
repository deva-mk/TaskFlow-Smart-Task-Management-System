import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  ListTodo,
  Loader2,
  ArrowRight,
  Calendar,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import AnalyticsCharts from '../components/AnalyticsCharts';
import TaskFormModal from '../components/TaskFormModal';
import TaskDetailModal from '../components/TaskDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  PRIORITY_META,
  STATUS_META,
  formatDate,
  getGreeting,
  isTaskOverdue,
} from '../utils/taskHelpers';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } },
};

export default function OverviewPage() {
  const { user } = useAuth();
  const {
    allTasksSnapshot,
    stats,
    loading,
    createTask,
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

  const greeting = getGreeting();
  const displayName = user?.name || 'there';

  const recentTasks = useMemo(
    () =>
      [...allTasksSnapshot]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    [allTasksSnapshot]
  );

  const upcomingDeadlines = useMemo(
    () =>
      allTasksSnapshot
        .filter((t) => t.status !== 'Completed' && t.dueDate)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5),
    [allTasksSnapshot]
  );

  const kpiCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: ListTodo,
      color: 'var(--accent-primary)',
      bg: 'color-mix(in srgb, var(--accent-primary) 14%, transparent)',
      sub: `${stats.completionPercentage}% overall completion`,
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      color: '#32B889',
      bg: 'rgba(50, 184, 137, 0.14)',
      sub: 'Finished deliverables',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: Loader2,
      color: '#6485FF',
      bg: 'rgba(100, 133, 255, 0.14)',
      sub: `${stats.todo} waiting in To Do`,
    },
    {
      label: 'Overdue',
      value: stats.overdue,
      icon: AlertTriangle,
      color: stats.overdue > 0 ? '#F06B78' : 'var(--text-secondary)',
      bg: stats.overdue > 0 ? 'rgba(240, 107, 120, 0.14)' : 'var(--bg-elevated)',
      sub: stats.overdue > 0 ? 'Requires immediate attention' : 'All deadlines on schedule',
    },
  ];

  const handleStatusChange = async (task, nextStatus) => {
    try {
      const updated = await updateTaskStatus(task._id, nextStatus);
      if (selectedTask?._id === task._id) {
        setSelectedTask(updated);
      }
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
      {/* Welcome Banner */}
      <section className="tf-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-primary) 14%, transparent)',
              color: 'var(--accent-primary)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Plan Smarter. Work Better. Achieve More.
          </span>
          <h1
            className="font-display mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {greeting}, {displayName}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {stats.total === 0
              ? 'Your workspace is ready. Create your first task to start tracking milestones.'
              : `Today's summary: ${stats.dueToday} task${
                  stats.dueToday === 1 ? '' : 's'
                } due today, ${stats.pending} open overall, and ${stats.overdue} overdue.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/tasks"
            className="tf-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            Open Workspace
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setFormOpen(true);
            }}
            className="tf-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            Create Task
          </button>
        </div>
      </section>

      {/* Staggered KPI Cards */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((card) => (
          <motion.div
            key={card.label}
            variants={cardVariants}
            whileHover={{ y: -2 }}
            className="tf-card rounded-2xl p-5"
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold tracking-wide uppercase"
                style={{ color: 'var(--text-secondary)' }}
              >
                {card.label}
              </span>
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: card.bg, color: card.color }}
              >
                <card.icon className="h-4.5 w-4.5" />
              </div>
            </div>
            <p
              className="font-display mt-3 text-3xl font-extrabold tracking-tight tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            >
              {loading && stats.total === 0 ? '—' : card.value}
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {card.sub}
            </p>
          </motion.div>
        ))}
      </motion.section>

      {/* Completion Progress & Charts */}
      <AnalyticsCharts stats={stats} />

      {/* Recent Tasks & Upcoming Deadlines */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recent Tasks */}
        <div className="tf-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2
                className="font-display text-base font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Recent Tasks
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Latest additions across your workspace
              </p>
            </div>
            <Link
              to="/tasks"
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              View all
            </Link>
          </div>

          <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-color)' }}>
            {recentTasks.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  No tasks created yet.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setFormOpen(true);
                  }}
                  className="tf-btn-secondary mt-3 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create your first task
                </button>
              </div>
            ) : (
              recentTasks.map((task) => {
                const statusMeta = STATUS_META[task.status] || STATUS_META['To Do'];
                const priorityMeta = PRIORITY_META[task.priority] || PRIORITY_META.Medium;
                return (
                  <div
                    key={task._id}
                    onClick={() => setSelectedTask(task)}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.025]"
                    style={{ borderColor: 'var(--border-color)' }}
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-semibold ${
                          task.status === 'Completed' ? 'line-through opacity-55' : ''
                        }`}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {task.title}
                      </p>
                      <div
                        className="mt-1 flex flex-wrap items-center gap-2 text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <span>{task.category || 'General'}</span>
                        <span>·</span>
                        <span
                          className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                          style={{ backgroundColor: priorityMeta.bg, color: priorityMeta.color }}
                        >
                          {task.priority}
                        </span>
                      </div>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold"
                      style={{ backgroundColor: statusMeta.bg, color: statusMeta.color }}
                    >
                      {task.status}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="tf-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2
                className="font-display text-base font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Upcoming Deadlines
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Open tasks prioritized by due date
              </p>
            </div>
            <Link
              to="/calendar"
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              Open calendar
            </Link>
          </div>

          <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-color)' }}>
            {upcomingDeadlines.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  No open tasks with deadlines right now.
                </p>
              </div>
            ) : (
              upcomingDeadlines.map((task) => {
                const overdue = isTaskOverdue(task);
                return (
                  <div
                    key={task._id}
                    onClick={() => setSelectedTask(task)}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.025]"
                    style={{ borderColor: 'var(--border-color)' }}
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-sm font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {task.category || 'General'} · {task.priority} Priority
                      </p>
                    </div>
                    <span
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                      style={
                        overdue
                          ? { backgroundColor: 'rgba(240, 107, 120, 0.14)', color: '#F06B78' }
                          : {
                              backgroundColor: 'var(--bg-elevated)',
                              color: 'var(--text-secondary)',
                            }
                      }
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {overdue
                        ? `Overdue (${formatDate(task.dueDate)})`
                        : formatDate(task.dueDate)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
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
          } else {
            await createTask(payload);
          }
        }}
      />

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onEdit={(task) => {
          setSelectedTask(null);
          setEditingTask(task);
          setFormOpen(true);
        }}
        onDelete={(task) => setTaskToDelete(task)}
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
