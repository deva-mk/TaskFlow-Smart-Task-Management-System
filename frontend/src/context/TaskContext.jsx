import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const TaskContext = createContext(null);

const INITIAL_STATS = {
  total: 0,
  completed: 0,
  pending: 0,
  todo: 0,
  inProgress: 0,
  overdue: 0,
  dueToday: 0,
  completionPercentage: 0,
  byPriority: { High: 0, Medium: 0, Low: 0 },
  byStatus: { 'To Do': 0, 'In Progress': 0, Completed: 0 },
  weeklyActivity: [],
};

export const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  category: '',
  dueDate: '',
  view: '',
  sort: 'newest',
};

export const TaskProvider = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [allTasksSnapshot, setAllTasksSnapshot] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const fetchTasks = useCallback(
    async (overrideFilters = null) => {
      if (!isAuthenticated) return;
      const activeFilters = overrideFilters || filtersRef.current;

      setLoading(true);
      try {
        const params = {};
        if (activeFilters.search?.trim()) params.search = activeFilters.search.trim();
        if (activeFilters.status) params.status = activeFilters.status;
        if (activeFilters.priority) params.priority = activeFilters.priority;
        if (activeFilters.category) params.category = activeFilters.category;
        if (activeFilters.dueDate) params.dueDate = activeFilters.dueDate;
        if (activeFilters.view) params.view = activeFilters.view;
        if (activeFilters.sort) params.sort = activeFilters.sort;

        const { data } = await api.get('/tasks', { params });
        setTasks(data.tasks || []);
        setStats(data.stats || INITIAL_STATS);
        setCategories(data.categories || []);

        const hasNoActiveFilter =
          !params.search &&
          !params.status &&
          !params.priority &&
          !params.category &&
          !params.dueDate &&
          !params.view;
        if (hasNoActiveFilter) {
          setAllTasksSnapshot(data.tasks || []);
        }
      } catch (error) {
        showToast(getErrorMessage(error, 'Failed to load tasks'), 'error');
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, showToast]
  );

  const refreshOverviewSnapshot = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await api.get('/tasks', { params: { sort: 'newest' } });
      setAllTasksSnapshot(data.tasks || []);
      setStats(data.stats || INITIAL_STATS);
      setCategories(data.categories || []);
    } catch {
      // Handled by main fetchTasks
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setTasks([]);
      setAllTasksSnapshot([]);
      setStats(INITIAL_STATS);
      setCategories([]);
      setSocketConnected(false);
      return;
    }
    fetchTasks(filters);
  }, [isAuthenticated, filters, fetchTasks]);

  useEffect(() => {
    if (!isAuthenticated || !token) return undefined;

    const socketUrl =
      import.meta.env.VITE_SOCKET_URL ||
      (window.location.origin.includes(':5173') ? 'http://localhost:5000' : window.location.origin);

    const socket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));

    const handleRealtimeSync = (payload) => {
      if (payload?.stats) setStats(payload.stats);
      if (payload?.categories) setCategories(payload.categories);
      fetchTasks(filtersRef.current);
      refreshOverviewSnapshot();
    };

    socket.on('task:created', handleRealtimeSync);
    socket.on('task:updated', handleRealtimeSync);
    socket.on('task:deleted', handleRealtimeSync);

    return () => {
      socket.disconnect();
      setSocketConnected(false);
    };
  }, [isAuthenticated, token, fetchTasks, refreshOverviewSnapshot]);

  const createTask = async (payload) => {
    const { data } = await api.post('/tasks', payload);
    await Promise.all([fetchTasks(filtersRef.current), refreshOverviewSnapshot()]);
    showToast('Task created successfully');
    return data.task;
  };

  const updateTask = async (id, payload) => {
    const { data } = await api.put(`/tasks/${id}`, payload);
    await Promise.all([fetchTasks(filtersRef.current), refreshOverviewSnapshot()]);
    showToast('Task updated successfully');
    return data.task;
  };

  /**
   * Optimistically update task status immediately in UI (for smooth Kanban DnD & checkbox clicks),
   * persist to backend, and cleanly roll back on API failure.
   */
  const updateTaskStatus = async (id, status) => {
    const previousTasks = tasks;
    const previousSnapshot = allTasksSnapshot;

    const applyStatus = (list) =>
      list.map((t) =>
        t._id === id
          ? {
              ...t,
              status,
              completedAt: status === 'Completed' ? t.completedAt || new Date().toISOString() : null,
            }
          : t
      );

    setTasks(applyStatus);
    setAllTasksSnapshot(applyStatus);

    try {
      const { data } = await api.patch(`/tasks/${id}/status`, { status });
      await Promise.all([fetchTasks(filtersRef.current), refreshOverviewSnapshot()]);
      showToast(`Moved to ${status}`);
      return data.task;
    } catch (error) {
      setTasks(previousTasks);
      setAllTasksSnapshot(previousSnapshot);
      showToast(getErrorMessage(error, 'Could not update task status. Changes reverted.'), 'error');
      throw error;
    }
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    await Promise.all([fetchTasks(filtersRef.current), refreshOverviewSnapshot()]);
    showToast('Task deleted successfully');
  };

  const updateFilters = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const clearFilters = useCallback((preserveView = '') => {
    setFilters({ ...DEFAULT_FILTERS, view: preserveView });
  }, []);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        allTasksSnapshot,
        stats,
        categories,
        filters,
        loading,
        socketConnected,
        fetchTasks,
        refreshOverviewSnapshot,
        createTask,
        updateTask,
        updateTaskStatus,
        deleteTask,
        updateFilters,
        clearFilters,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
};
