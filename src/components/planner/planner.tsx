"use client";

import { useState, useSyncExternalStore } from "react";
import { AcademicCapIcon, ArrowUpRightIcon, CalendarDaysIcon, CheckIcon, ClockIcon, ClipboardDocumentListIcon, SunIcon } from "@heroicons/react/24/outline";
import { courses, tasks } from "@/lib/planner";
import { TaskDetails } from "./task-details";

const sections = [
  { label: "Today", icon: SunIcon },
  { label: "Tasks", icon: ClipboardDocumentListIcon },
  { label: "Timetable", icon: CalendarDaysIcon },
] as const;

const storageKey = "campusflow-completed-v1";
const eventName = "campusflow-completion";
let fallback: string | null = null;

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(eventName, notify);
  };
}

function completedSnapshot() {
  if (fallback !== null) return fallback;
  try {
    return window.localStorage.getItem(storageKey) ?? "[]";
  } catch {
    return "[]";
  }
}

function parseCompleted(value: string): string[] {
  try {
    const decoded: unknown = JSON.parse(value);
    return Array.isArray(decoded) ? decoded.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function Planner() {
  const [view, setView] = useState<(typeof sections)[number]["label"]>("Today");
  const [selected, setSelected] = useState<string>(tasks[0].id);
  const completed = parseCompleted(useSyncExternalStore(subscribe, completedSnapshot, () => "[]"));
  const currentTask = tasks.find(task => task.id === selected) ?? tasks[0];
  const nextClass = courses[0];
  const visibleTasks = view === "Today" ? tasks.filter(task => task.due === "Today") : tasks;
  const doneCount = visibleTasks.filter(task => completed.includes(task.id)).length;

  function toggleTask(id: string) {
    const latest = parseCompleted(completedSnapshot());
    const next = JSON.stringify(latest.includes(id) ? latest.filter(item => item !== id) : [...latest, id]);
    try {
      window.localStorage.setItem(storageKey, next);
      fallback = null;
    } catch {
      fallback = next;
    }
    window.dispatchEvent(new Event(eventName));
  }

  return (
    <>
      <a className="sr-only focus:not-sr-only" href="#main-content">Skip to content</a>
      <header className="planner-header">
        <div className="planner-shell flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-2 text-lg font-bold">
            <span className="planner-brand-icon"><AcademicCapIcon className="size-6" aria-hidden="true" /></span> CampusFlow
          </div>
          <nav aria-label="Planner" className="flex flex-wrap gap-1">
            {sections.map(({ label, icon: Icon }) => (
              <button key={label} type="button" className="planner-nav" aria-current={view === label ? "page" : undefined} onClick={() => {
                setView(label);
                if (label === "Today" && currentTask.due !== "Today") setSelected(tasks[0].id);
              }}>
                <Icon className="size-5" aria-hidden="true" /> {label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main id="main-content" className="planner-shell space-y-6 py-6 sm:py-10">
        <div className="planner-hero">
          <div aria-hidden="true" className="planner-orbit"><span /><span /><span /></div>
          <div>
            <p className="planner-hero-label"><SunIcon className="size-4" aria-hidden="true" /> Student planner</p>
            <h1 className="mt-3 font-display text-6xl leading-none sm:text-7xl">{view === "Today" ? "Your day, in focus." : view}</h1>
          </div>
          {view !== "Timetable" && <div className="planner-progress">
            <p className="text-sm font-semibold" aria-live="polite">{doneCount} of {visibleTasks.length} tasks complete</p>
            <progress aria-label="Task completion" value={doneCount} max={visibleTasks.length} />
          </div>}
        </div>

        {view === "Timetable" ? (
          <section className="planner-card" aria-labelledby="classes-title">
            <h2 id="classes-title" className="font-display text-4xl">Today&apos;s classes</h2>
            <ul className="mt-4 divide-y divide-border">
              {courses.map(course => <li key={course.code} className="flex flex-wrap justify-between gap-2 py-4">
                <div><p className="font-semibold">{course.name}</p><p className="text-sm text-muted-foreground">{course.code} · {course.room}</p></div>
                <p className="text-sm font-semibold">{course.time}</p>
              </li>)}
            </ul>
          </section>
        ) : (
          <div className="planner-dashboard">
            <section className="planner-card planner-work" aria-labelledby="tasks-title">
              <h2 id="tasks-title" className="font-display text-4xl">{view === "Today" ? "Due today" : "All tasks"}</h2>
              <ul className="mt-4 space-y-2">
                {visibleTasks.map(task => (
                  <li key={task.id}>
                    <button type="button" aria-pressed={selected === task.id} aria-controls="task-details" className="planner-task" onClick={() => setSelected(task.id)}>
                      <span className="planner-icon-tile"><ClipboardDocumentListIcon className="size-5" aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{task.title}</span>
                        <span className="block text-sm text-muted-foreground">{task.course} · {completed.includes(task.id) ? "Complete" : task.due}</span>
                      </span>
                      {completed.includes(task.id) ? <CheckIcon className="size-5 shrink-0" aria-hidden="true" /> : <ArrowUpRightIcon className="size-5 shrink-0" aria-hidden="true" />}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <div className="grid gap-5">
              {view === "Today" && <section className="planner-card planner-class" aria-labelledby="class-title">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  <span className="planner-icon-tile"><CalendarDaysIcon className="size-5" aria-hidden="true" /></span> Next class
                </div>
                <h2 id="class-title" className="mt-3 font-display text-4xl">{nextClass.name}</h2>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><ClockIcon className="size-4" aria-hidden="true" /> {nextClass.time} · {nextClass.room}</p>
                <button className="planner-nav mt-3" type="button" onClick={() => setView("Timetable")}>View timetable <ArrowUpRightIcon className="size-4" aria-hidden="true" /></button>
              </section>}
              <TaskDetails task={currentTask} complete={completed.includes(currentTask.id)} onToggle={() => toggleTask(currentTask.id)} />
            </div>
          </div>
        )}
        <p className="text-sm text-muted-foreground">Sample coursework and classes</p>
      </main>
    </>
  );
}
