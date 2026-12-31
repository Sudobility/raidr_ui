/**
 * The flow map's drawing: raidr_lib's layout on the contract's
 * `GraphSurface`, which places the tiles, draws the lines between them and
 * moves the view (the web pans by dragging and zooms with the wheel or a
 * double click; React Native scrolls both ways; both zoom with two fingers
 * and have the zoom and fit buttons). A drawing wider than `MINIMAP_WIDTH`
 * gets a minimap, hidden below the `sm` breakpoint.
 *
 * `FlowMap` owns the focus and what a press opens; `flow.ts` the tile
 * colours, a group tile's rows and how a line looks.
 */
import { useMemo } from 'react';
import type { FlowGraph, FlowNode } from '@sudobility/raidr_lib';
import { UI_PLATFORM } from '@sudobility/ui';
import {
  Box,
  GraphSurface,
  Pressable,
  Text,
  cn,
  type GraphEdge,
  type GraphNode,
} from '@sudobility/ui/components';
import { useTexts } from '../host';
import { plural } from '../texts';
import { TILE_TONE, edgeLook, groupRows, type FlowPath } from './flow';

export interface FlowSurfaceProps {
  graph: FlowGraph;
  /** Height of the drawing's viewport in pixels. */
  height: number;
  /** The focused tile, and the tiles and lines it lights (null: none). */
  focus: string | null;
  path: FlowPath | null;
  onFocus: (nodeId: string | null) => void;
  /**
   * A press on a tile. `hover` says whether the pointer can hover (a mouse):
   * without it the first press only focuses the tile.
   */
  onPressTile: (node: FlowNode, hover: boolean) => void;
  /** "+N more" / "Show fewer" of a group tile. */
  onToggleGroup: (groupId: string) => void;
  /** A press on a row of a group tile. */
  onOpenEndpoint: (ref: string) => void;
}

const WEB = UI_PLATFORM === 'web';

/** A line's corners are rounded on every platform. */
const ROUTING = 'smoothstep';

/** The web marks the focused tile with a ring; React Native has none. */
const FOCUSED = WEB ? 'ring-2 ring-primary ring-offset-1' : 'border-primary';

const TILE = 'h-full w-full rounded-md border-2 shadow-sm';
const TITLE = cn(
  'text-left text-sm font-semibold text-foreground',
  WEB ? 'leading-tight' : 'leading-[18px]'
);
const ROW = 'flex h-[26px] flex-row items-center';

/** Above this drawing width a minimap helps find your way around. */
export const MINIMAP_WIDTH = 1100;

function Tile({ node, focused }: { node: FlowNode; focused: boolean }) {
  return (
    <Box
      className={cn(
        TILE,
        'px-3 py-2',
        TILE_TONE[node.kind],
        focused && FOCUSED
      )}
    >
      <Text bare lineClamp={2} className={TITLE}>
        {node.label}
      </Text>
      {node.detail ? (
        <Text
          bare
          truncate
          title={node.detail}
          className='mt-1 text-left font-mono text-[10px] text-foreground opacity-70'
        >
          {node.detail}
        </Text>
      ) : null}
    </Box>
  );
}

/**
 * A group tile: endpoints one source feeds the same value to, listed as
 * rows. Each row opens its playground; "+N more" expands the tile and the
 * map re-lays itself out around the taller tile. A press on a row is not a
 * press on the tile, and does not start a pan.
 */
function GroupTile({
  node,
  onToggle,
  onOpenEndpoint,
}: {
  node: FlowNode;
  onToggle: (groupId: string) => void;
  onOpenEndpoint: (ref: string) => void;
}) {
  const texts = useTexts().flow;
  const { rows, total, more } = groupRows(node);
  return (
    <Box className={cn(TILE, TILE_TONE.group)}>
      <Text bare truncate className={cn(TITLE, 'px-3 pb-1 pt-2')}>
        {`${node.label} · ${total}`}
      </Text>
      <Box className='px-1.5' as='ul'>
        {rows.map(({ member, path }) => {
          const ref = member.ref;
          return (
            <Box key={member.detail} as='li'>
              {ref ? (
                <Pressable
                  onClick={event => {
                    event.stopPropagation();
                    onOpenEndpoint(ref);
                  }}
                  title={`${member.label}\n${member.detail}`}
                  // The web names a row by its text, as before.
                  aria-label={
                    WEB ? undefined : `${member.label}, ${member.detail}`
                  }
                  data={{ nopan: true }}
                  className={cn(
                    ROW,
                    'w-full gap-2 rounded px-1.5 text-left hover:bg-info/20'
                  )}
                >
                  <Text
                    bare
                    as='span'
                    className='w-12 shrink-0 font-mono text-[10px] font-semibold text-foreground opacity-70'
                  >
                    {member.method}
                  </Text>
                  <Text
                    bare
                    as='span'
                    truncate
                    className='min-w-0 flex-1 font-mono text-[11px] text-foreground'
                  >
                    {path}
                  </Text>
                </Pressable>
              ) : (
                <Box className={cn(ROW, 'px-1.5')}>
                  <Text
                    bare
                    as='span'
                    truncate
                    className='min-w-0 flex-1 font-mono text-[11px] text-foreground'
                  >
                    {member.detail}
                  </Text>
                </Box>
              )}
            </Box>
          );
        })}
        {more > 0 || node.expanded ? (
          <Box as='li'>
            <Pressable
              onClick={event => {
                event.stopPropagation();
                onToggle(node.id);
              }}
              data={{ nopan: true }}
              className={cn(
                ROW,
                'w-full rounded px-1.5 text-left underline-offset-2 hover:underline'
              )}
            >
              <Text
                bare
                as='span'
                className='text-xs font-medium text-foreground'
              >
                {node.expanded
                  ? texts.less
                  : plural(more, texts.moreOne, texts.moreOther)}
              </Text>
            </Pressable>
          </Box>
        ) : null}
      </Box>
    </Box>
  );
}

export function FlowSurface({
  graph,
  height,
  focus,
  path,
  onFocus,
  onPressTile,
  onToggleGroup,
  onOpenEndpoint,
}: FlowSurfaceProps) {
  const texts = useTexts().flow;
  const byId = useMemo(
    () => new Map(graph.nodes.map(node => [node.id, node])),
    [graph.nodes]
  );
  const nodes = useMemo<GraphNode[]>(
    () =>
      graph.nodes.map(node => ({
        id: node.id,
        x: node.x,
        y: node.y,
        width: node.width,
        height: node.height,
        ...(path && !path.nodes.has(node.id) ? { opacity: 0.15 } : {}),
        // A group tile holds its own buttons; the others are one.
        ...(node.kind === 'group'
          ? {}
          : {
              'aria-label': node.detail
                ? `${node.label}, ${node.detail}`
                : node.label,
            }),
      })),
    [graph.nodes, path]
  );
  const edges = useMemo<GraphEdge[]>(
    () =>
      graph.edges.map(edge => {
        const look = edgeLook(edge, path);
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          dashed: look.dashed,
          strokeWidth: look.width,
          opacity: look.opacity,
          ...(look.label ? { label: look.label } : {}),
          // A lit line takes the theme's info colour, as the group tiles,
          // and is drawn over the others.
          ...(look.lit ? { className: 'text-info', raised: true } : {}),
        };
      }),
    [graph.edges, path]
  );

  return (
    <GraphSurface
      nodes={nodes}
      edges={edges}
      width={graph.width}
      height={graph.height}
      viewportHeight={height}
      routing={ROUTING}
      fitView
      controls
      background='dots'
      minZoom={0.2}
      // `zoomable` (the default) is the wheel and the two-finger pinch.
      doubleClickZoom
      minimap={graph.width > MINIMAP_WIDTH}
      minimapClassName='max-sm:hidden'
      minimapLabel={texts.minimap}
      zoomInLabel={texts.zoomIn}
      zoomOutLabel={texts.zoomOut}
      fitViewLabel={texts.fitView}
      renderNode={({ id }) => {
        const node = byId.get(id);
        if (!node) return null;
        return node.kind === 'group' ? (
          <GroupTile
            node={node}
            onToggle={onToggleGroup}
            onOpenEndpoint={onOpenEndpoint}
          />
        ) : (
          <Tile node={node} focused={node.id === focus} />
        );
      }}
      onNodePress={({ id }, hover) => {
        const node = byId.get(id);
        if (node) onPressTile(node, hover);
      }}
      onNodeHover={node => onFocus(node ? node.id : null)}
      onBackgroundPress={() => onFocus(null)}
    />
  );
}
