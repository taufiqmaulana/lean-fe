# Frontend Code Guidelines

Stack: React 19, TypeScript 7 (strict), Vite 8, Tailwind CSS v4, shadcn/ui on Base UI (Nova preset), TanStack Router / Query / Form / Table / Virtual, axios, zod, Biome. Package manager: pnpm.

The goal is code that is **lean, readable, and direct**. Write the simplest thing that works. Add an abstraction (component, hook, helper, file) only when there is real duplication or a real need, not because one might appear later.

`README.md` has the full how-to (adding pages, forms, tables, shadcn components, backend wiring). This file is the rule set.

## Commands

| Command      | Use                                                            |
| ------------ | -------------------------------------------------------------- |
| `pnpm dev`   | Dev server                                                     |
| `pnpm check` | Lint, format, sort imports and Tailwind classes (writes fixes) |
| `pnpm build` | Production build, then `tsc --noEmit`                          |

Run `pnpm check` and `pnpm build` after every change. Both must pass. There is no ESLint or Prettier: don't add them.

## 1. Structure: three folders, nothing else

```
src/
├── routes/   // one file per URL (TanStack file-based routing)
├── ui/       // every React component, flat, no subfolders
└── lib/      // everything that is not a component: setup, stores, API, config, hooks
```

- **`src/routes`**: route files only, named after their URL. Signed-in pages go under `_app/`; public pages sit directly in `routes/`.
- A component used by one route **stays in that route file** until a second place needs it. Then move it to `src/ui`.
- **`src/ui`** is flat. shadcn primitives (`button.tsx`) and app components (`app-sidebar.tsx`, `data-table.tsx`) sit side by side. Name app components by role: `app-*`, `nav-*`, `data-table*`.
- **`src/lib`** holds non-visual code. Shared hooks go in `src/lib/hooks/`.
- **Nothing new at the project root**, it is reserved for tool configs. Deployment files live in `deploy/`.
- Never edit `src/lib/routeTree.gen.ts`; the router plugin generates it.

## 2. TypeScript

- `strict`, `noUnusedLocals`, `noUnusedParameters` are on. Don't weaken `tsconfig.json`.
- **No `any`.** Use `unknown` and narrow. If `any` is truly unavoidable, add `// biome-ignore` with the reason.
- Use `import type` / `type` specifiers for type-only imports (`verbatimModuleSyntax`).
- Import with the `@/` alias (`@/ui/button`, `@/lib/auth`), never `../../`.
- **Named exports only.** The single exception is `export const Route` in route files.
- Prefer `type` over `interface`. Derive types instead of repeating them: `z.infer<typeof schema>`, `ComponentProps<typeof Button>`, `(typeof options)[number]`.
- No enums; use string literal unions (`'active' | 'inactive'`).
- Avoid non-null `!` and `as` casts. When one is needed, the surrounding code should make it obviously safe.

## 3. Naming

| Thing                 | Convention                                           | Example                              |
| --------------------- | ---------------------------------------------------- | ------------------------------------ |
| Files and folders     | kebab-case                                           | `app-sidebar.tsx`, `table-events.ts` |
| Components            | PascalCase                                           | `AppSidebar`, `DataTable`            |
| Hooks                 | `use` + camelCase                                    | `useAuth`, `useTheme`                |
| Types                 | PascalCase, no `I` prefix, no `Props` interface soup | `MenuItem`, `PageProps`              |
| Constants, singletons | camelCase                                            | `queryClient`, `auth`, `menu`        |
| Booleans              | `is`/`has`/`can` or an adjective                     | `isOpen`, `fluid`, `disabled`        |
| Event props           | `on` + Event                                         | `onSelect`, `onOpenChange`           |

## 4. Components

- Function components declared with `function`, props typed inline or as a local `type XxxProps`.
- Destructure props in the signature, with defaults there (`fluid = false`).
- Keep components short and flat. Extract a subcomponent when JSX passes ~100 lines or nests deeply, not before.
- Accept `className` and merge it with `cn()` on reusable components. Pass through `...props` only when the component wraps a single element.
- Prefer composition (`children`, slot props like `toolbar`) over boolean flags that switch layouts.
- No `useMemo` / `useCallback` by default. Use them only for a measured cost or a stable identity a dependency really needs (table columns, effect deps).
- **Avoid `useEffect`** for deriving state or reacting to events. Compute during render, or do it in the event handler. Effects are for syncing with things outside React.
- Keys come from data ids, never array indexes (except static lists that never reorder).

## 5. Styling (Tailwind v4 + shadcn)

Theme tokens live in `src/lib/styles.css`. There is no `tailwind.config`.

- **Semantic tokens only**: `bg-background`, `text-muted-foreground`, `border-border`, `bg-primary`. No raw palette colors (`bg-gray-900`), no hex values, no `dark:` color overrides. Tokens follow the theme.
- **`className` is for layout** (spacing, size, position). Change a component's look with its variants (`variant="outline"`, `size="sm"`), not by overriding colors or typography.
- **Spacing with `flex`/`grid` + `gap-*`**, never `space-x-*` / `space-y-*` or margins between siblings.
- `size-*` when width equals height; `truncate` for single-line overflow; `min-w-0` on flex children that truncate.
- Conditional classes with `cn()` (import from `cn`), never template strings.
- Icons: `lucide-react`, imported with the `Icon` suffix (`PlusIcon`). Inside buttons, mark them `data-icon="inline-start"` / `"inline-end"` and don't size them.
- No inline `style`, CSS modules, or new CSS files. Add to `styles.css` only for new theme tokens.
- Mobile works: check layouts at narrow widths (`useIsMobile` from `@/lib/hooks/use-mobile` when JSX must differ).

## 6. Use what exists before writing markup

| Need                      | Use                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------- |
| Page layout and title     | `Page` (`fluid` for wide tables)                                                        |
| Dialog                    | `Modal` / `ModalClose`                                                                  |
| Form fields               | `FieldText`, `FieldDate`, `FieldPick`, `FieldCheck`, `SubmitButton` inside `FieldGroup` |
| Server-driven list        | `DataTable` + `createColumns`                                                           |
| Empty / message / loading | `Empty`, `Alert`, `Skeleton`, `Spinner`                                                 |
| Labels, dividers, tips    | `Badge`, `Separator`, `Tooltip`                                                         |

- New shadcn component: `pnpm dlx shadcn@latest add <name>`, then `pnpm check`.
- **Don't edit generated shadcn files** to silence lint. Turn the rule off for that file in `biome.json` `overrides`.
- Base UI composition uses the `render` prop (`render={<Link to="/users" />}`), **not `asChild`**.
- Check `.claude/skills/shadcn` before writing shadcn-heavy UI.

## 7. Routing

- Create a page: `src/routes/_app/<path>.tsx` with `createFileRoute`, then add a permission with its path on the Permissions page and grant it to a role. The sidebar menu comes from the server (`/auth/me`).
- `_app.tsx` is the auth guard. Don't re-check auth inside pages.
- Use route context (`queryClient`, `auth`) in `beforeLoad` / `loader`.
- Navigate with `<Link>` / `useNavigate`, typed paths only. No hardcoded `href` for internal routes, no `window.location`.
- URL state (filters, tabs, page) that should survive a refresh or be shareable goes in typed search params (`validateSearch`, see `login.tsx`), not `useState`.
- Redirect targets from user input go through `safeRedirect()`.

## 8. Data and state

- **All HTTP goes through `api`** from `@/lib/api`. Don't create other axios instances or call `fetch` directly. It already sends the session cookie, handles 401/session expiry, and turns error bodies into `Error`s, so don't repeat that logic.
- **TanStack Query owns server data.** Reads with `useQuery` (or `DataTable`'s `fetchPage`), writes with `useMutation` + `queryClient.invalidateQueries`.
- **Everything that changes a request goes in the query key** (ids, filters, sorting, page size). Keys start with the resource name: `['users', id]`.
- Never copy query data into `useState`. Derive from it.
- Pass `signal` to `api` calls in query functions so cancelled queries abort.
- Define a shared `queryOptions(...)` only when the same query is used in more than one place (e.g. loader + component).
- `useState` for UI-only state. App-wide client state uses a module-level store like `auth`. No Redux, Zustand, or Context-as-store.
- Type API responses at the call site: `api.get<User[]>('/users')`. Validate with zod only at trust boundaries where the shape is uncertain.
- Read env only through `import.meta.env.VITE_*` in `src/lib` (`api.ts`, `app.ts`), never in components.

## 9. Forms

- TanStack Form `useForm` + a zod schema on `validators: { onChange, onSubmit }`.
- One `Field*` component per field from `@/ui/form`; don't hand-wire `Input` + `Label` + errors.
- Submit through `form.handleSubmit()` and `SubmitButton`, which handles pending/disabled state.
- Server errors: show with `Alert` (from the mutation's `error.message`).
- Custom fields follow the pattern: `data-invalid` on `Field`, `aria-invalid` on the control.
- `src/routes/_app/users.tsx` is the reference for a dialog form (text, select and multiselect fields).

## 10. Tables

- `DataTable` with `createColumns<T>()`; columns at **module scope** so they stay stable.
- Filtering and sorting run on the server: `fetchPage` returns `{ rows, nextCursor, total }`.
- Always pass `getRowId`.
- `src/routes/_app/users.tsx` is the reference.

## 11. Accessibility

- Every interactive element is a real `<button>` or `<a>`/`<Link>`, never a clickable `<div>`.
- Icon-only buttons get `aria-label` (or a visually hidden label) and usually a `Tooltip`.
- Every input has a label (the `Field*` components do this).
- Don't turn off Biome `a11y` rules outside the existing shadcn overrides.

## 12. Readable code

- Early returns over nested conditionals; at most ~2 levels of nesting. Avoid nested ternaries in JSX beyond one level; use a small lookup object or early return instead.
- Names that explain themselves, so most comments are unnecessary. Comments say **why** (constraints, workarounds), never what.
- No dead code, commented-out code, `console.log`, or speculative TODO hooks.
- No barrel `index.ts` files. Import from the module that defines the thing.
- Small pure helpers live next to their only caller; move to `src/lib` when a second caller appears.
- Use `date-fns` for dates and `Intl` / `toLocaleString` for display formatting. No other utility libraries (lodash, etc.) for what the platform already does.

## 13. Dependencies

- Prefer what's installed: TanStack, Base UI via shadcn, lucide, date-fns, zod.
- Every new dependency needs a clear reason and must work with React 19 and ESM.
- Not allowed: other UI kits (MUI, Ant, Chakra), CSS-in-JS, a second state manager, a second HTTP client, moment.js, lodash.
- Devtools packages stay in `devDependencies`; `removeDevtoolsOnBuild` strips them from production.

## Before you commit

- [ ] Can a component, hook, file, or prop be removed without losing clarity? Then remove it.
- [ ] Is every color a semantic token, and every spacing a `gap-*`?
- [ ] Did I reuse `Page`, `Modal`, `Field*`, `DataTable`, `Empty`… instead of custom markup?
- [ ] Is server data only in TanStack Query, with every input in the query key?
- [ ] Does every new file sit in `routes/`, `ui/`, or `lib/`?
- [ ] `pnpm check` and `pnpm build` pass with no warnings.
