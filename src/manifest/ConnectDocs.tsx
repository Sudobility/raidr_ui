/**
 * UTCP manual setup for a catalog host.
 *
 * raidr serves a UTCP manual per host; a UTCP client reads it and calls the
 * upstream API directly. Two credentials: the user's raidr API key
 * (Authorization: Bearer raidr_…), used once to FETCH the gated manual, and
 * their token for the upstream site, which the UTCP client sends straight to
 * the site as the variable the manual references — it never reaches raidr. Both
 * inputs only fill the snippets below; nothing typed here leaves the page.
 */
import { useState } from 'react';
import type { ConnectConfigs } from '@sudobility/raidr_lib';
import { Box, Input, Label, Pressable, Text } from '@sudobility/ui/components';
import { CopyBlock } from '../common/CopyBlock';
import { useNavigation, useTexts } from '../host';
import { fill } from '../texts';

export interface ConnectDocsProps {
  /** Snippets from raidr_lib's useManifest, already built with the current inputs. */
  connect: ConnectConfigs;
  /** False when the upstream API needs no site token (manifest auth style "none"). */
  needsSiteToken: boolean;
  /** Lift the raidr API key to the page, which feeds it back to useManifest. */
  onApiKeyChange: (apiKey: string) => void;
  /** Lift the site token to the page, which feeds it back to useManifest. */
  onSiteTokenChange: (token: string) => void;
  /** The app path of the page where API keys are made. */
  apiKeysPath: string;
}

const LABEL = 'mb-1 block text-sm font-medium';

export function ConnectDocs({
  connect,
  needsSiteToken,
  onApiKeyChange,
  onSiteTokenChange,
  apiKeysPath,
}: ConnectDocsProps) {
  const texts = useTexts().connect;
  const { go, href } = useNavigation();
  const [apiKey, setApiKey] = useState('');
  const [siteToken, setSiteToken] = useState('');

  return (
    <Box className='space-y-4'>
      <Text color='muted'>{texts.intro}</Text>
      <CopyBlock
        code={connect.manualUrl}
        language='text'
        title={texts.manual}
      />
      <Box className='grid gap-4 md:grid-cols-2 [&>*]:min-w-0'>
        <Box>
          <Label className={LABEL} htmlFor='raidr-api-key'>
            {texts.apiKeyLabel}
          </Label>
          <Input
            id='raidr-api-key'
            type='password'
            autoComplete='off'
            value={apiKey}
            placeholder={texts.apiKeyPlaceholder}
            onChange={e => {
              setApiKey(e.target.value);
              onApiKeyChange(e.target.value);
            }}
          />
          <Box className='mt-1 flex flex-row'>
            <Pressable
              href={href(apiKeysPath)}
              onClick={e => go(apiKeysPath, e)}
            >
              <Text as='span' size='xs' color='primary' className='underline'>
                {texts.createKey}
              </Text>
            </Pressable>
          </Box>
        </Box>
        {needsSiteToken ? (
          <Box>
            <Label className={LABEL} htmlFor='raidr-site-token'>
              {texts.tokenLabel}
            </Label>
            <Input
              id='raidr-site-token'
              type='password'
              autoComplete='off'
              value={siteToken}
              placeholder={texts.tokenPlaceholder}
              onChange={e => {
                setSiteToken(e.target.value);
                onSiteTokenChange(e.target.value);
              }}
            />
          </Box>
        ) : (
          <Text size='sm' color='muted' className='self-end'>
            {texts.noAuth}
          </Text>
        )}
      </Box>
      <Box className='space-y-2'>
        <CopyBlock code={connect.curl} title={texts.fetch} />
        <CopyBlock
          code={connect.clientConfig}
          language='json'
          title={texts.clientConfig}
        />
        {connect.credentialVar ? (
          <Text size='sm' color='muted'>
            {fill(texts.credentialVar, { var: connect.credentialVar })}
          </Text>
        ) : null}
      </Box>
    </Box>
  );
}
