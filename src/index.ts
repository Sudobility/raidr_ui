/**
 * @sudobility/raidr_ui: the raidr catalog console's presentational UI, for
 * web and React Native from one source. Components are typed on
 * `@sudobility/raidr_types` and use `@sudobility/raidr_lib`'s pure helpers.
 * They build no URL and import no router: a host passes paths
 * (`apiKeysPath`, `endpointPath(ref)`) and wires navigation, texts and icons
 * once through `RaidrUiProvider`.
 */
export * from './host';
export * from './texts';
export * from './icons';
export { siteNameOf } from './format';

// common: page states, search and paging, code and markdown, layout
export { CopyBlock, type CopyBlockProps } from './common/CopyBlock';
export { Markdown, type MarkdownProps } from './common/Markdown';
export {
  Loading,
  EmptyState,
  ErrorState,
  type LoadingProps,
  type EmptyStateProps,
  type ErrorStateProps,
} from './common/PageState';
export {
  SearchBar,
  Pagination,
  type SearchBarProps,
  type PaginationProps,
} from './common/SearchPagination';
export { SignInPrompt, type SignInPromptProps } from './common/SignInPrompt';
export { Section, type SectionProps } from './common/Section';

// api: browse, schema, playground, flow map
export { AuthBadge, type AuthBadgeProps } from './api/AuthBadge';
export { MethodBadge, type MethodBadgeProps } from './api/MethodBadge';
export { SchemaTree, type SchemaTreeProps } from './api/SchemaTree';
export { ResponseView, type ResponseViewProps } from './api/ResponseView';
export { ParamField, type ParamFieldProps } from './api/ParamField';
export { TokenGuide, type TokenGuideProps } from './api/TokenGuide';
export {
  CredentialPanel,
  type CredentialPanelProps,
} from './api/CredentialPanel';
export { FlowMap, type FlowMapProps } from './api/FlowMap';

// manifest: tools table and connection setup
export { ToolsTable, type ToolsTableProps } from './manifest/ToolsTable';
export { ConnectDocs, type ConnectDocsProps } from './manifest/ConnectDocs';
