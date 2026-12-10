# Agent guide

Conventions for this codebase. Follow them when adding or changing code.

## Function style

- **Non-component functions in util files are arrow function expressions.**
  This covers `src/utils/` and `src/test/testUtils.ts`.

  ```ts
  export const toDayNumber = (iso: string): number | null => {
    // ...
  };
  ```

  ESLint enforces this with `func-style: ["error", "expression"]` on those files.

- **React function components are function declarations.**

  ```tsx
  export function Summary({ plan }: SummaryProps) {
    // ...
  }
  ```

  Don't write components as `const Summary = () => ...`. Helpers inside a
  component, such as event handlers, can be arrow functions.

## Other conventions

- Import from `src` with the `@/` alias, e.g. `import { formatDate } from "@/utils/format.ts"`.
- Imports are sorted by `eslint-plugin-simple-import-sort`. `npm run lint:fix` sorts them.
- Build conditional class names with `clsx`. Write full Tailwind class names,
  never `text-${color}`, so Tailwind can find them.

## Before you finish

Run these and make sure they pass:

```bash
npm run lint
npx prettier --check src
npx tsc --noEmit
npm test
npm run build
```
