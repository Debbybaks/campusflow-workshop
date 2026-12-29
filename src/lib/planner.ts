export const courses = [
  { code: "MAT 301", name: "Numerical Analysis", time: "10:00 AM", room: "Mathematics Lab" },
  { code: "CSC 305", name: "Software Engineering", time: "1:00 PM", room: "Computer Science Lab" },
  { code: "MAT 307", name: "Operations Research", time: "3:00 PM", room: "Room 204" },
] as const;

export const tasks = [
  { id: "jacobi", title: "Work through the Jacobi exercises", course: "MAT 301", due: "Today", notes: "Solve the practice system using three iterations. Record the error after each iteration." },
  { id: "api", title: "Outline the API project", course: "CSC 305", due: "Today", notes: "List the endpoints, request shapes and expected responses before implementing the first route." },
  { id: "model", title: "Review the optimisation notes", course: "MAT 307", due: "Tomorrow", notes: "Practise writing the objective function and constraints for a transportation problem." },
] as const;

export type Task = {
  id: string;
  title: string;
  course: string;
  due: "Today" | "Tomorrow";
  notes: string;
};
