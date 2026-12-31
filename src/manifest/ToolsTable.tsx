import type { ReactNode } from 'react';
import type { ApiManifestTool } from '@sudobility/raidr_types';
import {
  formatToolRequest,
  isMutatingTool,
  toolInputFields,
} from '@sudobility/raidr_lib';
import { UI_PLATFORM } from '@sudobility/ui';
import { Badge, Box, ScrollArea, Text, cn } from '@sudobility/ui/components';
import { useTexts } from '../host';

/**
 * The table's layout. The web has CSS tables (columns as wide as their
 * content); React Native has none, so its columns have set widths.
 */
const LAYOUT =
  UI_PLATFORM === 'web'
    ? {
        table: 'table w-full border-collapse',
        head: 'table-header-group',
        body: 'table-row-group',
        row: 'table-row border-b border-border',
        cell: 'table-cell',
        columns: [
          'whitespace-nowrap',
          'whitespace-nowrap',
          '',
          'min-w-[16rem]',
        ],
      }
    : {
        table: '',
        head: '',
        body: '',
        row: 'flex flex-row border-b border-border',
        cell: '',
        columns: ['w-56', 'w-72', 'w-56', 'w-72'],
      };

function Cell({
  column,
  header,
  className,
  children,
}: {
  column: number;
  header?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Box
      className={cn(
        LAYOUT.cell,
        LAYOUT.columns[column],
        'text-left align-top',
        header ? 'py-2' : 'py-3',
        column < 3 && 'pr-4',
        className
      )}
      role={header ? 'columnheader' : 'cell'}
    >
      {children}
    </Box>
  );
}

export interface ToolsTableProps {
  tools: ApiManifestTool[];
}

/**
 * Manifest tools as a table: name (with a badge when mutating), request line,
 * inputs with their location, description. Formatting comes from raidr_lib;
 * the table scrolls sideways on narrow screens.
 */
export function ToolsTable({ tools }: ToolsTableProps) {
  const texts = useTexts().manifest;
  if (tools.length === 0) {
    return <Text color='muted'>{texts.noTools}</Text>;
  }
  const headers = [texts.tool, texts.request, texts.inputs, texts.description];
  return (
    <ScrollArea direction='horizontal'>
      <Box className={LAYOUT.table} role='table'>
        <Box className={LAYOUT.head} role='rowgroup'>
          <Box className={LAYOUT.row} role='row'>
            {headers.map((header, column) => (
              <Cell key={header} column={column} header>
                <Text as='span' size='sm' weight='medium' className='leading-5'>
                  {header}
                </Text>
              </Cell>
            ))}
          </Box>
        </Box>
        <Box className={LAYOUT.body} role='rowgroup'>
          {tools.map(tool => {
            const fields = toolInputFields(tool);
            return (
              <Box key={tool.name} className={LAYOUT.row} role='row'>
                <Cell column={0}>
                  <Box className='flex flex-row items-center'>
                    <Text as='span' size='sm' className='font-mono leading-5'>
                      {tool.name}
                    </Text>
                    {isMutatingTool(tool) ? (
                      <Badge variant='warning' size='sm' className='ml-2'>
                        {texts.mutates}
                      </Badge>
                    ) : null}
                  </Box>
                </Cell>
                <Cell column={1}>
                  <Text as='span' size='xs' className='font-mono leading-5'>
                    {formatToolRequest(tool)}
                  </Text>
                </Cell>
                <Cell column={2}>
                  {fields.length === 0 ? (
                    <Text
                      as='span'
                      size='sm'
                      color='muted'
                      className='leading-5'
                    >
                      —
                    </Text>
                  ) : (
                    <Box className='space-y-0.5' as='ul'>
                      {fields.map(f => (
                        <Text
                          key={f.name}
                          as='li'
                          size='xs'
                          className='font-mono leading-4'
                        >
                          {`${f.name}${f.required ? '' : '?'}: ${f.type} `}
                          <Text
                            as='span'
                            size='xs'
                            color='muted'
                            className='font-mono leading-4'
                          >
                            {`(${f.location})`}
                          </Text>
                        </Text>
                      ))}
                    </Box>
                  )}
                </Cell>
                <Cell column={3}>
                  <Text size='sm' className='leading-5'>
                    {tool.description}
                  </Text>
                </Cell>
              </Box>
            );
          })}
        </Box>
      </Box>
    </ScrollArea>
  );
}
