/**
 * The flow map's looks, apart from its drawing: tile colours, a group
 * tile's rows and how a line looks.
 */
import {
  GROUP_PREVIEW_ROWS,
  type FlowEdge,
  type FlowGroupMember,
  type FlowNode,
} from '@sudobility/raidr_lib';

/** The tiles and lines lit while a tile is focused (raidr_lib's `flowPath`). */
export interface FlowPath {
  nodes: Set<string>;
  edges: Set<string>;
}

/** Border, fill and text of a tile, by kind: theme colours, dark mode included. */
export const TILE_TONE: Record<FlowNode['kind'], string> = {
  endpoint: 'border-border bg-card text-foreground',
  external: 'border-warning bg-warning/10 text-foreground',
  login: 'border-success bg-success/10 text-foreground',
  group: 'border-info bg-info/10 text-foreground',
};

/**
 * Members' paths without the segments they all share, so rows show what
 * tells them apart: `/v2/accounts/{accountId}/withdrawals/{id}/docs` →
 * `…/{id}/docs`.
 */
export function distinctPaths(paths: string[]): string[] {
  const split = paths.map(p => p.split('/'));
  const shortest = Math.min(...split.map(s => s.length));
  let shared = 0;
  while (
    shared < shortest - 1 &&
    split.every(s => s[shared] === split[0]?.[shared])
  ) {
    shared++;
  }
  if (shared <= 1 || paths.length < 2) return paths;
  return split.map(s => `…/${s.slice(shared).join('/')}`);
}

export interface FlowGroupRow {
  member: FlowGroupMember;
  /** The member's path, shortened to what tells it from the others. */
  path: string;
}

/** The rows a group tile shows, and how many members it leaves out. */
export function groupRows(node: FlowNode): {
  rows: FlowGroupRow[];
  total: number;
  more: number;
} {
  const members = node.members ?? [];
  const paths = distinctPaths(
    members.map(m => m.detail.slice(m.method.length + 1))
  );
  const shown = node.expanded ? members : members.slice(0, GROUP_PREVIEW_ROWS);
  return {
    rows: shown.map((member, i) => ({
      member,
      path: paths[i] ?? member.detail,
    })),
    total: members.length,
    more: members.length - shown.length,
  };
}

export interface EdgeLook {
  lit: boolean;
  /** Shown on a lit line and on a line into a group tile. */
  label: string | undefined;
  width: number;
  opacity: number;
  /** A credential link. */
  dashed: boolean;
}

/** How a line is drawn, given the lit path (null: nothing focused). */
export function edgeLook(edge: FlowEdge, path: FlowPath | null): EdgeLook {
  const lit = !!path && path.edges.has(edge.id);
  const dim = !!path && !lit;
  const intoGroup = edge.target.startsWith('group:');
  const label =
    edge.label && (lit || intoGroup)
      ? edge.count > 1
        ? `${edge.label} ×${edge.count}`
        : edge.label
      : undefined;
  return {
    lit,
    label,
    width: lit ? 2.5 : edge.evidence === 'observed' ? 1.75 : 1.25,
    opacity: dim
      ? 0.08
      : edge.back
        ? 0.3
        : edge.evidence === 'observed' || lit
          ? 1
          : 0.55,
    dashed: edge.kind === 'auth',
  };
}
