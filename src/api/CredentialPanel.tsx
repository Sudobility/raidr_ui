/**
 * The credential an endpoint needs. For user auth: a button that opens the
 * site's sign-in page (a popup on the web, the browser on a phone), the
 * token field the user pastes into, and a hint saying where to copy it
 * from. For API keys: the key field and its hint. Both are remembered on
 * this device per API host unless "Remember" is off.
 *
 * With the raidr browser extension installed, "Sign in" goes through it: the
 * extension opens the site, reads the token off the site's own requests once
 * the user is signed in, closes the window and the token is filled in here.
 * Without it, the site is another origin that raidr cannot read; it only
 * sees the window close, then focuses the token field, and `TokenGuide`
 * walks the user through copying the token by hand.
 */
import type { ReactNode } from 'react';
import type { ApiDoc, EndpointAuth } from '@sudobility/raidr_types';
import type { LoginWindowState } from '@sudobility/raidr_lib';
import { UI_PLATFORM } from '@sudobility/ui';
import {
  Alert,
  AlertDescription,
  Box,
  Button,
  Checkbox,
  Input,
  Label,
  Link,
  Text,
  openUrl,
} from '@sudobility/ui/components';
import { siteNameOf } from '../format';
import { useTexts } from '../host';
import { fill } from '../texts';
import { TokenGuide } from './TokenGuide';

export interface CredentialPanelProps {
  auth: EndpointAuth;
  doc: ApiDoc;
  /** Where to get the browser extension (the host app's config). */
  extensionUrl: string;
  userToken: string;
  onUserToken: (token: string) => void;
  apiKey: string;
  onApiKey: (key: string) => void;
  remember: boolean;
  onRemember: (on: boolean) => void;
  /** Starts the host's sign-in round trip; `false` when it could not. */
  onOpenLogin: () => boolean;
  /** The sign-in round trip, from `useEndpointPlayground`. */
  loginWindow: LoginWindowState;
  /** Whether the raidr extension is installed (it fills the token itself). */
  extension: 'checking' | 'available' | 'missing';
  tokenVerified: boolean | null;
}

/**
 * An alert's body. On the web it is the alert's own text; React Native has
 * no bare text, so there it is the alert's description element.
 */
function body(content: ReactNode): ReactNode {
  return UI_PLATFORM === 'web' ? (
    content
  ) : (
    <AlertDescription>{content}</AlertDescription>
  );
}

export function CredentialPanel(props: CredentialPanelProps) {
  const texts = useTexts().cred;
  const { auth, doc, loginWindow } = props;
  if (auth === 'none') {
    return (
      <Text color='muted' size='sm'>
        {texts.none}
      </Text>
    );
  }
  const withExtension = props.extension === 'available';
  const site = doc.auth.user?.loginUrl ?? doc.siteOrigins[0] ?? '';
  const siteName = site ? siteNameOf(site, doc.apiHost) : doc.apiHost;
  const closed = loginWindow === 'closed';

  return (
    <Box className='space-y-3'>
      {auth === 'user' ? (
        <>
          <Box className='flex flex-row flex-wrap items-center gap-3'>
            <Button
              type='button'
              variant='outline'
              onClick={() => {
                if (!props.onOpenLogin()) void openUrl(site);
              }}
              disabled={!site}
            >
              {fill(texts.signIn, { site: siteName })}
            </Button>
            <Text size='sm' color='muted'>
              {withExtension
                ? fill(texts.signInHintExt, { site: siteName })
                : texts.signInHint}
            </Text>
          </Box>
          {loginWindow === 'open' ? (
            <Text size='sm' color='muted' role='status' className='leading-5'>
              {fill(withExtension ? texts.waitingExt : texts.waiting, {
                site: siteName,
              })}
            </Text>
          ) : null}
          {loginWindow === 'captured' ? (
            <Alert
              variant='success'
              title={fill(texts.capturedTitle, { site: siteName })}
            >
              {body(
                props.tokenVerified === false
                  ? texts.capturedUnverified
                  : texts.capturedBody
              )}
            </Alert>
          ) : null}
          {closed ? (
            withExtension ? (
              <Alert variant='warning' title={texts.notSignedTitle}>
                {body(fill(texts.notSignedBody, { site: siteName }))}
              </Alert>
            ) : (
              <Alert variant='success' title={texts.closedTitle}>
                {body(fill(texts.closedBody, { site: siteName }))}
              </Alert>
            )
          ) : null}
          {props.extension === 'missing' ? (
            <Alert variant='info' title={texts.extTitle}>
              {body(
                <>
                  {texts.extBody}{' '}
                  <Link
                    href={props.extensionUrl}
                    className='inline font-medium text-inherit underline underline-offset-2 hover:text-inherit dark:text-inherit dark:hover:text-inherit'
                  >
                    {texts.extLink}
                  </Link>
                </>
              )}
            </Alert>
          ) : null}
          {doc.auth.user?.tokenHint ? (
            <Alert variant='info' title={texts.whereTitle}>
              {body(doc.auth.user.tokenHint)}
            </Alert>
          ) : null}
          {!withExtension || closed ? (
            <TokenGuide
              auth={doc.auth.user}
              apiHost={doc.apiHost}
              siteName={siteName}
            />
          ) : null}
          <Box>
            <Label htmlFor='cred-user'>
              {doc.auth.user?.style === 'cookie'
                ? fill(texts.cookie, { name: doc.auth.user.cookieName ?? '' })
                : doc.auth.user?.style === 'header'
                  ? fill(texts.header, { name: doc.auth.user.headerName ?? '' })
                  : texts.bearer}
            </Label>
            {/* Remounted when the sign-in window closes, so the field takes
                the focus then (`autoFocus` acts on mount). */}
            <Input
              key={closed ? 'closed' : 'idle'}
              autoFocus={closed}
              id='cred-user'
              type='password'
              autoComplete='off'
              value={props.userToken}
              placeholder={texts.paste}
              onChange={e => props.onUserToken(e.target.value.trim())}
            />
          </Box>
        </>
      ) : (
        <>
          {doc.auth.apiKey?.hint ? (
            <Alert variant='info'>{body(doc.auth.apiKey.hint)}</Alert>
          ) : null}
          <Box>
            <Label htmlFor='cred-key'>
              {fill(texts.key, {
                where:
                  doc.auth.apiKey?.in === 'query'
                    ? texts.query
                    : texts.headerWord,
                name: doc.auth.apiKey?.name ?? '',
              })}
            </Label>
            <Input
              id='cred-key'
              type='password'
              autoComplete='off'
              value={props.apiKey}
              onChange={e => props.onApiKey(e.target.value.trim())}
            />
          </Box>
        </>
      )}
      <Checkbox
        checked={props.remember}
        onChange={props.onRemember}
        label={texts.remember}
        description={texts.rememberHint}
      />
    </Box>
  );
}
