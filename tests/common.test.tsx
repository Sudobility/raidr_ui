import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import {
  CopyBlock,
  EmptyState,
  ErrorState,
  Loading,
  Markdown,
  Pagination,
  SearchBar,
  Section,
  SignInPrompt,
} from '../src';
import { nativeText } from '../src/common/Markdown';
import { renderWithHost } from './render';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('page states', () => {
  it('Loading is a status with a spinner', () => {
    renderWithHost(<Loading label='Fetching' />);
    expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
    expect(screen.getByText('Fetching')).toBeInTheDocument();
  });

  it('EmptyState shows its title and description', () => {
    renderWithHost(<EmptyState title='Nothing' description='Try later' />);
    expect(screen.getByText('Nothing')).toBeInTheDocument();
    expect(screen.getByText('Try later')).toBeInTheDocument();
  });

  it('ErrorState is an alert that says the API failed', () => {
    renderWithHost(<ErrorState error={new Error('HTTP 0: Network Error')} />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Could not load this from the raidr API');
    expect(alert).toHaveTextContent('HTTP 0: Network Error');
  });
});

describe('SearchBar', () => {
  it('calls onSearch 300 ms after typing stops', () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    renderWithHost(
      <SearchBar search='' onSearch={onSearch} placeholder='Search sites' />
    );
    const input = screen.getByLabelText('Search sites');
    fireEvent.change(input, { target: { value: 'sho' } });
    fireEvent.change(input, { target: { value: 'shop' } });
    act(() => vi.advanceTimersByTime(299));
    expect(onSearch).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('shop');
  });
});

describe('Pagination', () => {
  const base = {
    page: 1,
    pageCount: 3,
    totalCount: 25,
    hasNextPage: true,
    hasPreviousPage: true,
  };

  it('summarises and pages both ways', () => {
    const onPage = vi.fn();
    renderWithHost(<Pagination {...base} onPage={onPage} />);
    expect(screen.getByText('25 results · page 2 of 3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPage.mock.calls).toEqual([[0], [2]]);
  });

  it('disables a direction with no page and hides when empty', () => {
    const { rerender } = renderWithHost(
      <Pagination
        {...base}
        page={0}
        hasPreviousPage={false}
        onPage={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    rerender(<Pagination {...base} totalCount={0} onPage={() => {}} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('SignInPrompt', () => {
  it('uses the manifest wording by default and starts sign-in', () => {
    const onSignIn = vi.fn();
    renderWithHost(<SignInPrompt onSignIn={onSignIn} />);
    expect(
      screen.getByRole('heading', {
        name: 'Sign in to see the full API manifest',
      })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSignIn).toHaveBeenCalledTimes(1);
    expect(onSignIn).toHaveBeenCalledWith();
  });

  it('takes a page its own title and description', () => {
    renderWithHost(
      <SignInPrompt title='Mine' description='Because' onSignIn={() => {}} />
    );
    expect(screen.getByRole('heading', { name: 'Mine' })).toBeInTheDocument();
    expect(screen.getByText('Because')).toBeInTheDocument();
  });
});

describe('Section', () => {
  it('is a section with the spacing and a constrained container', () => {
    const { container } = renderWithHost(
      <Section spacing='lg' className='bg-muted'>
        inner
      </Section>
    );
    const section = container.querySelector('section');
    expect(section).toHaveClass('py-12', 'bg-muted');
    expect(section?.firstElementChild).toHaveClass('max-w-7xl', 'mx-auto');
    expect(section).toHaveTextContent('inner');
  });
});

describe('CopyBlock', () => {
  it('without a title shows the code and no copy button', () => {
    const { container } = renderWithHost(
      <CopyBlock code={'line 1\n  line 2'} language='json' className='mt-4' />
    );
    // White space is kept: a `pre`, in the page's monospace font.
    const code = screen.getByText(/line 1/);
    expect(code.tagName).toBe('CODE');
    expect(code.textContent).toBe('line 1\n  line 2');
    expect(code.parentElement?.tagName).toBe('PRE');
    expect(code.parentElement).toHaveClass('language-json');
    expect(container.firstElementChild).toHaveClass('my-2', 'mt-4');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('an empty string is an empty block, not a message', () => {
    const { container } = renderWithHost(<CopyBlock code='' />);
    expect(container.querySelector('pre code')).toBeEmptyDOMElement();
    expect(container).toHaveTextContent('');
  });

  it('with a title copies the code and shows the host icons', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    renderWithHost(<CopyBlock code='curl x' title='Fetch the manual' />, {
      icons: {
        copy: ({ className }) => (
          <i data-testid='host-copy' className={className} />
        ),
        copied: ({ className }) => (
          <i data-testid='host-copied' className={className} />
        ),
      },
    });
    expect(screen.getByText('Fetch the manual')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Copy code' });
    expect(button).toHaveAttribute('title', 'Copy code');
    expect(screen.getByTestId('host-copy')).toHaveClass('h-4', 'w-4');
    await act(async () => {
      fireEvent.click(button);
    });
    expect(writeText).toHaveBeenCalledWith('curl x');
    // The check mark, for two seconds.
    expect(screen.getByTestId('host-copied')).toHaveClass('text-success');
    expect(screen.queryByTestId('host-copy')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('host-copy')).toBeInTheDocument();
  });
});

const DOC = `# Title

Some **bold** text with \`code\` and a [link](https://example.com).

- one
- two

1. first
2. second

| A | B |
| - | - |
| 1 | 2 |

\`\`\`
npm i x
\`\`\`
`;

describe('Markdown', () => {
  it('renders HTML elements on the web, GFM tables included', () => {
    const { container } = renderWithHost(<Markdown>{DOC}</Markdown>);
    expect(container.querySelector('.skill-markdown')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Title'
    );
    expect(container.querySelectorAll('li')).toHaveLength(4);
    expect(container.querySelector('table td')).toHaveTextContent('1');
    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute(
      'href',
      'https://example.com'
    );
    expect(container.querySelector('pre code')).toHaveTextContent('npm i x');
  });

  it('draws the same document with components (React Native)', () => {
    const { container } = renderWithHost(<Markdown native>{DOC}</Markdown>);
    // No HTML block elements: every piece is a contract component.
    expect(container.querySelector('h1, ul, ol, li, table, pre')).toBeNull();
    expect(screen.getByRole('heading')).toHaveTextContent('Title');
    expect(screen.getByText('bold')).toHaveClass('font-bold');
    expect(screen.getByText('code')).toHaveClass('font-mono');
    expect(screen.getAllByText('•')).toHaveLength(2);
    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('2.')).toBeInTheDocument();
    expect(screen.getByText('second')).toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('npm i x')).toHaveClass('font-mono');
    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute(
      'href',
      'https://example.com'
    );
  });
});

describe('nativeText', () => {
  const text = (value: string) => ({ type: 'text', value });
  const el = (tagName: string, children: unknown[]) => ({
    type: 'element',
    tagName,
    properties: {},
    children,
  });

  it('drops line breaks between blocks and wraps loose text in a span', () => {
    const tree = {
      type: 'root',
      children: [
        text('\n'),
        el('ul', [
          text('\n'),
          el('li', [text('one '), el('strong', [text('two')])]),
          text('\n'),
          el('li', [text('\n'), el('p', [text('para')]), text('\n')]),
        ]),
        text('\n'),
      ],
    };
    nativeText()(tree);
    expect(tree.children).toHaveLength(1);
    const list = tree.children[0] as ReturnType<typeof el>;
    expect(list.children).toHaveLength(2);
    const [tight, loose] = list.children as Array<ReturnType<typeof el>>;
    expect(tight.children).toHaveLength(1);
    expect((tight.children[0] as ReturnType<typeof el>).tagName).toBe('span');
    expect((tight.children[0] as ReturnType<typeof el>).children).toHaveLength(
      2
    );
    expect(loose.children).toHaveLength(1);
    expect((loose.children[0] as ReturnType<typeof el>).tagName).toBe('p');
  });
});
