"use client";

import { useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import { format, isSameDay, parseISO, startOfMonth } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { TaskRow } from "@/components/tasks/task-row";
import { useTodayStore } from "@/stores/today-store";
import { useMounted } from "@/lib/utils/use-mounted";
import { cn } from "@/lib/utils/cn";

// Nav arrow button shared by prev/next controls
function NavBtn({ onClick, label, dir }: { onClick: () => void; label: string; dir: "left" | "right" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] transition hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        {dir === "left" ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
      </svg>
    </button>
  );
}

export function CalendarDashboard() {
  const tasks = useTodayStore((state) => state.tasks);
  const isHydrated = useTodayStore((state) => state.isHydrated);
  const mounted = useMounted();

  // The displayed month (controls which month is visible in the grid)
  const [viewMonth, setViewMonth] = useState<Date>(() => startOfMonth(new Date()));
  // The selected calendar date (preserved when changing months)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const scheduledDateSet = useMemo(() => {
    const set = new Set<string>();
    for (const task of tasks) {
      const date = task.scheduledDate ?? task.dueDate;
      if (date) set.add(date);
    }
    return set;
  }, [tasks]);

  const hasTasksMatcher = useMemo(
    () => (date: Date) => scheduledDateSet.has(format(date, "yyyy-MM-dd")),
    [scheduledDateSet]
  );

  const dayTasks = useMemo(
    () => tasks.filter((task) => { const date = task.scheduledDate ?? task.dueDate; return date ? isSameDay(parseISO(date), selectedDate) : false; }),
    [tasks, selectedDate],
  );

  function goToPrevMonth() {
    setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  }
  function goToNextMonth() {
    setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));
  }

  if (!mounted || !isHydrated) {
    return (
      <div className="mx-auto grid max-w-5xl gap-6 pb-20 lg:grid-cols-[1.4fr_1fr]">
        <div className="h-[26rem] animate-pulse rounded-[var(--radius-xl)] bg-[var(--surface-muted)]" />
        <div className="h-64 animate-pulse rounded-[var(--radius-xl)] bg-[var(--surface-muted)]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl pb-20">
      <header className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Planning</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Calendar</h1>
        <p className="mt-3 text-sm text-[var(--muted-foreground)]">A clear view of your time and attention.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        {/* ── Calendar panel ── */}
        <section aria-label="Monthly calendar" className="relative rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] sm:p-6">
          {/* Custom month nav header */}
          <div className="mb-5 flex items-center justify-between">
            <NavBtn onClick={goToPrevMonth} label="Previous month" dir="left" />
            <AnimatePresence mode="wait">
              <motion.p
                key={format(viewMonth, "yyyy-MM")}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.15 }}
                className="text-base font-semibold tracking-[-0.02em]"
              >
                {format(viewMonth, "MMMM yyyy")}
              </motion.p>
            </AnimatePresence>
            <NavBtn onClick={goToNextMonth} label="Next month" dir="right" />
          </div>

          <DayPicker
            mode="single"
            month={viewMonth}
            onMonthChange={setViewMonth}
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            modifiers={{ hasTasks: hasTasksMatcher }}
            modifiersClassNames={{
              hasTasks: "relative after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-[var(--accent)]",
            }}
            showOutsideDays
            hideNavigation
            classNames={{
              months: "flex",
              month: "w-full",
              month_caption: "hidden",
              month_grid: "w-full border-collapse",
              weekdays: "text-xs text-[var(--subtle-foreground)]",
              weekday: "h-10 font-medium",
              day: "relative h-11 p-0 text-center sm:h-14",
              day_button: "relative grid size-9 place-items-center rounded-[var(--radius-md)] text-sm outline-none transition hover:bg-[var(--surface-muted)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] sm:size-10",
              selected: "[&>button]:bg-[var(--accent)] [&>button]:text-[var(--accent-foreground)] hover:[&>button]:bg-[var(--accent)]",
              today: "font-semibold text-[var(--accent)]",
              outside: "text-[var(--subtle-foreground)]",
              disabled: "opacity-40",
            }}
          />
        </section>

        {/* ── Day panel ── */}
        <section aria-live="polite" className="min-h-64 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Selected day</p>
          <h2 className="mt-2 text-xl font-semibold tracking-[-0.035em]">{format(selectedDate, "EEEE, MMMM d")}</h2>
          <AnimatePresence mode="wait">
            <motion.div
              key={format(selectedDate, "yyyy-MM-dd")}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="mt-5"
            >
              {dayTasks.length ? (
                <ul>{dayTasks.map((task) => <TaskRow key={task.id} task={task} />)}</ul>
              ) : (
                <div className="grid min-h-36 place-items-center rounded-[var(--radius-lg)] bg-[var(--surface-muted)] px-5 text-center">
                  <p className="text-sm text-[var(--muted-foreground)]">Nothing scheduled for this day.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}
