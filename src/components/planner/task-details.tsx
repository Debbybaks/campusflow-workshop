import { CheckIcon } from "@heroicons/react/24/outline";
import type { Task } from "@/lib/planner";

export function TaskDetails({ task, complete, onToggle }: {
  task: Task;
  complete: boolean;
  onToggle: () => void;
}) {
  return (
    <section id="task-details" className="planner-card space-y-4" aria-labelledby="details-title">
      <p className="text-sm font-semibold text-muted-foreground">Task details</p>
      <h2 id="details-title" className="font-display text-3xl leading-tight">{task.title}</h2>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div><dt className="text-muted-foreground">Course</dt><dd className="font-semibold">{task.course}</dd></div>
        <div><dt className="text-muted-foreground">Due</dt><dd className="font-semibold">{task.due}</dd></div>
      </dl>
      <p className="text-sm leading-relaxed text-muted-foreground">{task.notes}</p>
      <button type="button" className="planner-primary w-full" onClick={onToggle}>
        <CheckIcon className="size-5" aria-hidden="true" />
        {complete ? "Reopen task" : "Mark complete"}
      </button>
    </section>
  );
}
