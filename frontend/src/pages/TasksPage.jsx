import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus,
  List,
  Kanban,
  CalendarRange,
  FilterX,
  SlidersHorizontal,
  ClipboardList,
  X,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { DEFAULT_CATEGORIES, PRIORITIES, STATUSES } from '../utils/taskHelpers';
import TaskCard from '../components/TaskCard';
import TaskTable from '../components/TaskTable';
import KanbanBoard from '../components/KanbanBoard';
import CalendarView from '../components/CalendarView';
import TaskFormModal from '../components/TaskFormModal';
import TaskDetailModal from '../components/TaskDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';

const VIEW_META = {
  '': {
    title: 'My Tasks',
    subtitle: 'Manage tasks across List, Kanban Board, and Calendar views.',
  },
  today: {
    title: "Today's Tasks",
    subtitle: 'Focused execution list scheduled for today.',
  },
  upcoming: {
    title: 'Upcoming Tasks',
    subtitle: 'Scheduled work from today onward.',
  },
  completed: {
    title: 'Completed Tasks',
    subtitle: 'Archive of finished deliverables and milestones.',
  },
  calendar: {
    title: 'Task Calendar',
    subtitle: 'Visualize deadlines across the month and schedule new work.',
  },
};

const WORKSPACE_MODES = [
  { id: 'list', label: 'List', icon: List },
  { id: 'board', label: 'Board', icon: Kanban },
  { id: 'calendar', label: 'Calendar', icon: CalendarRange },
];

export default function TasksPage({ viewMode = '', initialWorkspaceMode = 'list' }) {
  const {
    tasks,
    categories,
    filters,
    loading,
    updateFilters,
    clearFilters,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
  } = useTasks();
  const { showToast } = useToast();

  const [workspaceMode, setWorkspaceMode] = useState(initialWorkspaceMode);
  const [formOpen, setFormOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState('To Do');
  const [defaultDueDate, setDefaultDueDate] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setWorkspaceMode(initialWorkspaceMode);
  }, [initialWorkspaceMode]);

  useEffect(() => {
    const apiView = viewMode === 'calendar' ? '' : viewMode;
    const patch = { view: apiView };
    if (viewMode === 'upcoming' && filters.sort === 'newest') {
      patch.sort = 'dueDate';
    }
    updateFilters(patch);
  }, [viewMode, updateFilters]);

  const categoryOptions = useMemo(() => {
    const merged = new Set([...DEFAULT_CATEGORIES, ...categories]);
    return Array.from(merged).sort((a, b) => a.localeCompare(b));
  }, [categories]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.search?.trim()) {
      chips.push({ key: 'search', label: `Search: "${filters.search.trim()}"` });
    }
    if (filters.status) {
      chips.push({ key: 'status', label: `Status: ${filters.status}` });
    }
    if (filters.priority) {
      chips.push({ key: 'priority', label: `Priority: ${filters.priority}` });
    }
    if (filters.category) {
      chips.push({ key: 'category', label: `Category: ${filters.category}` });
    }
    if (filters.dueDate) {
      chips.push({ key: 'dueDate', label: `Due: ${filters.dueDate}` });
    }
    if (filters.sort && filters.sort !== 'newest') {
      const sortNames = { oldest: 'Oldest', priority: 'Priority', dueDate: 'Due Date' };
      chips.push({ key: 'sort', label: `Sort: ${sortNames[filters.sort] || filters.sort}` });
    }
    return chips;
  }, [filters]);

  const removeChip = (key) => {
    if (key === 'sort') {
      updateFilters({ sort: 'newest' });
    } else {
      updateFilters({ [key]: '' });
    }
  };

  const apiView = viewMode === 'calendar' ? '' : viewMode;
  const meta = VIEW_META[viewMode] || VIEW_META[''];

  const handleStatusChange = async (task, newStatus) => {
    try {
      const updated = await updateTaskStatus(task._id, newStatus);
      if (selectedTask?._id === task._id) {
        setSelectedTask(updated);
      }
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to update task status'), 'error');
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

  const openCreateModal = (status = 'To Do', dueDate = '') => {
    setEditingTask(null);
    setDefaultStatus(status);
    setDefaultDueDate(dueDate);
    setFormOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Header & Workspace Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1
            className="font-display text-2xl font-extrabold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {meta.title}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {meta.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* List / Board / Calendar Switcher */}
          <div
            role="tablist"
            aria-label="Workspace view mode"
            className="inline-flex rounded-xl p-1"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-color)',
            }}
          >
            {WORKSPACE_MODES.map(({ id, label, icon: Icon }) => {
              const active = workspaceMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setWorkspaceMode(id)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--bg-card)',
                          color: 'var(--accent-primary)',
                          boxShadow: 'var(--shadow-card)',
                        }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => openCreateModal('To Do', '')}
            className="tf-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            Add Task
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <section className="tf-card space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="flex items-center gap-1.5 pr-1 text-xs font-semibold uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </div>

          {viewMode !== 'completed' && (
            <select
              value={filters.status}
              onChange={(e) => updateFilters({ status: e.target.value })}
              aria-label="Filter by status"
              className="tf-input rounded-xl px-3 py-2 text-xs font-medium"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}

          <select
            value={filters.priority}
            onChange={(e) => updateFilters({ priority: e.target.value })}
            aria-label="Filter by priority"
            className="tf-input rounded-xl px-3 py-2 text-xs font-medium"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p} Priority
              </option>
            ))}
          </select>

          <select
            value={filters.category}
            onChange={(e) => updateFilters({ category: e.target.value })}
            aria-label="Filter by category"
            className="tf-input rounded-xl px-3 py-2 text-xs font-medium"
          >
            <option value="">All Categories</option>
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filters.dueDate}
            onChange={(e) => updateFilters({ dueDate: e.target.value })}
            aria-label="Filter by due date"
            className="tf-input rounded-xl px-3 py-1.5 text-xs font-medium"
          />

          <select
            value={filters.sort}
            onChange={(e) => updateFilters({ sort: e.target.value })}
            aria-label="Sort tasks"
            className="tf-input rounded-xl px-3 py-2 text-xs font-medium sm:ml-auto"
          >
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="priority">Sort: Priority</option>
            <option value="dueDate">Sort: Due Date</option>
          </select>

          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={() => clearFilters(apiView)}
              className="tf-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          )}
        </div>

        {/* Removable Active Filter Chips */}
        <AnimatePresence initial={false}>
          {activeChips.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap items-center gap-2 border-t pt-3"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Active:
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => removeChip(chip.key)}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--accent-primary) 14%, transparent)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Workspace Body */}
      {loading && tasks.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="tf-card h-44 animate-pulse rounded-2xl p-5">
              <div
                className="h-5 w-3/4 rounded-lg"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              />
              <div
                className="mt-3 h-4 w-full rounded-lg"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              />
              <div
                className="mt-10 h-5 w-1/2 rounded-lg"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              />
            </div>
          ))}
        </div>
      ) : workspaceMode === 'calendar' ? (
        <CalendarView
          tasks={tasks}
          onSelectTask={setSelectedTask}
          onCreateForDate={(dateStr) => openCreateModal('To Do', dateStr)}
        />
      ) : workspaceMode === 'board' ? (
        <KanbanBoard
          tasks={tasks}
          onSelect={setSelectedTask}
          onEdit={(t) => {
            setEditingTask(t);
            setFormOpen(true);
          }}
          onDelete={(t) => setTaskToDelete(t)}
          onStatusChange={handleStatusChange}
          onQuickCreate={(status) => openCreateModal(status, '')}
        />
      ) : tasks.length === 0 ? (
        <div
          className="tf-card flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-16 text-center"
        >
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-primary) 14%, transparent)',
              color: 'var(--accent-primary)',
            }}
          >
            <ClipboardList className="h-7 w-7" />
          </div>
          <h3
            className="font-display mt-4 text-lg font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {activeChips.length > 0 ? 'No matching tasks found' : 'No tasks in this view'}
          </h3>
          <p className="mt-1.5 max-w-sm text-sm" style={{ color: 'var(--text-secondary)' }}>
            {activeChips.length > 0
              ? 'Try adjusting your search or removing active filter chips.'
              : 'Stay organized by adding a task with clear priorities and deadlines.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={() => clearFilters(apiView)}
                className="tf-btn-secondary rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={() => openCreateModal('To Do', '')}
              className="tf-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Create Task
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table Layout (List View) */}
          <div className="hidden md:block">
            <TaskTable
              tasks={tasks}
              onSelect={setSelectedTask}
              onEdit={(t) => {
                setEditingTask(t);
                setFormOpen(true);
              }}
              onDelete={(t) => setTaskToDelete(t)}
              onStatusChange={handleStatusChange}
            />
          </div>

          {/* Mobile Touch-Friendly Cards */}
          <div className="grid grid-cols-1 gap-3.5 md:hidden">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onSelect={setSelectedTask}
                onEdit={(t) => {
                  setEditingTask(t);
                  setFormOpen(true);
                }}
                onDelete={(t) => setTaskToDelete(t)}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        </>
      )}

      <TaskFormModal
        open={formOpen}
        initialTask={editingTask}
        defaultStatus={defaultStatus}
        defaultDueDate={defaultDueDate}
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
