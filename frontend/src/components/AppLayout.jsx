import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  CalendarRange,
  BarChart3,
  Settings,
  LogOut,
  Search,
  Bell,
  Plus,
  Menu,
  X,
  AlertCircle,
  Wifi,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import Logo from './Logo';
import ThemeSwitcher from './ThemeSwitcher';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { formatDate, getInitials, isTaskDueToday, isTaskOverdue } from '../utils/taskHelpers';
import TaskFormModal from './TaskFormModal';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'My Tasks', icon: CheckSquare },
  { to: '/today', label: 'Today', icon: CalendarDays },
  { to: '/upcoming', label: 'Upcoming', icon: CalendarClock },
  { to: '/completed', label: 'Completed', icon: CheckCircle2 },
  { to: '/calendar', label: 'Calendar', icon: CalendarRange },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const {
    allTasksSnapshot,
    stats,
    filters,
    updateFilters,
    createTask,
    socketConnected,
  } = useTasks();

  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('taskflow_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const notifRef = useRef(null);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('taskflow_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allowOverdue = user?.preferences?.overdueAlerts ?? true;
  const allowDueToday = user?.preferences?.dueTodayAlerts ?? true;

  const alertTasks = useMemo(() => {
    return allTasksSnapshot
      .filter((t) => {
        if (allowOverdue && isTaskOverdue(t)) return true;
        if (allowDueToday && isTaskDueToday(t)) return true;
        return false;
      })
      .slice(0, 6);
  }, [allTasksSnapshot, allowOverdue, allowDueToday]);

  const alertCount =
    (allowOverdue ? stats.overdue || 0 : 0) + (allowDueToday ? stats.dueToday || 0 : 0);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  );

  const handleGlobalSearchChange = (e) => {
    const value = e.target.value;
    updateFilters({ search: value });
    if (
      value.trim() &&
      !['/tasks', '/today', '/upcoming', '/completed', '/calendar'].includes(location.pathname)
    ) {
      navigate('/tasks');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderSidebarBody = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div
        className="tf-surface-sidebar flex h-full flex-col justify-between border-r px-3.5 py-5 transition-all duration-200"
      >
        <div>
          <div className={`flex items-center ${isCompact ? 'justify-center' : 'justify-between px-1.5'}`}>
            <Logo compact={isCompact} />
            {isMobile ? (
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl p-1.5 transition-colors hover:bg-black/5"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            ) : (
              !isCompact && (
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                  className="rounded-xl p-1.5 transition-colors hover:bg-black/5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <PanelLeftClose className="h-4 w-4" />
                </button>
              )
            )}
          </div>

          {isCompact && !isMobile && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={toggleCollapsed}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="rounded-xl p-2 transition-colors hover:bg-black/5"
                style={{ color: 'var(--text-secondary)' }}
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-6 space-y-1">
            {!isCompact && (
              <p
                className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider uppercase"
                style={{ color: 'var(--text-secondary)' }}
              >
                Workspace
              </p>
            )}
            <nav className="space-y-1" aria-label="Main navigation">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  title={isCompact ? label : undefined}
                  className="relative block"
                >
                  {({ isActive }) => (
                    <div
                      className={`group relative flex items-center rounded-xl py-2.5 text-sm font-medium transition-colors duration-150 ${
                        isCompact ? 'justify-center px-2' : 'justify-between px-3'
                      }`}
                      style={{
                        color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                      }}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={isMobile ? 'tf-nav-pill-mobile' : 'tf-nav-pill-desktop'}
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-xl"
                          style={{
                            background:
                              'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                            boxShadow:
                              '0 6px 16px color-mix(in srgb, var(--accent-primary) 28%, transparent)',
                          }}
                        />
                      )}

                      <span className="relative z-10 flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-110" />
                        {!isCompact && <span>{label}</span>}
                      </span>

                      {!isCompact && label === 'My Tasks' && stats.pending > 0 && (
                        <span
                          className="relative z-10 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
                          style={
                            isActive
                              ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#FFFFFF' }
                              : {
                                  backgroundColor: 'var(--bg-elevated)',
                                  color: 'var(--text-primary)',
                                }
                          }
                        >
                          {stats.pending}
                        </span>
                      )}

                      {!isCompact && label === 'Today' && stats.dueToday > 0 && (
                        <span
                          className="relative z-10 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
                          style={
                            isActive
                              ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#FFFFFF' }
                              : {
                                  backgroundColor: 'rgba(100, 133, 255, 0.14)',
                                  color: 'var(--accent-primary)',
                                }
                          }
                        >
                          {stats.dueToday}
                        </span>
                      )}
                    </div>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        <div
          className="space-y-3 border-t pt-4"
          style={{ borderColor: 'var(--border-color)' }}
        >
          {!isCompact && (
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                <Wifi
                  className="h-3.5 w-3.5"
                  style={{ color: socketConnected ? '#32B889' : 'var(--text-secondary)' }}
                />
                <span>{socketConnected ? 'Live sync active' : 'API sync ready'}</span>
              </div>
            </div>
          )}

          <div className={isCompact ? 'flex justify-center' : ''}>
            <ThemeSwitcher compact={isCompact} />
          </div>

          <button
            type="button"
            onClick={() => navigate('/settings')}
            title={isCompact ? user?.name : undefined}
            className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors ${
              isCompact ? 'justify-center' : ''
            }`}
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
              style={{
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              }}
            >
              {getInitials(user?.name)}
            </div>
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {user?.name}
                </p>
                <p className="truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {user?.email}
                </p>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title={isCompact ? 'Logout' : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#F06B78] transition-colors hover:bg-[#F06B78]/10 ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCompact && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="tf-surface-main flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? 'w-[80px]' : 'w-64'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Slide-out Sidebar */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.aside
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl"
            >
              {renderSidebarBody(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-sidebar) 88%, transparent)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="tf-btn-secondary inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="relative w-full max-w-md">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: 'var(--text-secondary)' }}
                />
                <input
                  type="search"
                  value={filters.search}
                  onChange={handleGlobalSearchChange}
                  placeholder="Search tasks by title..."
                  aria-label="Search tasks"
                  className="tf-input w-full rounded-xl py-2 pr-4 pl-10 text-sm"
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span
                className="hidden rounded-xl px-3 py-1.5 text-xs font-medium md:inline-flex"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-secondary)',
                }}
              >
                {todayFormatted}
              </span>

              {/* Notification Popover */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="tf-btn-secondary relative flex h-10 w-10 items-center justify-center rounded-xl"
                  aria-label="Notifications"
                >
                  <Bell className="h-4.5 w-4.5" />
                  {alertCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                      style={{ backgroundColor: '#F06B78' }}
                    >
                      {alertCount > 9 ? '9+' : alertCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-80 rounded-2xl p-4"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        boxShadow: 'var(--shadow-elevated)',
                      }}
                    >
                      <div
                        className="flex items-center justify-between border-b pb-2.5"
                        style={{ borderColor: 'var(--border-color)' }}
                      >
                        <h3
                          className="font-display text-sm font-bold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          Deadline Alerts
                        </h3>
                        <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                          {alertCount} active
                        </span>
                      </div>
                      <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                        {alertTasks.length === 0 ? (
                          <p
                            className="py-6 text-center text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            All caught up! No active deadline alerts.
                          </p>
                        ) : (
                          alertTasks.map((task) => {
                            const overdue = isTaskOverdue(task);
                            return (
                              <button
                                key={task._id}
                                type="button"
                                onClick={() => {
                                  setNotifOpen(false);
                                  navigate(overdue ? '/tasks' : '/today');
                                }}
                                className="flex w-full items-start gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-black/5"
                              >
                                <AlertCircle
                                  className="mt-0.5 h-4 w-4 shrink-0"
                                  style={{ color: overdue ? '#F06B78' : '#F59E0B' }}
                                />
                                <div className="min-w-0 flex-1">
                                  <p
                                    className="truncate text-xs font-semibold"
                                    style={{ color: 'var(--text-primary)' }}
                                  >
                                    {task.title}
                                  </p>
                                  <p
                                    className="text-[11px]"
                                    style={{ color: 'var(--text-secondary)' }}
                                  >
                                    {overdue ? 'Overdue' : 'Due today'} · {formatDate(task.dueDate)}
                                  </p>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => navigate('/settings')}
                className="hidden h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-white transition-transform hover:scale-105 sm:flex"
                style={{
                  background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                }}
                title={user?.name}
                aria-label="User profile"
              >
                {getInitials(user?.name)}
              </button>

              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="tf-btn-primary inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold sm:px-4"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Create Task</span>
                <span className="sm:hidden">New</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <TaskFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={createTask}
      />
    </div>
  );
}
