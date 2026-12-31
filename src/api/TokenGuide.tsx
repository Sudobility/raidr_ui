/**
 * Step-by-step help for copying a site token by hand, for when the raidr
 * extension is not installed. Written for someone who has never opened
 * developer tools: which keys, which tab, which row, what to copy.
 */
import type { ReactNode } from 'react';
import type { ApiUserAuth } from '@sudobility/raidr_types';
import { Box, Kbd, List, ListItem, Text } from '@sudobility/ui/components';
import { useTexts } from '../host';
import { fill } from '../texts';

function Key({ children }: { children: string }) {
  return (
    <Kbd size='sm' className='text-[11px] font-normal shadow-none'>
      {children}
    </Kbd>
  );
}

/** Inline text inside a step: the step's own size and line height. */
function Run({
  muted,
  className,
  children,
}: {
  muted?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Text
      as='span'
      size='sm'
      color={muted ? 'muted' : 'default'}
      className={className}
    >
      {children}
    </Text>
  );
}

export interface TokenGuideProps {
  auth: ApiUserAuth | undefined;
  apiHost: string;
  siteName: string;
}

export function TokenGuide({ auth, apiHost, siteName }: TokenGuideProps) {
  const texts = useTexts().guide;
  const style = auth?.style ?? 'bearer';
  const headerName =
    style === 'header'
      ? (auth?.headerName ?? 'Authorization')
      : 'Authorization';
  const prefix =
    style === 'bearer'
      ? (auth?.tokenPrefix ?? 'Bearer ')
      : (auth?.tokenPrefix ?? '');

  const openTools = (
    <ListItem key='tools'>
      {texts.devtools}{' '}
      <Run className='whitespace-nowrap'>
        {texts.mac} <Key>⌥ Option</Key> + <Key>⌘ Cmd</Key> + <Key>I</Key>
      </Run>
      ;{' '}
      <Run className='whitespace-nowrap'>
        {texts.windowsLinux} <Key>F12</Key>
      </Run>{' '}
      {texts.or} <Key>Ctrl</Key> + <Key>Shift</Key> + <Key>I</Key>.{' '}
      <Run muted>{texts.safari}</Run>
    </ListItem>
  );

  const steps =
    style === 'cookie'
      ? [
          openTools,
          <ListItem key='tab'>{texts.cookieTab}</ListItem>,
          <ListItem key='list'>
            {fill(texts.cookieList, { site: siteName })}
          </ListItem>,
          <ListItem key='row'>
            {texts.cookieRow}{' '}
            <Run className='font-mono'>{auth?.cookieName ?? 'session'}</Run>
            {texts.cookieCopy}
          </ListItem>,
        ]
      : [
          openTools,
          <ListItem key='network'>{texts.network}</ListItem>,
          <ListItem key='filter'>
            {texts.filter} <Run className='break-all font-mono'>{apiHost}</Run>
          </ListItem>,
          <ListItem key='pick'>{texts.pick}</ListItem>,
          <ListItem key='find'>
            {texts.find}{' '}
            <Run className='font-mono'>{`${headerName}: ${prefix}…`}</Run>
            {prefix
              ? fill(texts.copyAfter, { prefix: prefix.trim() })
              : texts.copyAll}{' '}
            <Run muted>{texts.noHeader}</Run>
          </ListItem>,
        ];

  return (
    <Box className='rounded-md border border-border p-4'>
      <Text size='sm' weight='semibold' className='leading-5'>
        {texts.title}
      </Text>
      <List
        type='ordered'
        spacing='md'
        size='sm'
        className='ml-0 mt-2 pl-5 leading-relaxed'
      >
        {[
          <ListItem key='signIn'>
            {fill(texts.signIn, { site: siteName })}
          </ListItem>,
          ...steps,
          <ListItem key='paste'>{texts.paste}</ListItem>,
        ]}
      </List>
      <Text size='xs' color='muted' className='mt-3 leading-4'>
        {fill(texts.safety, { site: siteName })}
      </Text>
    </Box>
  );
}
