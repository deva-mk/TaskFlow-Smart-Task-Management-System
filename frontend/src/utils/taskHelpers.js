export const DEFAULT_CATEGORIES = [
  'Work',
  'Engineering',
  'Design',
  'Personal',
  'Study',
  'Finance',
  'Health',
  'General',
];

export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['To Do', 'In Progress', 'Completed'];

export const getGreeting = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const getStartOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export const getEndOfToday = () => {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
};

export const isTaskOverdue = (task) => {
  if (!task || task.status === 'Completed' || !task.dueDate) return false;
  return new Date(task.dueDate) < getStartOfToday();
};

export const isTaskDueToday = (task) => {
  if (!task || task.status === 'Completed' || !task.dueDate) return false;
  const due = new Date(task.dueDate);
  return due >= getStartOfToday() && due <= getEndOfToday();
};

export const formatDate = (value, options = { month: 'short', day: 'numeric', year: 'numeric' }) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', options);
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const STATUS_COLORS = {
  'To Do': '#8B95A7',
  'In Progress': '#6485FF',
  Completed: '#32B889',
  Overdue: '#F06B78',
};

export const PRIORITY_META = {
  High: {
    color: 'var(--priority-high)',
    bg: 'var(--priority-high-bg)',
    dot: '#F06B78',
  },
  Medium: {
    color: 'var(--priority-medium)',
    bg: 'var(--priority-medium-bg)',
    dot: '#F59E0B',
  },
  Low: {
    color: 'var(--priority-low)',
    bg: 'var(--priority-low-bg)',
    dot: '#32B889',
  },
};

export const STATUS_META = {
  'To Do': {
    color: '#8B95A7',
    bg: 'rgba(139, 149, 167, 0.14)',
  },
  'In Progress': {
    color: '#6485FF',
    bg: 'rgba(100, 133, 255, 0.14)',
  },
  Completed: {
    color: '#32B889',
    bg: 'rgba(50, 184, 137, 0.14)',
  },
};
