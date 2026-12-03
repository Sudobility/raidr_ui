/**
 * @fileoverview UTCP manual setup for a catalog host.
 *
 * raidr serves a UTCP manual per host; a UTCP client reads it and calls the
 * upstream API directly. Two credentials: the user's raidr API key
 * (Authorization: Bearer raidr_…), used once to FETCH the gated manual, and
 * their token for the upstream site, which the UTCP client sends straight to
 * the site as the variable the manual references — it never reaches raidr. Both
 * inputs only fill the snippets below; nothing typed here leaves the page.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input, Text } from '@sudobility/components';
import type { ConnectConfigs } from '@sudobility/raidr_lib';
import { CopyBlock } from './CopyBlock';

export interface ConnectDocsProps {
  /** Snippets from raidr_lib's useManifest, already built with the current inputs. */
  connect: ConnectConfigs;
  /** False when the upstream API needs no site token (manifest auth style "none"). */
  needsSiteToken: boolean;
  /** Lift the raidr API key to the page, which feeds it back to useManifest. */
  onApiKeyChange: (apiKey: string) => void;
  /** Lift the site token to the page, which feeds it back to useManifest. */
  onSiteTokenChange: (token: string) => void;
  /** Navigate to the host app's API-keys page. Injected by the host app. */
  onOpenApiKeys: () => void;
}

export function ConnectDocs({
  connect,
  needsSiteToken,
  onApiKeyChange,
  onSiteTokenChange,
  onOpenApiKeys,
}: ConnectDocsProps) {
  const { t } = useTranslation();
  const [apiKey, setApiKey] = useState('');
  const [siteToken, setSiteToken] = useState('');

  return (
    <div className="space-y-4">
      <Text color="muted">
        {t(
          'connect.intro',
          'Point your UTCP client at this host’s manual. The client reads it once and calls the upstream API directly — raidr is not in the call path. You need two things: your raidr API key (to fetch the manual) and, if the API needs auth, your own token for the site (which your client sends straight to the site, never to raidr).'
        )}
      </Text>
      <CopyBlock
        code={connect.manualUrl}
        language="text"
        title={t('connect.manual', 'UTCP manual URL')}
      />
      <div className="grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="raidr-api-key">
            {t('connect.apiKeyLabel', 'Your raidr API key')}
          </label>
          <Input
            id="raidr-api-key"
            type="password"
            autoComplete="off"
            value={apiKey}
            placeholder="raidr_…"
            onChange={e => {
              setApiKey(e.target.value);
              onApiKeyChange(e.target.value);
            }}
          />
          <Text size="xs" color="muted" className="mt-1">
            <button
              type="button"
              onClick={onOpenApiKeys}
              className="text-primary underline"
            >
              {t('connect.createKey', 'Create an API key')}
            </button>
          </Text>
        </div>
        {needsSiteToken ? (
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="raidr-site-token">
              {t('connect.tokenLabel', 'Your site token')}
            </label>
            <Input
              id="raidr-site-token"
              type="password"
              autoComplete="off"
              value={siteToken}
              placeholder={t('connect.tokenPlaceholder', 'From the skill instructions')}
              onChange={e => {
                setSiteToken(e.target.value);
                onSiteTokenChange(e.target.value);
              }}
            />
          </div>
        ) : (
          <Text size="sm" color="muted" className="self-end">
            {t('connect.noAuth', 'This API needs no site token.')}
          </Text>
        )}
      </div>
      <div className="space-y-2">
        <CopyBlock
          code={connect.curl}
          title={t('connect.fetch', 'Fetch the manual')}
        />
        <CopyBlock
          code={connect.clientConfig}
          language="json"
          title={t('connect.clientConfig', 'UTCP client config')}
        />
        {connect.credentialVar ? (
          <Text size="sm" color="muted">
            {t('connect.credentialVar', {
              defaultValue:
                'Set the {{var}} variable in your UTCP client to your site token; the manual injects it into the upstream request. It is never sent to raidr.',
              var: connect.credentialVar,
            })}
          </Text>
        ) : null}
      </div>
    </div>
  );
}
