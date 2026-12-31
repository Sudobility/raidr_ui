/**
 * Every string the components show, in English. A host app overrides any of
 * them through `RaidrUiProvider texts` (usually built from its i18n);
 * the components never import an i18n library.
 *
 * Texts are grouped by component. A text that takes values
 * uses `{name}` placeholders and is filled with `fill()`.
 */
export interface RaidrTexts {
  /** `ErrorState`. */
  pageState: {
    errorTitle: string;
    errorDescription: string;
  };
  /** `Pagination`: `{count}`, `{page}`, `{pageCount}`. */
  pagination: {
    summaryOne: string;
    summaryOther: string;
    previous: string;
    next: string;
  };
  /** `SignInPrompt` defaults (the API manifest wording). */
  signInPrompt: {
    title: string;
    description: string;
    action: string;
    lang: string;
  };
  /** `CopyBlock`. */
  copy: {
    copyCode: string;
  };
  /** `ToolsTable`. */
  manifest: {
    noTools: string;
    tool: string;
    request: string;
    inputs: string;
    description: string;
    mutates: string;
  };
  /** `ConnectDocs`: `credentialVar` takes `{var}`. */
  connect: {
    intro: string;
    manual: string;
    apiKeyLabel: string;
    apiKeyPlaceholder: string;
    createKey: string;
    tokenLabel: string;
    tokenPlaceholder: string;
    noAuth: string;
    fetch: string;
    clientConfig: string;
    credentialVar: string;
  };
  /** `AuthBadge`. */
  auth: {
    user: string;
    apiKey: string;
    none: string;
  };
  /** `CredentialPanel`: `{site}`, `{name}`, `{where}`. */
  cred: {
    none: string;
    signIn: string;
    signInHintExt: string;
    signInHint: string;
    waitingExt: string;
    waiting: string;
    capturedTitle: string;
    capturedUnverified: string;
    capturedBody: string;
    notSignedTitle: string;
    notSignedBody: string;
    closedTitle: string;
    closedBody: string;
    extTitle: string;
    extBody: string;
    extLink: string;
    whereTitle: string;
    cookie: string;
    header: string;
    bearer: string;
    paste: string;
    key: string;
    query: string;
    headerWord: string;
    remember: string;
    rememberHint: string;
  };
  /** `TokenGuide`: `{site}`, `{prefix}`. */
  guide: {
    title: string;
    signIn: string;
    devtools: string;
    mac: string;
    windowsLinux: string;
    or: string;
    safari: string;
    cookieTab: string;
    cookieList: string;
    cookieRow: string;
    cookieCopy: string;
    network: string;
    filter: string;
    pick: string;
    find: string;
    copyAfter: string;
    copyAll: string;
    noHeader: string;
    paste: string;
    safety: string;
  };
  /** `FlowMap`: `{count}`. */
  flow: {
    empty: string;
    legendLogin: string;
    legendEndpoint: string;
    legendGroup: string;
    legendExternal: string;
    legendLines: string;
    less: string;
    moreOne: string;
    moreOther: string;
    hiddenOne: string;
    hiddenOther: string;
    /** The drawing's zoom buttons. */
    zoomIn: string;
    zoomOut: string;
    fitView: string;
    /** The minimap's accessible name. */
    minimap: string;
  };
  /** `ParamField`. */
  param: {
    backToList: string;
    choose: string;
    notSent: string;
    other: string;
    listHint: string;
  };
  /** `ResponseView`: `time` takes `{ms}`. */
  result: {
    time: string;
    hideHeaders: string;
    showHeaders: string;
    noHeaders: string;
    empty: string;
    truncated: string;
  };
  /** `SchemaTree`: `{count}`, `{type}`, `{index}`. */
  schema: {
    required: string;
    oneOf: string;
    arrayOf: string;
    option: string;
    any: string;
  };
}

export const DEFAULT_RAIDR_TEXTS: RaidrTexts = {
  pageState: {
    errorTitle: 'Could not load this from the raidr API',
    errorDescription: 'The API may be unreachable. Try again in a moment.',
  },
  pagination: {
    summaryOne: '{count} results · page {page} of {pageCount}',
    summaryOther: '{count} results · page {page} of {pageCount}',
    previous: 'Previous',
    next: 'Next',
  },
  signInPrompt: {
    title: 'Sign in to see the full API manifest',
    description:
      'The tools, request mappings and connection setup are available to signed-in users. Sign in, create an API key for your organization, and connect any UTCP client.',
    action: 'Sign in',
    lang: 'Free to sign up.',
  },
  copy: {
    copyCode: 'Copy code',
  },
  manifest: {
    noTools: 'This manifest has no tools.',
    tool: 'Tool',
    request: 'Request',
    inputs: 'Inputs',
    description: 'Description',
    mutates: 'mutates',
  },
  connect: {
    intro:
      'Point your UTCP client at this host’s manual. The client reads it once and calls the upstream API directly — raidr is not in the call path. You need two things: your raidr API key (to fetch the manual) and, if the API needs auth, your own token for the site (which your client sends straight to the site, never to raidr).',
    manual: 'UTCP manual URL',
    apiKeyLabel: 'Your raidr API key',
    apiKeyPlaceholder: 'raidr_…',
    createKey: 'Create an API key',
    tokenLabel: 'Your site token',
    tokenPlaceholder: 'From the skill instructions',
    noAuth: 'This API needs no site token.',
    fetch: 'Fetch the manual',
    clientConfig: 'UTCP client config',
    credentialVar:
      'Set the {var} variable in your UTCP client to your site token; the manual injects it into the upstream request. It is never sent to raidr.',
  },
  auth: {
    user: 'User auth',
    apiKey: 'API key',
    none: 'No auth',
  },
  cred: {
    none: 'This endpoint needs no credentials.',
    signIn: 'Sign in to {site}',
    signInHintExt:
      'The raidr extension opens {site}, picks up your token once you are signed in, and closes the window.',
    signInHint:
      'Opens the site in a small window. Sign in there, close it, then paste your token below.',
    waitingExt:
      'Waiting for you to sign in to {site}. The window closes by itself when you are in.',
    waiting:
      'Waiting for you to sign in to {site}. Close that window when you are done.',
    capturedTitle: 'Signed in to {site}',
    capturedUnverified:
      'Your token is filled in, but raidr could not confirm it yet. Press Execute to check; if the API answers 401, sign in again.',
    capturedBody: 'Your token is filled in. You can press Execute.',
    notSignedTitle: 'No sign-in seen',
    notSignedBody:
      'The {site} window closed before raidr saw you signed in. Try again, or copy the token by hand as described below.',
    closedTitle: 'Signed in?',
    closedBody:
      'The {site} window is closed. Copy your token from {site} as described below and paste it into the field.',
    extTitle: 'Skip the copying',
    extBody:
      'With the raidr browser extension, raidr fills in your token itself once you sign in. Installed it already? Reload this page.',
    extLink: 'Get the raidr extension',
    whereTitle: 'Where to find your token',
    cookie: 'Session cookie ({name})',
    header: 'Token ({name} header)',
    bearer: 'Bearer token',
    paste: 'Paste the token here',
    key: 'API key ({where} "{name}")',
    query: 'query parameter',
    headerWord: 'header',
    remember: 'Remember in this browser',
    rememberHint:
      'Kept on this device only and sent to raidr only when you press Execute.',
  },
  guide: {
    title: 'How to copy your token by hand',
    signIn:
      'Click "Sign in to {site}" above and sign in. If you are already signed in there, the site just opens on your account.',
    devtools: 'In that window, open the developer tools:',
    mac: 'Mac',
    windowsLinux: 'Windows / Linux',
    or: 'or',
    safari:
      'Safari: first turn on Settings › Advanced › "Show features for web developers".',
    cookieTab:
      'Open the Application tab (Firefox and Safari: Storage). It may hide behind the » arrow.',
    cookieList: 'In the left column, open Cookies and click the {site} entry.',
    cookieRow: 'Find the row named',
    cookieCopy: ', double-click its Value and copy it (⌘C / Ctrl+C).',
    network:
      'Click the Network tab, then reload the page (⌘R / Ctrl+R) so its requests appear.',
    filter: 'Type this into the filter box at the top of the list:',
    pick: 'Click any request in the list. In the panel that opens, choose Headers and scroll to Request Headers.',
    find: 'Find the line',
    copyAfter:
      ' — copy everything after "{prefix}" (right-click the value › Copy value, then delete the "{prefix}" at the start).',
    copyAll: ' — copy its whole value (right-click › Copy value).',
    noHeader:
      'No such line? Click another request: not every call carries it. Still none means you are not signed in yet.',
    paste: 'Paste it into the field below. That is all.',
    safety:
      'This token is your signed-in session on {site}: treat it like a password and paste it only here. Tokens expire; if Execute starts answering 401, get a fresh one the same way.',
  },
  flow: {
    empty: 'No flow between endpoints is known for this API yet.',
    legendLogin: 'Log in',
    legendEndpoint: 'This API (opens the playground)',
    legendGroup: 'Endpoints that take the same value',
    legendExternal: 'Another API domain (opens its page)',
    legendLines:
      'Dashed: credential. Lighter: inferred from the API’s shape. Hover a tile to trace its flow.',
    less: 'Show fewer',
    moreOne: '+{count} more',
    moreOther: '+{count} more',
    hiddenOne: '{count} less connected endpoints are not shown.',
    hiddenOther: '{count} less connected endpoints are not shown.',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    fitView: 'Fit view',
    minimap: 'Minimap',
  },
  param: {
    backToList: 'Pick from list',
    choose: 'Choose…',
    notSent: '(not sent)',
    other: 'Other…',
    listHint: 'Separate values with commas.',
  },
  result: {
    time: '{ms} ms',
    hideHeaders: 'Hide headers',
    showHeaders: 'Show headers',
    noHeaders: '(none)',
    empty: 'Empty body.',
    truncated: 'The body was cut off at 1 MB.',
  },
  schema: {
    required: 'required',
    oneOf: 'one of {count}',
    arrayOf: 'array of {type}',
    option: 'option {index}',
    any: 'any',
  },
};

/** Fill `{name}` placeholders in a text. */
export function fill(
  text: string,
  values: Record<string, string | number>
): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

/** Picks the `<key>One` or `<key>Other` text for a count, filling `{count}`. */
export function plural(
  count: number,
  one: string,
  other: string,
  values: Record<string, string | number> = {}
): string {
  return fill(count === 1 ? one : other, { ...values, count });
}

/** Deep partial, for overriding some texts of some groups. */
export type RaidrTextsOverride = {
  [G in keyof RaidrTexts]?: Partial<RaidrTexts[G]>;
};

export function mergeTexts(
  overrides: RaidrTextsOverride | undefined
): RaidrTexts {
  if (!overrides) return DEFAULT_RAIDR_TEXTS;
  const merged = { ...DEFAULT_RAIDR_TEXTS } as Record<string, object>;
  for (const [group, values] of Object.entries(overrides)) {
    merged[group] = {
      ...(DEFAULT_RAIDR_TEXTS as unknown as Record<string, object>)[group],
      ...values,
    };
  }
  return merged as unknown as RaidrTexts;
}
