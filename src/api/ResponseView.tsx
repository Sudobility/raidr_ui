import { useState } from 'react';
import type { ApiExecuteResult } from '@sudobility/raidr_types';
import { Badge, Box, Button, Card, Text } from '@sudobility/ui/components';
import { CopyBlock } from '../common/CopyBlock';
import { useTexts } from '../host';
import { fill } from '../texts';

export interface ResponseViewProps {
  result: ApiExecuteResult;
}

/** What the upstream answered: status, timing, URL, headers (collapsed) and body. */
export function ResponseView({ result }: ResponseViewProps) {
  const texts = useTexts().result;
  const [showHeaders, setShowHeaders] = useState(false);
  const ok = result.status >= 200 && result.status < 300;
  const headerText = Object.entries(result.headers)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  return (
    <Card variant='bordered' padding='md' className='space-y-3'>
      <Box className='flex flex-row flex-wrap items-center gap-2'>
        <Badge
          variant={ok ? 'success' : result.status >= 500 ? 'danger' : 'warning'}
        >
          {`${result.status} ${result.statusText}`}
        </Badge>
        <Text size='sm' color='muted'>
          {fill(texts.time, { ms: result.durationMs })}
        </Text>
        {result.contentType ? (
          <Text size='sm' color='muted' className='font-mono'>
            {result.contentType}
          </Text>
        ) : null}
      </Box>
      <Text size='xs' color='muted' className='break-all font-mono leading-4'>
        {`${result.method} ${result.url}`}
      </Text>
      <Box className='flex flex-row'>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          onClick={() => setShowHeaders(s => !s)}
        >
          {showHeaders ? texts.hideHeaders : texts.showHeaders}
        </Button>
      </Box>
      {showHeaders ? (
        <CopyBlock code={headerText || texts.noHeaders} language='http' />
      ) : null}
      {result.body ? (
        <CopyBlock
          code={result.body}
          language={/json/i.test(result.contentType ?? '') ? 'json' : 'text'}
        />
      ) : (
        <Text size='sm' color='muted'>
          {texts.empty}
        </Text>
      )}
      {result.bodyTruncated ? (
        <Text size='xs' color='muted'>
          {texts.truncated}
        </Text>
      ) : null}
    </Card>
  );
}
