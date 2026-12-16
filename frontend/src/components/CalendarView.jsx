import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-react';
import {
  STATUS_COLORS,
  formatDate,
  isTaskOverdue,
  toDateInputValue,
} from '../utils/taskHelpers';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarView({ tasks, onSelectTask, onCreateForDate }) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDateKey, setSelectedDateKey] = useState(toDateInputValue(today));

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const tasksByDate = useMemo(() => {
    const map = new Map();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      const key = toDateInputValue(task.dueDate);
      if (!key) continue;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(task);
    }
    return map;
  }, [tasks]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const cells = [];
    for (let i = 0; i < totalCells; i += 1) {
      const cellDate = new Date(year, month, 1 - startOffset + i);
      cells.push({
        date: cellDate,
        key: toDateInputValue(cellDate),
        isCurrentMonth: cellDate.getMonth() === month,
        isToday: toDateInputValue(cellDate) === toDateInputValue(today),
      });
    }
    return cells;
  }, [year, month]);

  const selectedDayTasks = tasksByDate.get(selectedDateKey) || [];
  const monthLabel = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const getTaskColor = (task) => {
    if (isTaskOverdue(task)) return STATUS_COLORS.Overdue;
    return STATUS_COLORS[task.status] || STATUS_COLORS['To Do'];
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      {/* Monthly Grid */}
      <div className="tf-card rounded-2xl p-4 sm:p-5 xl:col-span-2">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2
              className="font-display text-lg font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {monthLabel}
            </h2>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                setSelectedDateKey(toDateInputValue(now));
              }}
              className="tf-btn-secondary rounded-lg px-2.5 py-1 text-xs font-semibold"
            >
              Today
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="tf-btn-secondary flex h-8 w-8 items-center justify-center rounded-lg"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="tf-btn-secondary flex h-8 w-8 items-center justify-center rounded-lg"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-[11px] font-semibold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              {day}
            </div>
          ))}

          {calendarDays.map((cell) => {
            const dayTasks = tasksByDate.get(cell.key) || [];
            const isSelected = cell.key === selectedDateKey;

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedDateKey(cell.key)}
                className="flex min-h-[72px] flex-col items-stretch rounded-xl p-1.5 text-left transition-all sm:min-h-[90px]"
                style={{
                  backgroundColor: isSelected
                    ? 'color-mix(in srgb, var(--accent-primary) 12%, var(--bg-elevated))'
                    : cell.isCurrentMonth
                    ? 'var(--bg-card)'
                    : 'var(--bg-elevated)',
                  border: isSelected
                    ? '1.5px solid var(--accent-primary)'
                    : '1px solid var(--border-color)',
                  opacity: cell.isCurrentMonth ? 1 : 0.52,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold tabular-nums"
                    style={
                      cell.isToday
                        ? { backgroundColor: 'var(--accent-primary)', color: '#ffffff' }
                        : { color: 'var(--text-primary)' }
                    }
                  >
                    {cell.date.getDate()}
                  </span>
                  {dayTasks.length > 0 && (
                    <span
                      className="text-[10px] font-semibold sm:hidden"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {dayTasks.length}
                    </span>
                  )}
                </div>

                <div className="mt-1 hidden space-y-1 sm:block">
                  {dayTasks.slice(0, 2).map((t) => {
                    const c = getTaskColor(t);
                    return (
                      <div
                        key={t._id}
                        className="truncate rounded px-1.5 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${c} 16%, transparent)`,
                          color: c,
                        }}
                      >
                        {t.title}
                      </div>
                    );
                  })}
                  {dayTasks.length > 2 && (
                    <div
                      className="px-1 text-[10px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      +{dayTasks.length - 2} more
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Agenda */}
      <div className="tf-card flex flex-col rounded-2xl p-5">
        <div className="flex items-center justify-between border-b pb-3.5" style={{ borderColor: 'var(--border-color)' }}>
          <div>
            <p className="text-xs font-semibold uppercase" style={{ color: 'var(--text-secondary)' }}>
              Selected Date
            </p>
            <h3 className="font-display mt-0.5 text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              {formatDate(`${selectedDateKey}T12:00:00`)}
            </h3>
          </div>
          {onCreateForDate && (
            <button
              type="button"
              onClick={() => onCreateForDate(selectedDateKey)}
              className="tf-btn-primary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          )}
        </div>

        <div className="mt-4 flex-1 space-y-2.5">
          {selectedDayTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
              >
                <CalendarIcon className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                No deadlines on this day
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Click Add to schedule a task for this date.
              </p>
            </div>
          ) : (
            selectedDayTasks.map((task) => {
              const color = getTaskColor(task);
              return (
                <button
                  key={task._id}
                  type="button"
                  onClick={() => onSelectTask(task)}
                  className="flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <span
                    className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-semibold ${
                        task.status === 'Completed' ? 'line-through opacity-60' : ''
                      }`}
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {task.category || 'General'} · {task.priority} · {task.status}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
