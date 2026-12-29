# CampusFlow

CampusFlow is my student planner for the Hatchdev vibe-coding assignment. I built it to answer three questions when I open it: What’s due today? What class is next? What have I already finished?

[Open CampusFlow](https://campusflow-debbybaks.vercel.app/)

## What I built

- **Today** puts the next class and task progress up front. Today’s task list is one tap away.
- **Tasks** lets me add coursework, assign it to a course, attach notes, and filter by open or completed work. Task details open on demand.
- **Timetable** gives the sample classes their own screen so class times and rooms are easy to find.

The app starts with sample coursework and a sample timetable. Custom tasks, completion status, and the optional display name stay in the current browser. CampusFlow uses Next.js, React, TypeScript, Tailwind CSS, and Heroicons.

## Run locally

Use Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run check` for lint and type checks and `npm run build` to verify the production build.

## Workshop reference

I used [Wisdom Ofogba’s CampusFlow workshop starter](https://github.com/WisdomOfogba/campusflow-workshop) for the project structure, tooling, and build prompts. The forest-green design, screen layout, and task interactions are my implementation. The fork retains the original history and [asset credits](docs/ASSET_MANIFEST.md).

**Deborah Oluwatosin Bakare** · [Debbybaks](https://github.com/Debbybaks)
