/**
 * SKILL.md renderer: `react-markdown` with GitHub's extensions on every
 * platform.
 *
 * On the web the parsed document becomes HTML elements, styled by the host
 * app's `.skill-markdown` rules (its `index.css`). React Native has no HTML
 * elements and no stylesheet cascade, so there each element is mapped to a
 * component of `@sudobility/ui/components` carrying the same look as class
 * names (`NATIVE_COMPONENTS`), after `nativeText` has put every piece of
 * text inside a text element. `native` forces that mapping (tests).
 */
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  type ReactElement,
  type ReactNode,
} from 'react';
import { UI_PLATFORM } from '@sudobility/ui';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Box, Divider, ScrollArea, Text, cn } from '@sudobility/ui/components';

export interface MarkdownProps {
  children: string;
  /** Draw with components instead of HTML elements. Default: off the web. */
  native?: boolean;
}

export function Markdown({
  children,
  native = UI_PLATFORM !== 'web',
}: MarkdownProps) {
  return (
    <Box className='skill-markdown min-w-0 break-words'>
      {native ? (
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[nativeText]}
          components={NATIVE_COMPONENTS}
        >
          {children}
        </ReactMarkdown>
      ) : (
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
      )}
    </Box>
  );
}

/** The part of a hast node this file reads. */
interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

/** Elements that hold other blocks: loose text between them is dropped. */
const BLOCK_ONLY = new Set(['ul', 'ol', 'table', 'thead', 'tbody', 'tr']);
/** Elements that hold blocks or text: their text is gathered into runs. */
const MIXED = new Set(['li', 'td', 'th', 'blockquote']);
const INLINE = new Set([
  'a',
  'br',
  'code',
  'del',
  'em',
  'img',
  'input',
  'strong',
  'sub',
  'sup',
]);

const isBlank = (node: HastNode) =>
  node.type === 'text' && !(node.value ?? '').trim();
const isInline = (node: HastNode) =>
  node.type === 'text' ||
  (node.type === 'element' && INLINE.has(node.tagName ?? ''));

/**
 * A rehype plugin for React Native, where text may only sit inside a text
 * element: drops the line breaks between blocks and wraps the text and
 * inline elements of a list item, table cell or quote in a `span` (drawn as
 * a text block).
 */
export function nativeText() {
  const visit = (node: HastNode) => {
    if (!node.children) return;
    const tag = node.type === 'root' ? 'root' : (node.tagName ?? '');
    if (tag === 'root' || BLOCK_ONLY.has(tag)) {
      node.children = node.children.filter(child => !isBlank(child));
    } else if (MIXED.has(tag)) {
      const out: HastNode[] = [];
      let run: HastNode[] = [];
      const flush = () => {
        if (run.some(child => !isBlank(child))) {
          out.push({
            type: 'element',
            tagName: 'span',
            properties: {},
            children: run,
          });
        }
        run = [];
      };
      for (const child of node.children) {
        if (isInline(child)) run.push(child);
        else {
          flush();
          out.push(child);
        }
      }
      flush();
      node.children = out;
    }
    node.children.forEach(visit);
  };
  return (tree: unknown) => visit(tree as HastNode);
}

type Size = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
interface Tone {
  size: Size;
  color: 'default' | 'muted';
}
/** What an inline piece inherits from its block (CSS would cascade it). */
const ToneContext = createContext<Tone>({ size: 'base', color: 'default' });

function Block({
  size,
  weight,
  className,
  role,
  children,
}: {
  size?: Size;
  weight?: 'normal' | 'medium' | 'semibold';
  className?: string;
  role?: 'heading';
  children?: ReactNode;
}) {
  const tone = useContext(ToneContext);
  const next = { ...tone, size: size ?? tone.size };
  return (
    <ToneContext.Provider value={next}>
      <Text
        size={next.size}
        color={next.color}
        {...(weight ? { weight } : {})}
        {...(role ? { role } : {})}
        className={className}
      >
        {children}
      </Text>
    </ToneContext.Provider>
  );
}

function Inline({
  weight,
  className,
  children,
}: {
  weight?: 'bold';
  className?: string;
  children?: ReactNode;
}) {
  const tone = useContext(ToneContext);
  return (
    <Text
      as='span'
      size={tone.size}
      color={tone.color}
      {...(weight ? { weight } : {})}
      className={className}
    >
      {children}
    </Text>
  );
}

/** The plain text of rendered children (a code block's content). */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return `${node}`;
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node)) {
    return textOf((node.props as { children?: ReactNode }).children);
  }
  return '';
}

/** A list: hands each item its marker (`•`, or its number). */
function ListBox({
  ordered,
  start = 1,
  children,
}: {
  ordered: boolean;
  start?: number;
  children?: ReactNode;
}) {
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <Box role='list' className='my-2 pl-2'>
      {items.map((item, index) =>
        cloneElement(item as ReactElement<{ marker?: string }>, {
          marker: ordered ? `${start + index}.` : '•',
        })
      )}
    </Box>
  );
}

function ListRow({
  marker = '•',
  children,
}: {
  marker?: string;
  children?: ReactNode;
}) {
  return (
    <Box role='listitem' className='my-1 flex flex-row'>
      <Text color='muted' className='mr-2 w-5'>
        {marker}
      </Text>
      <Box className='min-w-0 flex-1'>{children}</Box>
    </Box>
  );
}

function Cell({ head, children }: { head?: boolean; children?: ReactNode }) {
  return (
    <ToneContext.Provider value={{ size: 'sm', color: 'default' }}>
      <Box
        role={head ? 'columnheader' : 'cell'}
        className={cn(
          'w-44 border border-border px-2 py-1',
          head && 'bg-muted'
        )}
      >
        {children}
      </Box>
    </ToneContext.Provider>
  );
}

const heading =
  (size: Size, weight: 'medium' | 'semibold', className: string) =>
  ({ children }: { children?: ReactNode }) => (
    <Block size={size} weight={weight} role='heading' className={className}>
      {children}
    </Block>
  );

/** The `.skill-markdown` rules of the web apps, as components. */
const NATIVE_COMPONENTS: Components = {
  h1: heading('2xl', 'semibold', 'mb-3 mt-6'),
  h2: heading('xl', 'semibold', 'mb-2 mt-6'),
  h3: heading('lg', 'medium', 'mb-2 mt-4'),
  h4: heading('base', 'semibold', 'mb-2 mt-4'),
  h5: heading('base', 'medium', 'mb-2 mt-4'),
  h6: heading('sm', 'medium', 'mb-2 mt-4'),
  p: ({ children }) => (
    <Block className='my-2 leading-relaxed'>{children}</Block>
  ),
  span: ({ children }) => <Block className='leading-relaxed'>{children}</Block>,
  strong: ({ children }) => <Inline weight='bold'>{children}</Inline>,
  em: ({ children }) => <Inline className='italic'>{children}</Inline>,
  del: ({ children }) => <Inline className='line-through'>{children}</Inline>,
  br: () => <Inline>{'\n'}</Inline>,
  a: ({ href, children }) => (
    <Text bare as='span' href={href ?? ''} className='text-primary underline'>
      {children}
    </Text>
  ),
  img: ({ alt }) => <Inline>{alt ?? ''}</Inline>,
  input: ({ checked }) => <Inline>{checked ? '☑ ' : '☐ '}</Inline>,
  code: ({ children }) => (
    <Text
      as='span'
      size='sm'
      className='rounded bg-muted px-1 py-0.5 font-mono'
    >
      {children}
    </Text>
  ),
  pre: ({ children }) => (
    <Box className='my-3 rounded-lg bg-muted p-4'>
      <ScrollArea direction='horizontal'>
        <Text size='sm' selectable className='font-mono'>
          {textOf(children).replace(/\n$/, '')}
        </Text>
      </ScrollArea>
    </Box>
  ),
  ul: ({ children }) => <ListBox ordered={false}>{children}</ListBox>,
  ol: ({ children, start }) => (
    <ListBox ordered start={start ?? 1}>
      {children}
    </ListBox>
  ),
  li: ({ children, ...rest }) => (
    <ListRow marker={(rest as { marker?: string }).marker}>{children}</ListRow>
  ),
  blockquote: ({ children }) => (
    <ToneContext.Provider value={{ size: 'base', color: 'muted' }}>
      <Box className='my-3 border-l-4 border-border pl-4'>{children}</Box>
    </ToneContext.Provider>
  ),
  hr: () => <Divider />,
  table: ({ children }) => (
    <ScrollArea direction='horizontal' className='my-3'>
      <Box role='table'>{children}</Box>
    </ScrollArea>
  ),
  thead: ({ children }) => <Box role='rowgroup'>{children}</Box>,
  tbody: ({ children }) => <Box role='rowgroup'>{children}</Box>,
  tr: ({ children }) => (
    <Box role='row' className='flex flex-row'>
      {children}
    </Box>
  ),
  th: ({ children }) => <Cell head>{children}</Cell>,
  td: ({ children }) => <Cell>{children}</Cell>,
};
