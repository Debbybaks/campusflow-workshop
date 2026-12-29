"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { AcademicCapIcon, ArrowUpRightIcon, CalendarDaysIcon, CheckIcon, ClipboardDocumentListIcon, SunIcon } from "@heroicons/react/24/outline";
import { courses, tasks, type Task } from "@/lib/planner";
import { TaskDetails } from "./task-details";

const sections = [
  { label: "Today", icon: SunIcon },
  { label: "Tasks", icon: ClipboardDocumentListIcon },
  { label: "Timetable", icon: CalendarDaysIcon },
] as const;

const storageKey = "campusflow-completed-v1";
const customKey = "campusflow-custom-tasks";
const nameKey = "campusflow-profile-name";
const eventName = "campusflow-completion";

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(eventName, notify);
  };
}

function completedSnapshot() {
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

function readLocal(key: string, empty: string) {
  try {
    return window.localStorage.getItem(key) ?? empty;
  } catch {
    return empty;
  }
}

function parseTasks(value: string): Task[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((task): task is Task =>
      task && typeof task.id === "string" && typeof task.title === "string"
      && typeof task.course === "string" && typeof task.notes === "string"
      && (task.due === "Today" || task.due === "Tomorrow")
    );
  } catch {
    return [];
  }
}

function PlannerDialog({ title, children, onClose }: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="planner-dialog-title" className="planner-dialog" onClose={onClose}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="planner-dialog-title" className="font-display text-4xl">{title}</h2>
        <button type="button" className="planner-nav" onClick={onClose}>Close</button>
      </div>
      {children}
    </dialog>
  );
}

export function Planner() {
  const [view, setView] = useState<(typeof sections)[number]["label"]>("Today");
  const [selected, setSelected] = useState<string>(tasks[0].id);
  const [filter, setFilter] = useState<"All" | "Open" | "Done">("All");
  const [dialog, setDialog] = useState<"task" | "profile" | "details" | "guide" | null>(null);
  const [feedback, setFeedback] = useState("");
  const [storageError, setStorageError] = useState("");
  const [fallback, setFallback] = useState<string | null>(null);
  const savedCompletion = useSyncExternalStore(subscribe, completedSnapshot, () => "[]");
  const completed = parseCompleted(fallback ?? savedCompletion);
  const custom = parseTasks(useSyncExternalStore(subscribe, () => readLocal(customKey, "[]"), () => "[]"));
  const name = useSyncExternalStore(subscribe, () => readLocal(nameKey, ""), () => "");
  const allTasks = [...custom, ...tasks];
  const scheduled = view === "Today" ? allTasks.filter(task => task.due === "Today") : allTasks;
  const visibleTasks = scheduled.filter(task => filter === "All" || completed.includes(task.id) === (filter === "Done"));
  const currentTask = visibleTasks.find(task => task.id === selected) ?? visibleTasks[0];
  const nextClass = courses[0];
  const doneCount = scheduled.filter(task => completed.includes(task.id)).length;

  function saveLocally(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
      window.dispatchEvent(new Event(eventName));
      return true;
    } catch {
      setStorageError("This browser blocked storage. Your change could not be saved.");
      return false;
    }
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    if (!title) {
      setStorageError("Enter a task title.");
      return;
    }
    const task: Task = {
      id: crypto.randomUUID(),
      title,
      course: String(form.get("course") || "Personal"),
      due: form.get("due") === "Tomorrow" ? "Tomorrow" : "Today",
      notes: String(form.get("notes") ?? "").trim(),
    };
    if (!saveLocally(customKey, JSON.stringify([task, ...parseTasks(readLocal(customKey, "[]"))]))) return;
    setSelected(task.id);
    setView(task.due === "Today" ? "Today" : "Tasks");
    setFilter("All");
    setDialog("details");
    setFeedback("Task added.");
  }

  function openEditor(editor: "task" | "profile" | "details" | "guide") {
    setStorageError("");
    setDialog(editor);
  }

  function toggleTask(id: string) {
    const latest = parseCompleted(fallback ?? completedSnapshot());
    const next = JSON.stringify(latest.includes(id) ? latest.filter(item => item !== id) : [...latest, id]);
    try {
      window.localStorage.setItem(storageKey, next);
      setFallback(null);
    } catch {
      setFallback(next);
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
                setFilter("All");
              }}>
                <Icon className="size-5" aria-hidden="true" /> {label}
              </button>
            ))}
          </nav>
          <button type="button" className="planner-nav" onClick={() => openEditor("profile")}>{name ? "My profile" : "Sign in"}</button>
        </div>
      </header>
      <main id="main-content" className="planner-shell space-y-6 py-6 sm:py-10">
        {view === "Today" ? (
          <section className="planner-cover" aria-labelledby="today-title">
            <div className="planner-cover-copy">
              <p className="planner-cover-label"><SunIcon className="size-5" aria-hidden="true" /> {name ? `Hello, ${name}` : "Today’s planner"}</p>
              <h1 id="today-title" className="font-display">Make room for<br /> <em>what’s next.</em></h1>
              <p className="planner-cover-intro">See what’s due, plan around your next class, and give each task your attention.</p>
              <div className="flex flex-wrap gap-2">
                <a className="planner-primary" href="#tasks-title">Today’s tasks <ArrowUpRightIcon className="size-4" aria-hidden="true" /></a>
                <button className="planner-nav" type="button" onClick={() => openEditor("task")}>+ Add task</button>
              </div>
            </div>
            <div className="planner-cover-visual">
              <div className="planner-paper">
                <p className="planner-paper-label"><CalendarDaysIcon className="size-5" aria-hidden="true" /> Next class</p>
                <h2 className="font-display text-4xl leading-none">{nextClass.name}</h2>
                <p className="text-sm">{nextClass.time} · {nextClass.room}</p>
                <button className="planner-nav" type="button" onClick={() => setView("Timetable")}>View timetable <ArrowUpRightIcon className="size-4" aria-hidden="true" /></button>
                <div className="planner-paper-progress">
                  <p className="text-sm font-semibold" aria-live="polite">{doneCount} of {scheduled.length} tasks complete</p>
                  <progress aria-label="Task completion" value={doneCount} max={scheduled.length} />
                </div>
              </div>
            </div>
          </section>
        ) : (
          <header className="planner-view-heading">
            <h1 className="font-display text-6xl">{view}</h1>
          </header>
        )}

        <p role="status" className={feedback ? "text-sm text-muted-foreground" : "sr-only"}>{feedback}</p>
        {dialog === "task" && <PlannerDialog key="task" title="New task" onClose={() => setDialog(null)}>
          <form className="planner-form mt-4" onSubmit={addTask}>
            <label>Task name <input name="title" maxLength={100} required /></label>
            <label>Due <select name="due"><option>Today</option><option>Tomorrow</option></select></label>
            <label>Course <select name="course"><option>Personal</option>{courses.map(course => <option key={course.code}>{course.code}</option>)}</select></label>
            <label className="sm:col-span-2">Notes <textarea name="notes" maxLength={400} rows={2} /></label>
            {storageError && <p role="alert">{storageError}</p>}
            <button className="planner-primary sm:col-span-2" type="submit">Save task</button>
          </form>
        </PlannerDialog>}
        {dialog === "profile" && <PlannerDialog key="profile" title={name ? "Your profile" : "Sign in on this device"} onClose={() => setDialog(null)}>
          <p className="mt-2 text-sm text-muted-foreground">Your name and tasks stay in this browser. No password or online account is needed.</p>
          <form className="planner-form mt-4" onSubmit={event => {
            event.preventDefault();
            const next = String(new FormData(event.currentTarget).get("name") ?? "").trim();
            if (!next) { setStorageError("Enter a display name."); return; }
            if (saveLocally(nameKey, next)) setDialog(null);
          }}>
            <label>Display name <input name="name" defaultValue={name} maxLength={35} required /></label>
            {storageError && <p role="alert">{storageError}</p>}
            <button className="planner-primary self-end" type="submit">{name ? "Save name" : "Continue"}</button>
            {name && <button className="planner-nav" type="button" onClick={() => { if (saveLocally(nameKey, "")) setDialog(null); }}>Sign out</button>}
          </form>
        </PlannerDialog>}
        {dialog === "details" && currentTask && (
          <PlannerDialog key="details" title="Task details" onClose={() => setDialog(null)}>
            <TaskDetails task={currentTask} complete={completed.includes(currentTask.id)} onToggle={() => { toggleTask(currentTask.id); if (filter !== "All") setDialog(null); }} />
          </PlannerDialog>
        )}
        {dialog === "guide" && (
          <PlannerDialog key="guide" title="How CampusFlow works" onClose={() => setDialog(null)}>
            <ol className="list-decimal space-y-3 pl-6 text-muted-foreground">
              <li>Add your coursework under Today or Tasks.</li>
              <li>Open any task for notes and mark it complete.</li>
              <li>Check Timetable for class times and locations.</li>
            </ol>
          </PlannerDialog>
        )}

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
          <div className="planner-focused">
            <section className="planner-card planner-work" aria-labelledby="tasks-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="tasks-title" className="font-display text-4xl">{view === "Today" ? "Due today" : "All tasks"}</h2>
                <button type="button" className="planner-primary px-3" onClick={() => openEditor("task")}>+ Add task</button>
              </div>
              <div className="planner-filter mt-4 flex flex-wrap gap-2" aria-label="Task status">
                {(["All", "Open", "Done"] as const).map(item =>
                  <button key={item} type="button" className="planner-nav" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>
                )}
              </div>
              {visibleTasks.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No tasks match this filter.</p>}
              <ul className="mt-4 space-y-2">
                {visibleTasks.map(task => (
                  <li key={task.id}>
                    <button type="button" aria-haspopup="dialog" className="planner-task" onClick={() => { setSelected(task.id); openEditor("details"); }}>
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

          </div>
        )}
        <p className="text-sm text-muted-foreground">Sample coursework and classes</p>
      </main>
      <footer className="planner-footer">
        <div className="planner-shell flex flex-wrap items-center justify-between gap-4 py-6">
          <strong>CampusFlow</strong>
          <nav aria-label="Footer" className="flex flex-wrap gap-3">
            <button type="button" onClick={() => openEditor("guide")}>How it works</button>
            <a href="#main-content" onClick={() => { setView("Timetable"); setFilter("All"); }}>Timetable</a>
            <a href="#main-content" onClick={() => openEditor("profile")}>{name ? "My profile" : "Sign in"}</a>
          </nav>

        </div>
      </footer>
    </>
  );
}
