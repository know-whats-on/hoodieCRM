import { describe, expect, it, beforeEach } from 'vitest';
import {
  STORAGE_KEY,
  addApproval,
  audit,
  createInitialState,
  loadState,
  resetState,
  saveState,
  simulateExport,
  simulateAllClientOutreach,
  simulateSend,
  simulateWebsiteSync,
  updateApproval,
} from './demoStore';

describe('Black Diamondz demo store', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds the required fictional luxury CRM data volumes', () => {
    const state = createInitialState();

    expect(state.workspace.product).toBe('Black Diamondz Intelligence Platform');
    expect(state.workspace.organisation).toBe('Black Diamondz Group');
    expect(state.clients).toHaveLength(20);
    expect(state.leads).toHaveLength(15);
    expect(state.properties).toHaveLength(25);
    expect(state.websiteSnapshot.source).toBe('Black Diamondz Website CMS');
    expect(state.websiteSnapshot.featuredTitle).toBe('Featured Homes in Australia');
    expect(state.propertyMedia.length).toBeGreaterThanOrEqual(20);
    expect(state.clubEnquiries.map((enquiry) => enquiry.lane)).toEqual(expect.arrayContaining(['Access', 'Network', 'Events', 'Lifestyle']));
    expect(state.properties.map((property) => property.displayAddress)).toEqual(expect.arrayContaining(['13 Queens Avenue', '61C/2 Watermans Quay', '2620-2622 Virginia Drive']));
    expect(state.properties.map((property) => property.name)).toEqual(expect.arrayContaining(['A Rare Generational Estate', 'Rare North-Facing Triple Lot: The Ultimate Deep Waterfront Estate', 'Beachside Bliss', 'A Once-In-A-Generation Opportunity In Chiswick']));
    expect(state.developerProjects).toHaveLength(10);
    expect(state.deals).toHaveLength(10);
    expect(state.concierge).toHaveLength(12);
    expect(state.partners).toHaveLength(8);
    expect(state.conversations.length).toBeGreaterThanOrEqual(40);
    expect(state.approvals.length).toBeGreaterThanOrEqual(30);
    expect(state.metrics.length).toBeGreaterThanOrEqual(10);
    expect(state.clients.every((client) => client.isFictional)).toBe(true);
    expect(state.properties.every((property) => property.isFictional)).toBe(true);
  });

  it('persists and resets local workspace state', () => {
    const state = createInitialState();
    saveState({ ...state, selectedClientId: 'C010' });

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();
    expect(loadState().selectedClientId).toBe('C010');
    expect(resetState().selectedClientId).toBe('C001');
  });

  it('falls back to fresh website-aligned seed data when stored state is from an old schema', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        selectedClientId: 'C010',
        properties: [{ id: 'P-LEGACY', name: 'Legacy record without website media' }],
      }),
    );

    const state = loadState();

    expect(state.selectedClientId).toBe('C001');
    expect(state.websiteSnapshot.featuredTitle).toBe('Featured Homes in Australia');
    expect(state.properties[0].heroImage).toContain('/site-assets/');
  });

  it('audit logs consequential demo actions', () => {
    let state = createInitialState();
    state = audit(state, 'deal_stage_changed', 'deal', 'DP001');
    state = simulateSend(state, 'conversation', 'TH-001');
    state = simulateExport(state, 'report', 'executive');
    state = simulateWebsiteSync(state);

    expect(state.auditLogs.map((log) => log.action)).toEqual(
      expect.arrayContaining(['deal_stage_changed', 'simulated_external_send', 'simulated_export_created', 'website_cms_sync_simulated']),
    );
    expect(state.siteSyncLog[0].action).toBe('website_cms_sync_simulated');
  });

  it('creates one approval-held outreach draft per client for the all-client demo simulation', () => {
    const state = simulateAllClientOutreach(createInitialState());
    const newDrafts = state.approvals.filter((approval) => approval.createdAt === 'Just now');
    const newDraftAuditLogs = state.auditLogs.filter((log) => log.action === 'ai_draft_created');

    expect(newDrafts).toHaveLength(20);
    expect(newDraftAuditLogs.length).toBeGreaterThanOrEqual(20);
    expect(newDrafts.every((approval) => approval.status === 'Drafted')).toBe(true);
    expect(state.auditLogs.map((log) => log.action)).toContain('all_client_outreach_simulated');
  });

  it('keeps personalised AI output in approval states before use', () => {
    let state = createInitialState();
    state = addApproval(state, 'Luxury Property Matching Agent', 'match', 'M-C001-P001', 'Draft private outreach.', ['Client profile']);
    const approval = state.approvals[0];

    expect(approval.status).toBe('Drafted');
    expect(state.auditLogs[0].action).toBe('ai_draft_created');

    state = updateApproval(state, approval.id, 'Approved');
    expect(state.approvals[0].status).toBe('Approved');
    expect(state.auditLogs[0].action).toBe('ai_draft_approved');
  });

  it('does not seed hidden scores or an /agents dependency', () => {
    const serialized = JSON.stringify(createInitialState()).toLowerCase();

    expect(serialized).not.toContain('/agents');
    expect(serialized).not.toContain('lead score');
    expect(serialized).not.toContain('risk score');
    expect(serialized).not.toContain('auto-send');
  });
});
