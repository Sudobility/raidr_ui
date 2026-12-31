import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen } from '@testing-library/react';
import type { FlowEdge, FlowGraph, FlowNode } from '@sudobility/raidr_lib';
import { FlowMap } from '../src';
import { distinctPaths, edgeLook, groupRows } from '../src/api/flow';
import type { FlowSurfaceProps } from '../src/api/FlowSurface';
import { renderWithHost } from './render';

// The drawing has its own tests (flow-surface.test.tsx); these cover the
// legend, the focus and what a press opens. `surface` is what FlowMap handed
// the drawing.
let surface: FlowSurfaceProps;
vi.mock('../src/api/FlowSurface', () => ({
  FlowSurface: (props: FlowSurfaceProps) => {
    surface = props;
    return null;
  },
}));

const node = (over: Partial<FlowNode>): FlowNode => ({
  id: 'a',
  kind: 'endpoint',
  label: 'List items',
  detail: 'GET /items',
  apiHost: 'api.example.com',
  ref: 'GET https://api.example.com/items',
  x: 0,
  y: 0,
  width: 240,
  height: 72,
  ...over,
});
const edge = (over: Partial<FlowEdge>): FlowEdge =>
  ({
    id: 'e1',
    source: 'a',
    target: 'b',
    kind: 'data',
    evidence: 'observed',
    label: 'item_id',
    count: 1,
    back: false,
    ...over,
  }) as FlowEdge;

const members = Array.from({ length: 8 }, (_, i) => ({
  label: `Member ${i}`,
  detail: `GET /v2/accounts/{id}/thing${i}`,
  method: 'GET',
  ref: `GET https://api.example.com/v2/accounts/{id}/thing${i}`,
}));
const GRAPH: FlowGraph = {
  nodes: [
    node({ id: 'a' }),
    node({
      id: 'b',
      label: 'Item',
      x: 320,
      ref: 'GET https://api.example.com/item',
    }),
    node({ id: 'x', kind: 'external', apiHost: 'pay.example.com', ref: null }),
    node({
      id: 'group:1',
      kind: 'group',
      label: 'Uses id',
      ref: null,
      members,
    }),
  ],
  edges: [edge({}), edge({ id: 'e2', source: 'b', target: 'group:1' })],
  hidden: 3,
  width: 800,
  height: 300,
};

describe('FlowMap', () => {
  const navigate = vi.fn();
  const mount = (graph = GRAPH) =>
    renderWithHost(
      <FlowMap
        graph={graph}
        onToggleGroup={() => {}}
        apiPath={host => `/api?domain=${host}`}
        endpointPath={ref => `/endpoint?endpoint=${encodeURIComponent(ref)}`}
      />,
      { navigate }
    );
  beforeEach(() => navigate.mockClear());

  it('says so when no flow is known', () => {
    mount({ ...GRAPH, nodes: [], edges: [] });
    expect(
      screen.getByText('No flow between endpoints is known for this API yet.')
    ).toBeInTheDocument();
  });

  it('draws the legend, sizes the drawing and counts hidden endpoints', () => {
    mount();
    for (const text of [
      'Log in',
      'This API (opens the playground)',
      'Endpoints that take the same value',
      'Another API domain (opens its page)',
      '3 less connected endpoints are not shown.',
    ]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(surface.height).toBe(340);
    expect(surface.focus).toBeNull();
    expect(surface.path).toBeNull();
  });

  it('with a mouse: hover lights the path, a press opens the tile', () => {
    mount();
    act(() => surface.onFocus('a'));
    expect(surface.focus).toBe('a');
    expect(surface.path?.nodes.has('b')).toBe(true);
    expect(surface.path?.edges.has('e1')).toBe(true);
    act(() => surface.onPressTile(GRAPH.nodes[0]!, true));
    expect(navigate).toHaveBeenCalledWith(
      `/endpoint?endpoint=${encodeURIComponent('GET https://api.example.com/items')}`
    );
    act(() => surface.onPressTile(GRAPH.nodes[2]!, true));
    expect(navigate).toHaveBeenLastCalledWith('/api?domain=pay.example.com');
  });

  it('on touch: the first tap traces the flow, the second opens', () => {
    mount();
    act(() => surface.onPressTile(GRAPH.nodes[1]!, false));
    expect(navigate).not.toHaveBeenCalled();
    expect(surface.focus).toBe('b');
    act(() => surface.onPressTile(GRAPH.nodes[1]!, false));
    expect(navigate).toHaveBeenCalledTimes(1);
    act(() => surface.onFocus(null));
    expect(surface.path).toBeNull();
  });

  it('a group tile only takes the focus; its rows open', () => {
    mount();
    act(() => surface.onPressTile(GRAPH.nodes[3]!, true));
    expect(navigate).not.toHaveBeenCalled();
    expect(surface.focus).toBe('group:1');
    act(() => surface.onOpenEndpoint('GET https://api.example.com/x'));
    expect(navigate).toHaveBeenCalledWith(
      `/endpoint?endpoint=${encodeURIComponent('GET https://api.example.com/x')}`
    );
  });
});

describe('flow helpers', () => {
  it('distinctPaths drops the segments every path shares', () => {
    expect(
      distinctPaths(['/v2/accounts/{id}/a', '/v2/accounts/{id}/b/c'])
    ).toEqual(['…/a', '…/b/c']);
    expect(distinctPaths(['/a', '/b'])).toEqual(['/a', '/b']);
    expect(distinctPaths(['/only/one'])).toEqual(['/only/one']);
  });

  it('groupRows previews six members until expanded', () => {
    const group = GRAPH.nodes[3]!;
    const preview = groupRows(group);
    expect(preview.rows).toHaveLength(6);
    expect(preview.total).toBe(8);
    expect(preview.more).toBe(2);
    expect(preview.rows[0]?.path).toBe('…/thing0');
    const all = groupRows({ ...group, expanded: true });
    expect(all.rows).toHaveLength(8);
    expect(all.more).toBe(0);
  });

  it('edgeLook: lit, dimmed, inferred, credential and counted lines', () => {
    const lit = { nodes: new Set(['a', 'b']), edges: new Set(['e1']) };
    expect(edgeLook(edge({}), null)).toMatchObject({
      lit: false,
      label: undefined,
      width: 1.75,
      opacity: 1,
      dashed: false,
    });
    expect(edgeLook(edge({}), lit)).toMatchObject({
      lit: true,
      label: 'item_id',
      width: 2.5,
    });
    expect(edgeLook(edge({ id: 'other' }), lit).opacity).toBe(0.08);
    expect(
      edgeLook(edge({ evidence: 'inferred' } as Partial<FlowEdge>), null)
    ).toMatchObject({ width: 1.25, opacity: 0.55 });
    expect(edgeLook(edge({ back: true }), null).opacity).toBe(0.3);
    expect(
      edgeLook(edge({ kind: 'auth' } as Partial<FlowEdge>), null).dashed
    ).toBe(true);
    expect(edgeLook(edge({ target: 'group:1', count: 4 }), null).label).toBe(
      'item_id ×4'
    );
  });
});
