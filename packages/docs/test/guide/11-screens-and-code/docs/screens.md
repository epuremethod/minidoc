# Screens

![The home of a course](images/course-home.webp "The home of the course edo: its goals, its concepts and what to do next")

The home shows the goals of the course, its concepts around the next
goal, and the exercises to do.[^edo] Each concept opens its exercises.
The number of exercises for a goal: `! ask a teacher`.

An exercise, as the app keeps it:

```typescript
type Exercise = { id: string; section: string; statement: string };
```

```rescript
type exercise = {id: string, section: string, statement: string}
```

The tests of the app:

```sh
pnpm test
```

[^edo]: edo is a course on differential equations, learned with a first version of léa.
