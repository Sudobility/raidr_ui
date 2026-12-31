import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import {
  ConnectDocs,
  DEFAULT_RAIDR_TEXTS,
  ErrorState,
  fill,
  mergeTexts,
  plural,
  siteNameOf,
} from '../src';
import { renderWithHost } from './render';

const CONNECT = {
  manualUrl: 'https://api.raidr.app/manual/x',
  fetchHeaders: {},
  curl: 'curl https://api.raidr.app/manual/x',
  clientConfig: '{}',
  credentialVar: null,
};

describe('host', () => {
  it('uses the English defaults without a provider value', () => {
    renderWithHost(<ErrorState error={new Error('boom')} />);
    expect(
      screen.getByText(DEFAULT_RAIDR_TEXTS.pageState.errorTitle)
    ).toBeInTheDocument();
  });

  it('takes text overrides per group and keeps the rest', () => {
    renderWithHost(<ErrorState error={new Error('boom')} />, {
      texts: { pageState: { errorTitle: 'Kaputt' } },
    });
    expect(screen.getByText('Kaputt')).toBeInTheDocument();
    expect(
      screen.getByText(DEFAULT_RAIDR_TEXTS.pageState.errorDescription)
    ).toBeInTheDocument();
  });

  it('links with the host href and navigates with the host navigate', () => {
    const navigate = vi.fn();
    renderWithHost(
      <ConnectDocs
        connect={CONNECT}
        needsSiteToken
        onApiKeyChange={() => {}}
        onSiteTokenChange={() => {}}
        apiKeysPath='/dashboard'
      />,
      { href: path => `/en${path}`, navigate }
    );
    const link = screen.getByRole('link', { name: 'Create an API key' });
    expect(link).toHaveAttribute('href', '/en/dashboard');
    fireEvent.click(link);
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });
});

describe('texts', () => {
  it('fills placeholders and picks plural forms', () => {
    expect(fill('Sign in to {site}', { site: 'x.com' })).toBe(
      'Sign in to x.com'
    );
    expect(plural(1, '{count} row', '{count} rows')).toBe('1 row');
    expect(plural(3, '{count} row', '{count} rows')).toBe('3 rows');
  });

  it('merges overrides group by group', () => {
    const merged = mergeTexts({ flow: { less: 'Weniger' } });
    expect(merged.flow.less).toBe('Weniger');
    expect(merged.flow.empty).toBe(DEFAULT_RAIDR_TEXTS.flow.empty);
    expect(merged.param).toBe(DEFAULT_RAIDR_TEXTS.param);
  });
});

describe('siteNameOf', () => {
  it('is the host without www, or the fallback', () => {
    expect(siteNameOf('https://www.Example.com/login?x=1', 'api')).toBe(
      'example.com'
    );
    expect(siteNameOf('https://user@shop.example.com:8443/a', 'api')).toBe(
      'shop.example.com'
    );
    expect(siteNameOf('not a url', 'api.example.com')).toBe('api.example.com');
  });
});
