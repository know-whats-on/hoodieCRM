import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { STORAGE_KEY } from './demoStore';

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Black Diamondz Intelligence Platform app', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the standalone command centre at root', () => {
    renderApp('/');

    expect(screen.getAllByText('Black Diamondz Intelligence Platform')[0]).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Command Centre' })).toBeInTheDocument();
    expect(screen.getByAltText('Black Diamondz')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /About/i })).toBeInTheDocument();
    expect(screen.getByText(/A plain-English guide to how this CRM connects clients/i)).toBeInTheDocument();
    expect(screen.getByText(/pairs buyers with suitable homes using visible reasons/i)).toBeInTheDocument();
    expect(screen.getByText('Featured homes in Australia')).toBeInTheDocument();
    expect(screen.getByText('13 Queens Avenue')).toBeInTheDocument();
    expect(screen.queryByText('/agents')).not.toBeInTheDocument();
  });

  it('renders the dedicated layperson About page', () => {
    renderApp('/about');

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByText(/A private-office command system for luxury client, property, and deal intelligence/i)).toBeInTheDocument();
    expect(screen.getByText(/uses visible reason chips such as suburb fit/i)).toBeInTheDocument();
    expect(screen.getByText(/Website CMS syncs, external sends, exports, and connector actions are local demo simulations/i)).toBeInTheDocument();
  });

  it('runs the matching engine draft flow through approval queue', () => {
    renderApp('/matching-engine');

    expect(screen.getByRole('heading', { name: 'Matching Engine' })).toBeInTheDocument();
    expect(screen.getByText('Adrian Solis')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Draft outreach/i })[0]);

    expect(screen.getByText('Live AI Run')).toBeInTheDocument();
    expect(screen.getByText('Reading client profile')).toBeInTheDocument();
    return waitFor(() => {
      expect(screen.getAllByText(/Suggested private briefing/i)[0]).toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: /Approve/i })[0]).toBeInTheDocument();
    });
  });

  it('simulates outreach drafts for all clients without sending externally', async () => {
    renderApp('/matching-engine');

    fireEvent.click(screen.getByRole('button', { name: /Simulate all-client outreach/i }));

    expect(screen.getByText('Simulating all-client outreach')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/Draft for Aurelia Chen/i)).toBeInTheDocument();
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
      const newDrafts = stored.approvals.filter((approval: { createdAt: string }) => approval.createdAt === 'Just now');
      const draftAuditLogs = stored.auditLogs.filter((log: { action: string }) => log.action === 'ai_draft_created');

      expect(newDrafts.length).toBeGreaterThanOrEqual(20);
      expect(draftAuditLogs.length).toBeGreaterThanOrEqual(20);
      expect(JSON.stringify(stored).toLowerCase()).not.toContain('auto-send');
    });
  });

  it('shows privacy guardrails and audit logs', () => {
    renderApp('/privacy-compliance');

    expect(screen.getByRole('heading', { name: 'Privacy & Compliance' })).toBeInTheDocument();
    expect(screen.getByText('No hidden buyer or lead scoring.')).toBeInTheDocument();
    expect(screen.getByText('No autonomous outbound AI.')).toBeInTheDocument();
    expect(screen.getByText(/workspace_seeded/i)).toBeInTheDocument();
  });

  it('renders the website inventory table with key listing rows', () => {
    renderApp('/property-inventory');

    expect(screen.getByRole('heading', { name: 'Property Inventory' })).toBeInTheDocument();
    expect(screen.getByText('13 Queens Avenue, Vaucluse')).toBeInTheDocument();
    expect(screen.getAllByText('Expressions of Interest closing 4th June').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('61C/2 Watermans Quay, Barangaroo')).toBeInTheDocument();
    expect(screen.getByText('BDZ-1329')).toBeInTheDocument();
  });

  it('runs website CMS sync and opens Club Diamondz concierge lanes', async () => {
    const integrations = renderApp('/integrations');

    fireEvent.click(screen.getAllByRole('button', { name: /Sync now/i })[0]);
    expect(screen.getByText('Reading Black Diamondz Website CMS')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/website_cms_sync_simulated/i)).toBeInTheDocument();
    });

    integrations.unmount();
    renderApp('/concierge');
    expect(screen.getAllByText('Access')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Network')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Events')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Lifestyle')[0]).toBeInTheDocument();
  });

  it('makes command centre metrics navigate to their relevant work areas', () => {
    const cases = [
      [/Club Diamondz access requests/i, 'Concierge'],
      [/Featured inventory value/i, 'Property Inventory'],
      [/Off-market matches/i, 'Matching Engine'],
      [/AI approvals pending/i, 'Approval Queue'],
      [/Concierge completion/i, 'Concierge'],
      [/Campaign conversion/i, 'Campaigns'],
      [/Average response time/i, 'Conversations'],
      [/Audit coverage/i, 'Privacy & Compliance'],
    ] as const;

    for (const [metric, expectedHeading] of cases) {
      const view = renderApp('/command-centre');

      fireEvent.click(screen.getByRole('button', { name: metric }));
      expect(screen.getByRole('heading', { name: expectedHeading })).toBeInTheDocument();

      view.unmount();
      window.localStorage.clear();
    }
  });

  it('runs report export through the live AI panel before creating an audit log', async () => {
    renderApp('/reports');

    fireEvent.click(screen.getByRole('button', { name: /Export report/i }));
    expect(screen.getByText('Live AI Run')).toBeInTheDocument();
    expect(screen.getByText('Aggregating private-office signals')).toBeInTheDocument();

    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
      expect(stored.auditLogs.some((log: { action: string; objectType: string }) => log.action === 'simulated_export_created' && log.objectType === 'report')).toBe(true);
    });
  });

  it('does not expose a legacy /agents flow', () => {
    renderApp('/agents');

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByText(/does not include a \/agents flow/i)).toBeInTheDocument();
  });

  it('can reset the fictional demo workspace from settings', () => {
    renderApp('/settings');

    fireEvent.click(screen.getByRole('button', { name: /Reset demo workspace/i }));
    expect(screen.getByRole('heading', { name: 'Command Centre' })).toBeInTheDocument();
  });
});
