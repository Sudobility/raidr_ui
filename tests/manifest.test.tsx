import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import type { ApiManifestTool } from '@sudobility/raidr_types';
import { ConnectDocs, ToolsTable } from '../src';
import { renderWithHost } from './render';

const tool = (over: Record<string, unknown>): ApiManifestTool =>
  ({
    name: 'list_items',
    description: 'Lists the items.',
    inputSchema: {
      type: 'object',
      properties: { limit: { type: 'integer' }, q: { type: 'string' } },
      required: ['q'],
    },
    request: {
      method: 'GET',
      pathTemplate: '/items',
      query: { limit: 'limit', q: 'q' },
    },
    ...over,
  }) as unknown as ApiManifestTool;

describe('ToolsTable', () => {
  it('says so when the manifest has no tools', () => {
    renderWithHost(<ToolsTable tools={[]} />);
    expect(screen.getByText('This manifest has no tools.')).toBeInTheDocument();
  });

  it('lists each tool with its request, inputs and description', () => {
    renderWithHost(
      <ToolsTable
        tools={[
          tool({}),
          tool({
            name: 'delete_item',
            description: 'Deletes one.',
            request: { method: 'DELETE', pathTemplate: '/items/{id}' },
            inputSchema: { type: 'object', properties: {} },
          }),
        ]}
      />
    );
    for (const header of ['Tool', 'Request', 'Inputs', 'Description']) {
      expect(screen.getByText(header)).toBeInTheDocument();
    }
    expect(screen.getByText('list_items')).toHaveClass('font-mono');
    expect(screen.getByText('Lists the items.')).toBeInTheDocument();
    expect(screen.getByText(/GET/)).toBeInTheDocument();
    expect(screen.getByText(/^q: string/)).toBeInTheDocument();
    expect(screen.getByText(/^limit\?: integer/)).toBeInTheDocument();
    // A tool that changes data is marked; one with no inputs shows a dash.
    expect(screen.getAllByText('mutates')).toHaveLength(1);
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});

const CONNECT = {
  manualUrl: 'https://api.raidr.app/manual/shop.example.com',
  fetchHeaders: {},
  curl: 'curl -H "Authorization: Bearer KEY" https://api.raidr.app/manual',
  clientConfig: '{"manual":"x"}',
  credentialVar: 'SHOP_TOKEN',
};

describe('ConnectDocs', () => {
  const props = {
    connect: CONNECT,
    needsSiteToken: true,
    onApiKeyChange: () => {},
    onSiteTokenChange: () => {},
    apiKeysPath: '/dashboard',
  };

  it('shows the manual URL, the snippets and the credential variable', () => {
    renderWithHost(<ConnectDocs {...props} />);
    expect(screen.getByText(CONNECT.manualUrl)).toBeInTheDocument();
    expect(screen.getByText('UTCP manual URL')).toBeInTheDocument();
    expect(screen.getByText(CONNECT.curl)).toBeInTheDocument();
    expect(screen.getByText(CONNECT.clientConfig)).toBeInTheDocument();
    expect(
      screen.getByText(/Set the SHOP_TOKEN variable in your UTCP client/)
    ).toBeInTheDocument();
  });

  it('lifts both inputs to the page as they are typed', () => {
    const onApiKeyChange = vi.fn();
    const onSiteTokenChange = vi.fn();
    renderWithHost(
      <ConnectDocs
        {...props}
        onApiKeyChange={onApiKeyChange}
        onSiteTokenChange={onSiteTokenChange}
      />
    );
    fireEvent.change(screen.getByLabelText('Your raidr API key'), {
      target: { value: 'raidr_abc' },
    });
    fireEvent.change(screen.getByLabelText('Your site token'), {
      target: { value: 'tok' },
    });
    expect(onApiKeyChange).toHaveBeenCalledWith('raidr_abc');
    expect(onSiteTokenChange).toHaveBeenCalledWith('tok');
    expect(screen.getByLabelText('Your raidr API key')).toHaveAttribute(
      'type',
      'password'
    );
  });

  it('has no site token field when the API needs none', () => {
    renderWithHost(
      <ConnectDocs
        {...props}
        needsSiteToken={false}
        connect={{ ...CONNECT, credentialVar: null }}
      />
    );
    expect(screen.queryByLabelText('Your site token')).toBeNull();
    expect(
      screen.getByText('This API needs no site token.')
    ).toBeInTheDocument();
    expect(screen.queryByText(/variable in your UTCP client/)).toBeNull();
  });
});
