# @sudobility/raidr_ui

The raidr catalog console's UI components for web and React Native, built on
[`@sudobility/ui`](https://github.com/Sudobility/ui).

## Exports

- **Host**: `RaidrUiProvider`, `useTexts`, `useIcon`, `Icon`,
  `useNavigation`, `useNotify`, `NotifyFn`; texts `RaidrTexts`,
  `DEFAULT_RAIDR_TEXTS`, `fill`, `plural`, `mergeTexts`; icons
  `RaidrIconName` (`copy`, `copied`), `DEFAULT_RAIDR_ICONS`, `glyph`.
- **common**: `Loading`, `EmptyState`, `ErrorState`, `SearchBar` (debounced),
  `Pagination`, `SignInPrompt` (`onSignIn`), `Section`, `CopyBlock`
  (the contract's `CodeBlock` with the host's icons; with a `title`, a
  header and a copy button), `Markdown`
  (`react-markdown` + GFM).
- **api**: `AuthBadge`, `MethodBadge`, `SchemaTree`, `ParamField`,
  `ResponseView`, `CredentialPanel`, `TokenGuide`, `FlowMap`
  (`apiPath(host)`, `endpointPath(ref)`, `onToggleGroup`; drawn on the
  contract's `GraphSurface`, so no graph package is needed: drag to pan,
  wheel, pinch or double click to zoom, zoom and fit buttons, and a minimap
  for drawings wider than 1100px, hidden below `sm`).
- There are no per-platform files: every component is written once.
- **manifest**: `ToolsTable`, `ConnectDocs` (`apiKeysPath`).
- Helpers and types: `siteNameOf`, every `*Props`.

## Wiring

Mount the provider once near the root, then render components with props.
Peers besides the template's: `@sudobility/raidr_lib`,
`@sudobility/raidr_types`, `react-markdown`, `remark-gfm`; on the web also
`react-dom`; on React Native `react-native`, NativeWind and
`react-native-svg` (the flow map's lines, through `@sudobility/components-rn`).

### Web

```tsx
import { RaidrUiProvider } from '@sudobility/raidr_ui';

<RaidrUiProvider
  texts={texts}          // built from the app's i18n
  icons={icons}          // optional: the app's heroicons
  href={path => `/${lang}${path}`}
  navigate={navigate}    // React Router
  notify={(...a) => getInfoService().show(...a)}
>
  <App />
</RaidrUiProvider>
```

Tailwind `content`: `./node_modules/@sudobility/raidr_ui/dist/**/*.js` (and
`@sudobility/components`' `dist`, for the flow map's surface). The
host's CSS styles `.skill-markdown` (the rendered markdown).

### React Native

The same provider, with `navigate` wired to React Navigation. Metro reads
`src` through the `react-native` export condition; Tailwind `content`:
`./node_modules/@sudobility/raidr_ui/src/**/*.{ts,tsx}`.

## Development

    bun install
    bun run verify
    ~/projects/ui/scripts/dev-sync.sh . ../<app>   # try it in an app before a release
