import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import type {
  ApiDoc,
  ApiExecuteResult,
  ApiJsonSchema,
  ApiParam,
} from '@sudobility/raidr_types';
import {
  AuthBadge,
  CredentialPanel,
  MethodBadge,
  ParamField,
  ResponseView,
  SchemaTree,
  TokenGuide,
  type CredentialPanelProps,
} from '../src';
import { renderWithHost } from './render';

afterEach(() => vi.restoreAllMocks());

describe('badges', () => {
  it('AuthBadge names what the endpoint needs', () => {
    const { rerender } = renderWithHost(<AuthBadge auth='user' />);
    expect(screen.getByText('User auth')).toBeInTheDocument();
    rerender(<AuthBadge auth='api_key' />);
    expect(screen.getByText('API key')).toBeInTheDocument();
    rerender(<AuthBadge auth='none' />);
    expect(screen.getByText('No auth')).toBeInTheDocument();
  });

  it('MethodBadge shows the method in monospace', () => {
    renderWithHost(<MethodBadge method='DELETE' />);
    expect(screen.getByText('DELETE').closest('.font-mono')).not.toBeNull();
  });
});

describe('SchemaTree', () => {
  it('lists nested fields with type, required and allowed values', () => {
    const schema = {
      type: 'object',
      description: 'An order.',
      required: ['id'],
      properties: {
        id: { type: 'string', format: 'uuid', description: 'Its id.' },
        state: { type: 'string', enum: ['open', 'closed'] },
        lines: {
          type: 'array',
          items: {
            type: 'object',
            properties: { sku: { type: ['string', 'null'] } },
          },
        },
        price: { anyOf: [{ type: 'number' }, { type: 'string' }] },
      },
    } as unknown as ApiJsonSchema;
    renderWithHost(<SchemaTree schema={schema} />);
    expect(screen.getByText('An order.')).toBeInTheDocument();
    expect(screen.getByText('string (uuid)')).toBeInTheDocument();
    expect(screen.getAllByText('required')).toHaveLength(1);
    expect(screen.getByText('"open" · "closed"')).toBeInTheDocument();
    expect(screen.getByText('array of object')).toBeInTheDocument();
    expect(screen.getByText('sku')).toBeInTheDocument();
    expect(screen.getByText('string | null')).toBeInTheDocument();
    expect(screen.getByText('one of 2')).toBeInTheDocument();
    expect(screen.getByText('option 2')).toBeInTheDocument();
  });

  it('shows a schema without fields as one line', () => {
    renderWithHost(
      <SchemaTree
        schema={{ type: 'string', description: 'A name' } as ApiJsonSchema}
      />
    );
    expect(screen.getByText('string — A name')).toBeInTheDocument();
  });
});

describe('ResponseView', () => {
  const result: ApiExecuteResult = {
    method: 'GET',
    url: 'https://api.example.com/items',
    status: 200,
    statusText: 'OK',
    headers: { 'content-type': 'application/json' },
    contentType: 'application/json',
    body: '{"ok":true}',
    bodyTruncated: true,
    durationMs: 42,
  };

  it('shows status, timing, URL and body, and the headers on demand', () => {
    renderWithHost(<ResponseView result={result} />);
    expect(screen.getByText('200 OK')).toBeInTheDocument();
    expect(screen.getByText('42 ms')).toBeInTheDocument();
    expect(
      screen.getByText('GET https://api.example.com/items')
    ).toBeInTheDocument();
    expect(screen.getByText('{"ok":true}')).toBeInTheDocument();
    expect(
      screen.getByText('The body was cut off at 1 MB.')
    ).toBeInTheDocument();
    expect(screen.queryByText('content-type: application/json')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Show headers' }));
    expect(
      screen.getByText('content-type: application/json')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hide headers' }));
    expect(screen.queryByText('content-type: application/json')).toBeNull();
  });

  it('says when the body is empty', () => {
    renderWithHost(
      <ResponseView
        result={{ ...result, status: 404, body: '', bodyTruncated: false }}
      />
    );
    expect(screen.getByText('Empty body.')).toBeInTheDocument();
  });
});

describe('ParamField', () => {
  const param = (over: Partial<ApiParam>): ApiParam =>
    ({
      name: 'q',
      in: 'query',
      type: 'string',
      required: true,
      ...over,
    }) as ApiParam;

  it('text: labelled input, badges, description and change', () => {
    const onChange = vi.fn();
    renderWithHost(
      <ParamField
        param={param({ description: 'Search words', maxLength: 20 })}
        value=''
        onChange={onChange}
        error={null}
      />
    );
    const input = screen.getByLabelText(/^q/);
    expect(input).toHaveAttribute('maxlength', '20');
    fireEvent.change(input, { target: { value: 'shoes' } });
    expect(onChange).toHaveBeenCalledWith('shoes');
    expect(screen.getByText('query')).toBeInTheDocument();
    expect(screen.getByText('string')).toBeInTheDocument();
    expect(screen.getByText('Search words')).toBeInTheDocument();
  });

  it('number: bounds, step and the error as an alert', () => {
    renderWithHost(
      <ParamField
        param={param({
          name: 'limit',
          type: 'integer',
          minimum: 1,
          maximum: 50,
        })}
        value='99'
        onChange={() => {}}
        error='Must be at most 50'
      />
    );
    const input = screen.getByLabelText(/^limit/);
    expect(input).toHaveAttribute('type', 'number');
    expect(input).toHaveAttribute('min', '1');
    expect(input).toHaveAttribute('max', '50');
    expect(input).toHaveAttribute('step', '1');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Must be at most 50');
  });

  it('required boolean: a switch that writes true/false', () => {
    const onChange = vi.fn();
    renderWithHost(
      <ParamField
        param={param({ name: 'live', type: 'boolean' })}
        value='false'
        onChange={onChange}
        error={null}
      />
    );
    fireEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith('true');
  });

  it('enum: a select; a value off the list is typed', () => {
    const onChange = vi.fn();
    const sort = param({
      name: 'sort',
      type: 'enum',
      enum: ['asc', 'desc'],
      enumExhaustive: false,
      required: false,
    });
    const { unmount } = renderWithHost(
      <ParamField param={sort} value='' onChange={onChange} error={null} />
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('(not sent)');
    unmount();
    renderWithHost(
      <ParamField
        param={sort}
        value='random'
        onChange={onChange}
        error={null}
      />
    );
    expect(screen.getByDisplayValue('random')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Pick from list'));
    expect(onChange).toHaveBeenCalledWith('');
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('list and JSON bodies', () => {
    const onChange = vi.fn();
    const { unmount } = renderWithHost(
      <ParamField
        param={param({ name: 'ids', type: 'array', itemType: 'integer' })}
        value=''
        onChange={onChange}
        error={null}
      />
    );
    expect(
      screen.getByText('Separate values with commas.')
    ).toBeInTheDocument();
    expect(screen.getByText('integer[]')).toBeInTheDocument();
    unmount();
    renderWithHost(
      <ParamField
        param={param({ name: 'body', in: 'body', type: 'object' })}
        value=''
        onChange={onChange}
        error={null}
      />
    );
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '{}' } });
    expect(onChange).toHaveBeenCalledWith('{}');
  });
});

describe('TokenGuide', () => {
  it('bearer: the network tab steps, numbered', () => {
    const { container } = renderWithHost(
      <TokenGuide
        auth={{ style: 'bearer' }}
        apiHost='api.example.com'
        siteName='example.com'
      />
    );
    expect(
      screen.getByText('How to copy your token by hand')
    ).toBeInTheDocument();
    expect(container.querySelectorAll('ol > li')).toHaveLength(7);
    expect(screen.getByText('api.example.com')).toHaveClass('font-mono');
    expect(screen.getByText('Authorization: Bearer …')).toBeInTheDocument();
    expect(container).toHaveTextContent('copy everything after "Bearer"');
    expect(container).toHaveTextContent('Click "Sign in to example.com" above');
    expect(screen.getByText('F12')).toBeInTheDocument();
  });

  it('cookie: the storage steps and the cookie name', () => {
    const { container } = renderWithHost(
      <TokenGuide
        auth={{ style: 'cookie', cookieName: 'sid' }}
        apiHost='api.example.com'
        siteName='example.com'
      />
    );
    expect(container.querySelectorAll('ol > li')).toHaveLength(6);
    expect(screen.getByText('sid')).toHaveClass('font-mono');
    expect(container).toHaveTextContent(
      'open Cookies and click the example.com'
    );
  });
});

describe('CredentialPanel', () => {
  const doc = {
    apiHost: 'api.example.com',
    siteOrigins: ['https://www.example.com'],
    auth: {
      user: { style: 'bearer', loginUrl: 'https://www.example.com/login' },
      apiKey: { in: 'header', name: 'X-Key', hint: 'From your account page.' },
    },
  } as unknown as ApiDoc;
  const base: CredentialPanelProps = {
    auth: 'user',
    doc,
    extensionUrl: 'https://ext.example/raidr',
    userToken: '',
    onUserToken: () => {},
    apiKey: '',
    onApiKey: () => {},
    remember: true,
    onRemember: () => {},
    onOpenLogin: () => true,
    loginWindow: 'idle',
    extension: 'missing',
    tokenVerified: null,
  };

  it('needs nothing for a public endpoint', () => {
    renderWithHost(<CredentialPanel {...base} auth='none' />);
    expect(
      screen.getByText('This endpoint needs no credentials.')
    ).toBeInTheDocument();
  });

  it('user auth without the extension: sign-in, the extension link, the guide, the field', () => {
    const onUserToken = vi.fn();
    const onOpenLogin = vi.fn(() => true);
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    renderWithHost(
      <CredentialPanel
        {...base}
        onUserToken={onUserToken}
        onOpenLogin={onOpenLogin}
      />
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Sign in to example.com' })
    );
    expect(onOpenLogin).toHaveBeenCalledTimes(1);
    expect(open).not.toHaveBeenCalled();
    const link = screen.getByRole('link', { name: 'Get the raidr extension' });
    expect(link).toHaveAttribute('href', 'https://ext.example/raidr');
    expect(link).toHaveAttribute('target', '_blank');
    expect(
      screen.getByText('How to copy your token by hand')
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Bearer token'), {
      target: { value: '  abc  ' },
    });
    expect(onUserToken).toHaveBeenCalledWith('abc');
  });

  it('opens the site itself when the host could not', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    renderWithHost(<CredentialPanel {...base} onOpenLogin={() => false} />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Sign in to example.com' })
    );
    expect(open).toHaveBeenCalledWith(
      'https://www.example.com/login',
      '_blank',
      expect.stringContaining('noopener')
    );
  });

  it('with the extension: waits, then confirms; no guide', () => {
    const { rerender } = renderWithHost(
      <CredentialPanel {...base} extension='available' loginWindow='open' />
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'The window closes by itself when you are in.'
    );
    expect(screen.queryByText('How to copy your token by hand')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
    rerender(
      <CredentialPanel
        {...base}
        extension='available'
        loginWindow='captured'
        tokenVerified={false}
      />
    );
    expect(screen.getByText('Signed in to example.com')).toBeInTheDocument();
    expect(screen.getByText(/could not confirm it yet/)).toBeInTheDocument();
    rerender(
      <CredentialPanel {...base} extension='available' loginWindow='closed' />
    );
    expect(screen.getByText('No sign-in seen')).toBeInTheDocument();
    expect(
      screen.getByText('How to copy your token by hand')
    ).toBeInTheDocument();
  });

  it('focuses the token field when the sign-in window closes', () => {
    const { rerender } = renderWithHost(
      <CredentialPanel {...base} loginWindow='open' userToken='t' />
    );
    expect(screen.getByLabelText('Bearer token')).not.toHaveFocus();
    rerender(<CredentialPanel {...base} loginWindow='closed' userToken='t' />);
    expect(screen.getByText('Signed in?')).toBeInTheDocument();
    expect(screen.getByLabelText('Bearer token')).toHaveFocus();
    expect(screen.getByLabelText('Bearer token')).toHaveValue('t');
  });

  it('API key: hint, labelled field, remember', () => {
    const onApiKey = vi.fn();
    const onRemember = vi.fn();
    renderWithHost(
      <CredentialPanel
        {...base}
        auth='api_key'
        onApiKey={onApiKey}
        onRemember={onRemember}
      />
    );
    expect(screen.getByText('From your account page.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('API key (header "X-Key")'), {
      target: { value: ' k1 ' },
    });
    expect(onApiKey).toHaveBeenCalledWith('k1');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onRemember).toHaveBeenCalledWith(false);
    expect(screen.getByText(/Kept on this device only/)).toBeInTheDocument();
  });
});
