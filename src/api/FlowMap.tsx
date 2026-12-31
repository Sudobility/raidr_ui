/**
 * The API page's flow map: how its endpoints feed each other, left to right
 * ("Log in → Browse products → Product details"). raidr_lib's
 * `buildFlowGraph` groups fan-out and lays the tiles out with dagre; this
 * component owns the legend, the focus and what a press opens, and
 * `FlowSurface` draws the tiles and lines on the contract's `GraphSurface`.
 *
 * Tiles: this API's endpoints (card colour, a press opens the playground),
 * endpoints on other API domains (warning colour, opens that API's page),
 * the log-in step (success colour) and groups of endpoints fed the same
 * value (info colour, one row per endpoint). Hovering or tapping a tile
 * lights its upstream and downstream path and dims the rest; on touch
 * screens a second tap opens it. Auth links are dashed; inferred links are
 * lighter.
 */
import { useCallback, useMemo, useState } from 'react';
import { flowPath, type FlowGraph, type FlowNode } from '@sudobility/raidr_lib';
import { Box, Text, cn } from '@sudobility/ui/components';
import { useNavigation, useTexts } from '../host';

import { plural } from '../texts';
import { TILE_TONE } from './flow';
import { FlowSurface } from './FlowSurface';

export interface FlowMapProps {
  graph: FlowGraph;
  onToggleGroup: (groupId: string) => void;
  /** The app path of another API domain's page, by host. */
  apiPath: (apiHost: string) => string;
  /** The app path of an endpoint's playground, by its ref. */
  endpointPath: (ref: string) => string;
}

function Swatch({ kind }: { kind: FlowNode['kind'] }) {
  return (
    <Box className={cn('h-3 w-3 rounded-sm border-2', TILE_TONE[kind])}>
      {null}
    </Box>
  );
}

export function FlowMap({
  graph,
  onToggleGroup,
  apiPath,
  endpointPath,
}: FlowMapProps) {
  const texts = useTexts().flow;
  const { go } = useNavigation();
  const [focus, setFocus] = useState<string | null>(null);
  const path = useMemo(
    () => (focus ? flowPath(graph, focus) : null),
    [graph, focus]
  );
  const openEndpoint = useCallback(
    (ref: string) => go(endpointPath(ref)),
    [go, endpointPath]
  );
  const pressTile = useCallback(
    (node: FlowNode, hover: boolean) => {
      // A group's rows open; the tile itself only takes the focus. Without
      // hover, the first tap traces the flow and the second opens the tile.
      if (node.kind === 'group' || (!hover && focus !== node.id)) {
        setFocus(node.id);
      } else if (node.kind === 'external' && node.apiHost) {
        go(apiPath(node.apiHost));
      } else if (node.ref) {
        openEndpoint(node.ref);
      }
    },
    [focus, go, apiPath, openEndpoint]
  );

  if (graph.nodes.length === 0) {
    return <Text color='muted'>{texts.empty}</Text>;
  }

  const legend: Array<[FlowNode['kind'], string]> = [
    ['login', texts.legendLogin],
    ['endpoint', texts.legendEndpoint],
    ['group', texts.legendGroup],
    ['external', texts.legendExternal],
  ];

  return (
    <Box>
      <Box className='mb-3 flex flex-row flex-wrap gap-4'>
        {legend.map(([kind, label]) => (
          <Box key={kind} className='flex flex-row items-center gap-1'>
            <Swatch kind={kind} />
            <Text as='span' size='xs' color='muted' className='leading-4'>
              {label}
            </Text>
          </Box>
        ))}
        <Text as='span' size='xs' color='muted' className='leading-4'>
          {texts.legendLines}
        </Text>
      </Box>
      <Box className='rounded-lg border border-border bg-background'>
        <FlowSurface
          graph={graph}
          height={Math.min(720, Math.max(280, graph.height + 40))}
          focus={focus}
          path={path}
          onFocus={setFocus}
          onPressTile={pressTile}
          onToggleGroup={onToggleGroup}
          onOpenEndpoint={openEndpoint}
        />
      </Box>
      {graph.hidden > 0 ? (
        <Text size='xs' color='muted' className='mt-2'>
          {plural(graph.hidden, texts.hiddenOne, texts.hiddenOther)}
        </Text>
      ) : null}
    </Box>
  );
}
