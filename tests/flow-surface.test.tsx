import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import type { FlowEdge, FlowGraph } from '@sudobility/raidr_lib';
import { FlowSurface, MINIMAP_WIDTH } from '../src/api/FlowSurface';
import { renderWithHost } from './render';

const edge = (over: Partial<FlowEdge>): FlowEdge =>
  ({
    id: 'e1',
    source: 'a',
    target: 'group:1',
    kind: 'data',
    evidence: 'observed',
    label: 'item_id',
    count: 1,
    back: false,
    ...over,
  }) as FlowEdge;

const GRAPH: FlowGraph = {
  nodes: [
    {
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
    },
    {
      id: 'login',
      kind: 'login',
      label: 'Log in',
      detail: null,
      apiHost: null,
      ref: null,
      x: 0,
      y: 120,
      width: 240,
      height: 72,
    },
    {
      id: 'group:1',
      kind: 'group',
      label: 'Uses id',
      detail: null,
      apiHost: null,
      ref: null,
      x: 320,
      y: 0,
      width: 280,
      height: 130,
      members: [
        ...Array.from({ length: 7 }, (_, i) => ({
          label: `Member ${i}`,
          detail: `GET /v2/accounts/{id}/thing${i}`,
          method: 'GET',
          ref: `ref-${i}`,
        })),
        {
          label: 'Elsewhere',
          detail: 'GET /v2/accounts/{id}/elsewhere',
          method: 'GET',
          ref: null,
        },
      ],
    },
  ],
  edges: [
    edge({}),
    edge({
      id: 'auth',
      source: 'login',
      target: 'a',
      kind: 'auth',
    } as Partial<FlowEdge>),
  ],
  hidden: 0,
  width: 600,
  height: 192,
};

function mount(over: Partial<Parameters<typeof FlowSurface>[0]> = {}) {
  const handlers = {
    onFocus: vi.fn(),
    onPressTile: vi.fn(),
    onToggleGroup: vi.fn(),
    onOpenEndpoint: vi.fn(),
  };
  const view = renderWithHost(
    <FlowSurface
      graph={GRAPH}
      height={300}
      focus={null}
      path={null}
      {...handlers}
      {...over}
    />
  );
  const tile = (id: string) =>
    view.container.querySelector<HTMLElement>(`[data-node-id="${id}"]`)!;
  const line = (id: string) =>
    view.container.querySelector<SVGGElement>(`[data-edge-id="${id}"]`)!;
  return { ...view, ...handlers, tile, line };
}

describe('FlowSurface', () => {
  it('draws tiles and group rows; rows open, "+N more" toggles', () => {
    const { onOpenEndpoint, onToggleGroup, onPressTile, tile } = mount();
    expect(screen.getByText('List items')).toBeInTheDocument();
    expect(screen.getByText('GET /items')).toHaveAttribute(
      'title',
      'GET /items'
    );
    expect(screen.getByText('Uses id · 8')).toBeInTheDocument();
    // A group's rows are a list of buttons, named by their text.
    const rows = tile('group:1').querySelectorAll('ul > li');
    expect(rows).toHaveLength(7);
    fireEvent.click(screen.getByRole('button', { name: /thing2$/ }));
    expect(onOpenEndpoint).toHaveBeenCalledWith('ref-2');
    expect(screen.getByText('…/thing2').closest('button')).toHaveAttribute(
      'title',
      'Member 2\nGET /v2/accounts/{id}/thing2'
    );
    fireEvent.click(screen.getByRole('button', { name: '+2 more' }));
    expect(onToggleGroup).toHaveBeenCalledWith('group:1');
    // A row's press is not also a press on the tile, and starts no pan.
    expect(onPressTile).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '+2 more' })).toHaveAttribute(
      'data-nopan'
    );
  });

  it('a row without an endpoint is text; expanded shows "Show fewer"', () => {
    const graph: FlowGraph = {
      ...GRAPH,
      nodes: GRAPH.nodes.map(node =>
        node.kind === 'group' ? { ...node, expanded: true } : node
      ),
    };
    const { onOpenEndpoint } = mount({ graph });
    const plain = screen.getByText('GET /v2/accounts/{id}/elsewhere');
    expect(plain.closest('button')).toBeNull();
    fireEvent.click(plain);
    expect(onOpenEndpoint).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'Show fewer' })
    ).toBeInTheDocument();
  });

  it('a tile is a button: a press, the keyboard and the mouse reach it', () => {
    const { onPressTile, onFocus, tile, container } = mount();
    const button = screen.getByRole('button', {
      name: 'List items, GET /items',
    });
    expect(button).toBe(tile('a'));
    fireEvent.click(screen.getByText('List items'));
    // jsdom has no hover media query: a touch press.
    expect(onPressTile).toHaveBeenCalledWith(GRAPH.nodes[0], false);
    fireEvent.keyDown(button, { key: 'Enter' });
    expect(onPressTile).toHaveBeenCalledTimes(2);
    // The group tile takes presses too, but is no button itself.
    expect(tile('group:1')).not.toHaveAttribute('role');
    fireEvent.click(screen.getByText('Uses id · 8'));
    expect(onPressTile).toHaveBeenLastCalledWith(GRAPH.nodes[2], false);

    fireEvent.mouseEnter(button);
    expect(onFocus).toHaveBeenLastCalledWith('a');
    fireEvent.mouseLeave(button);
    expect(onFocus).toHaveBeenLastCalledWith(null);
    onFocus.mockClear();
    fireEvent.click(container.querySelector('[data-zoom]')!);
    expect(onFocus).toHaveBeenCalledWith(null);
  });

  it('lights the focused path and dims the rest', () => {
    const { tile, line, container } = mount({
      focus: 'a',
      path: { nodes: new Set(['a', 'group:1']), edges: new Set(['e1']) },
    });
    expect(tile('a').firstElementChild).toHaveClass('ring-2', 'ring-primary');
    expect(tile('a').style.opacity).toBe('');
    expect(tile('login').style.opacity).toBe('0.15');
    // The lit line: the info colour, thicker, labelled, drawn last.
    expect(line('e1')).toHaveClass('text-info');
    expect(line('e1').querySelector('path')).toHaveAttribute(
      'stroke-width',
      '2.5'
    );
    expect(container.querySelector('[data-edge-label="e1"]')).toHaveTextContent(
      'item_id'
    );
    const drawn = [...container.querySelectorAll('[data-edge-id]')];
    expect(drawn[drawn.length - 1]).toBe(line('e1'));
    expect(line('auth')).toHaveAttribute('opacity', '0.08');
  });

  it('a credential link is dashed; a line into a group is labelled', () => {
    const { line, container } = mount();
    expect(line('auth').querySelector('path')).toHaveAttribute(
      'stroke-dasharray',
      '6 4'
    );
    expect(line('e1').querySelector('path')).not.toHaveAttribute(
      'stroke-dasharray'
    );
    expect(line('e1')).toHaveClass('text-muted-foreground');
    // Rounded corners on the web, and an arrowhead at the target.
    expect(line('e1').querySelector('path')?.getAttribute('d')).toContain('Q');
    expect(line('e1').querySelectorAll('path')).toHaveLength(2);
    expect(container.querySelector('[data-edge-label="e1"]')).toHaveTextContent(
      'item_id'
    );
    expect(container.querySelector('[data-edge-label="auth"]')).toBeNull();
  });

  it('has zoom and fit buttons, named by the host texts', () => {
    const view = renderWithHost(
      <FlowSurface
        graph={GRAPH}
        height={300}
        focus={null}
        path={null}
        onFocus={() => {}}
        onPressTile={() => {}}
        onToggleGroup={() => {}}
        onOpenEndpoint={() => {}}
      />,
      { texts: { flow: { zoomIn: 'Größer' } } }
    );
    const surface = view.container.querySelector('[data-zoom]')!;
    expect(surface).toHaveAttribute('data-zoom', '1');
    expect(surface).toHaveStyle({ height: '300px' });
    fireEvent.click(screen.getByRole('button', { name: 'Größer' }));
    expect(surface).toHaveAttribute('data-zoom', '1.2');
    fireEvent.click(screen.getByRole('button', { name: 'Zoom out' }));
    fireEvent.click(screen.getByRole('button', { name: 'Zoom out' }));
    expect(surface).toHaveAttribute('data-zoom', '0.833');
    expect(screen.getByRole('button', { name: 'Fit view' })).toBeEnabled();
  });

  it('has a minimap only for a drawing wider than 1100px', () => {
    const narrow = mount({ graph: { ...GRAPH, width: MINIMAP_WIDTH } });
    expect(narrow.container.querySelector('[data-graph-minimap]')).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
    narrow.unmount();

    const wide = renderWithHost(
      <FlowSurface
        graph={{ ...GRAPH, width: MINIMAP_WIDTH + 1 }}
        height={300}
        focus={null}
        path={null}
        onFocus={() => {}}
        onPressTile={() => {}}
        onToggleGroup={() => {}}
        onOpenEndpoint={() => {}}
      />,
      { texts: { flow: { minimap: 'Übersicht' } } }
    );
    const map = screen.getByRole('img', { name: 'Übersicht' });
    expect(map).toBe(wide.container.querySelector('[data-graph-minimap]'));
    // Not on phones, and a drag in it does not pan the drawing itself.
    expect(map).toHaveClass('max-sm:hidden');
    expect(map).toHaveAttribute('data-nopan');
    expect(map.querySelectorAll('[data-minimap-node]')).toHaveLength(
      GRAPH.nodes.length
    );
  });

  it('a double click zooms in at the pointer, with Shift out', () => {
    const { container, onPressTile } = mount();
    const surface = container.querySelector('[data-zoom]')!;
    expect(surface).toHaveAttribute('data-zoom', '1');
    fireEvent.doubleClick(surface);
    expect(surface).toHaveAttribute('data-zoom', '2');
    fireEvent.doubleClick(surface, { shiftKey: true });
    expect(surface).toHaveAttribute('data-zoom', '1');
    // Not on a group's row, which keeps its own presses.
    fireEvent.doubleClick(screen.getByRole('button', { name: '+2 more' }));
    expect(surface).toHaveAttribute('data-zoom', '1');
    expect(onPressTile).not.toHaveBeenCalled();
  });

  it('two fingers pinch the drawing', () => {
    const { container } = mount();
    const surface = container.querySelector('[data-zoom]')!;
    const finger = (pointerId: number, clientX: number) => ({
      pointerId,
      pointerType: 'touch',
      clientX,
      clientY: 100,
      button: 0,
    });
    fireEvent.pointerDown(surface, finger(1, 100));
    fireEvent.pointerDown(surface, finger(2, 200));
    fireEvent.pointerMove(surface, finger(2, 250));
    expect(surface).toHaveAttribute('data-zoom', '1.5');
    fireEvent.pointerUp(surface, finger(2, 250));
    fireEvent.pointerUp(surface, finger(1, 100));
  });
});
