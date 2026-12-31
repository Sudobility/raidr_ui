# raidr_ui

> **Git policy — never auto-commit or auto-push.** Run `git commit`, `git push`,
> or publish only when the user explicitly asks in that turn.

The raidr catalog console's presentational UI (`raidr_app`, `raidr_utcp_app`
on the web today; no React Native app yet), from one source: page states,
search and paging, code blocks, markdown, the API playground's parameter
fields, credential panel, token guide, response view and schema tree, the
flow map, the manifest tools table and the UTCP connection setup. The apps
keep routing, data fetching, auth and platform glue, and render these
components with props. Types come from `@sudobility/raidr_types`, pure
helpers from `@sudobility/raidr_lib`. Conventions shared by every product
`_ui` library: `~/projects/ui/docs/product-ui-conventions.md`
(`node ~/projects/ui/scripts/check-product-ui.mjs .` checks them).

- **Import UI only from `@sudobility/ui` subpaths.** No `react-dom`,
  `react-native`, platform packages, DOM elements, `window`/`navigator`,
  routers, i18n, auth, Firebase or DI; lint enforces it. The contract types
  (`~/projects/ui/src/<subpath>/contract.ts`) are what both platforms accept,
  so a typecheck here is the check for both. Need something the contract
  lacks? Add it to `@sudobility/components` and `@sudobility/components-rn`
  and regenerate the contract in `ui`; platform files only as a pair under
  `src/platform/`.
- **Host services come through `RaidrUiProvider`** (`src/host.tsx`):
  `texts` (English defaults in `src/texts.ts`, the app maps its i18n onto
  them), `icons` (names in `src/icons.tsx`, defaults from the contract),
  `href`/`navigate`, and `notify` (shaped like `getInfoService().show`).
  Domain actions are ordinary props (`onSignIn`, `onToggleGroup`,
  `onOpenLogin`); a press that only goes to an app page takes a path
  (`apiKeysPath`, `apiPath(host)`, `endpointPath(ref)`) and uses
  `useNavigation()`.
- Components read `useTexts()`, `useIcon()`/`<Icon>`, `useNavigation()` and
  `useNotify()`; never hard-code a user-facing string.
- Device differences branch on `UI_PLATFORM` or a capability from
  `@sudobility/ui/components` in the same file. A piece that cannot be
  written once is a platform pair under `src/platform/` (`Name.types.ts`,
  `Name.tsx` for web, `Name.native.tsx` for React Native): one interface,
  two internal implementations, only the component exported.
- Merging web and React Native never removes behaviour. A component, page
  or feature that exists on one platform only lives in `src/native/` or
  `src/web/` and is exported from the `./native` or `./web` subpath; the
  app's routing decides whether it is shown.
- Colours are the theme's semantic classes (`text-foreground`,
  `text-muted-foreground`, `bg-muted`, `bg-card`, `border-border`,
  `text-primary`, `text-destructive`) or component `variant`/`color` props,
  never a literal palette class.
- Source lives in `src/<area>/` folders (`common`, `api`, `manifest`),
  re-exported from `src/index.ts`.
  Tests live in `tests/<area>.test.tsx` and render through
  `tests/render.tsx`'s `renderWithHost`.
- Build is plain `tsc`; styling is Tailwind class names the host compiles
  (web apps scan `dist`, React Native apps scan `src` through the
  `react-native` export condition).
- Before a release, test against sibling working trees with
  `~/projects/ui/scripts/dev-sync.sh . ../<app>`. Never copy a dev-sync
  script into this repo.

    bun run test:unit   # vitest (never `bun test`)
    bun run verify

## Platform code

None: there is no `src/platform`, `src/native` or `src/web`; every component
is written once. Where a platform differs, the same file branches on
`UI_PLATFORM`:

- `FlowSurface` (`src/api/FlowSurface.tsx`, internal) draws the flow map on
  the contract's `GraphSurface` (nodes placed by raidr_lib's layout, lines
  between them, pan, zoom, fit and zoom buttons, a dot grid on the web).
  Zoom: the wheel or a trackpad pinch and a double click on the web
  (`doubleClickZoom`: in at the pointer, with Shift out), two fingers on a
  touch screen on both platforms (part of `zoomable`, left at its default:
  never pass `zoomable={false}`). A drawing wider than `MINIMAP_WIDTH`
  (1100) has a minimap (`minimap`, named by `texts.flow.minimap`), hidden
  below the `sm` breakpoint (`max-sm:hidden`); on the web a drag in it pans
  and the wheel over it zooms, on React Native it is only drawn.
  `FlowMap` owns the legend, the focus and what a press opens; `flow.ts` the
  tile colours, a group tile's rows and a line's look. Branches: lines have
  rounded corners on every platform (`smoothstep`); the focused tile has a ring on the web and a primary border on
  React Native; a group row is named by its text on the web and by
  "label, detail" on React Native. A group row and "+N more" stop the press
  reaching the tile and carry `data-nopan` (a drag starting on one does not
  pan, and a double click on one does not zoom). The React Native side has
  never run on a device.
- `ToolsTable` is a CSS table with ARIA table roles on the web and set-width
  columns on React Native (no CSS tables there).
- `CredentialPanel`'s alert bodies are bare text on the web and an
  `AlertDescription` on React Native (no bare text there).
- `Markdown` defaults `native` to "not the web".

To know:

- `CopyBlock` is the contract's `CodeBlock` with this library's choices:
  the host's `copy` / `copied` icons (`copyIcon`, `copiedIcon`), the copy
  label from the texts, a header only with a `title` (`showHeader`), an
  empty string drawn as an empty block (`emptyText=''`) and `my-2`. On the
  web the code is a `pre > code` (white space kept by the element, the
  page's monospace font) and `language` becomes a `language-<name>` class.
  With a title and an empty string the copy button does nothing.

### Contract gaps

- Against the React Flow map the web once had: zooming by double click,
  the buttons or the minimap's wheel is not animated; the minimap's wheel
  zooms about the middle of the view. On React Native there is no double-press zoom and the minimap
  takes no touch.
- `Markdown` runs `react-markdown` + `remark-gfm` on both platforms. On the
  web the result is HTML styled by the host's `.skill-markdown` CSS; off the
  web (`native`) each element maps to a contract component
  (`NATIVE_COMPONENTS`) after the `nativeText` rehype plugin has put all
  text inside text elements. Lists, list items and tables carry their
  roles; an inline link is a `Text href`; images show their alt text. (The
  contract now has its own `Markdown`, with its own parser and `prose`
  classes; moving to it would drop the two peers but change the web look,
  which the hosts' `.skill-markdown` CSS owns today.)
- Every string inside a `Box` must be in a `Text` (React Native), and a row
  is `flex flex-row` (React Native's `flex` is a column). React Native's
  `List` numbers its direct children: pass `ListItem`s as an array, never in
  a fragment. No `new URL()` (React Native's has no `hostname`): `siteNameOf`.
- Tile colours are theme tokens: this API `card`, another domain `warning`,
  log-in `success`, group `info`; a lit line is `info`.
- `node_modules` here was filled by hand from sibling repos (no `bun
  install` allowed while packages are dev-synced), so `bun.lock` is stale:
  run `bun install` once the packages are published.
