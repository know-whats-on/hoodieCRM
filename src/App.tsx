import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Bell,
  Bot,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  Check,
  ChevronRight,
  CircleDot,
  ContactRound,
  FileText,
  GitBranch,
  Globe2,
  Home,
  Inbox,
  Info,
  Layers3,
  LineChart,
  Lock,
  Mail,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkle,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  addApproval,
  audit,
  loadState,
  nextDealStage,
  resetState,
  saveState,
  simulateAllClientOutreach,
  simulateExport,
  simulateSend,
  simulateWebsiteSync,
  updateApproval,
} from './demoStore';
import type {
  AiAgent,
  ApprovalItem,
  ClientProfile,
  ConciergeRequest,
  Deal,
  DemoState,
  Integration,
  KnowledgeSource,
  Lead,
  LuxuryProperty,
  OpportunityMatch,
  ClubEnquiry,
} from './types';

type Detail =
  | { type: 'client' | 'property' | 'lead' | 'deal' | 'conversation' | 'concierge' | 'club' | 'agent' | 'integration' | 'knowledge' | 'approval'; id: string }
  | { type: 'notifications' | 'quick-add' | 'reset' }
  | null;

type RouteItem = {
  path: string;
  label: string;
  icon: LucideIcon;
  description: string;
};

type AiRun = {
  key: string;
  agentName: string;
  title: string;
  targetLabel: string;
  steps: string[];
  activeStep: number;
  status: 'running' | 'complete';
  loadingLabel: string;
};

type AiRunOptions = Omit<AiRun, 'activeStep' | 'status'>;

const isTestRuntime = typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('jsdom');
const wizardStepMs = isTestRuntime ? 10 : 460;
const wizardCompleteMs = isTestRuntime ? 15 : 720;

const aiStepPresets = {
  matching: ['Reading client profile', 'Scanning inventory', 'Comparing reason chips', 'Checking consent', 'Preparing draft'],
  property: ['Reading website CMS metadata', 'Finding buyer fit', 'Checking privacy tier', 'Preparing shortlist'],
  drafting: ['Reading source records', 'Applying private-office tone', 'Running compliance guardrail', 'Holding draft for approval'],
  knowledge: ['Searching approved sources', 'Verifying citation', 'Preparing sourced answer'],
  briefing: ['Aggregating private-office signals', 'Identifying exceptions', 'Preparing executive summary'],
  integration: ['Reading connector snapshot', 'Validating scopes', 'Refreshing local demo data'],
  concierge: ['Reading request context', 'Checking consent and access lane', 'Suggesting routed handoff', 'Preparing approval record'],
};

function approvalKey(agent: string, targetType: string, targetId: string) {
  return `approval:${agent}:${targetType}:${targetId}`;
}

function syncKey(integrationId: string) {
  return `sync:${integrationId}`;
}

function exportKey(objectType: string, objectId: string) {
  return `export:${objectType}:${objectId}`;
}

function sendKey(objectType: string, objectId: string) {
  return `send:${objectType}:${objectId}`;
}

function stepsForAgent(agent: string, targetType: string) {
  const value = `${agent} ${targetType}`.toLowerCase();
  if (value.includes('matching') || value.includes('match') || value.includes('profile enrichment')) return aiStepPresets.matching;
  if (value.includes('property')) return aiStepPresets.property;
  if (value.includes('knowledge') || value.includes('rag')) return aiStepPresets.knowledge;
  if (value.includes('briefing') || value.includes('report')) return aiStepPresets.briefing;
  if (value.includes('concierge') || value.includes('club')) return aiStepPresets.concierge;
  return aiStepPresets.drafting;
}

const navGroups: Array<{ label: string; items: RouteItem[] }> = [
  {
    label: 'Private Office',
    items: [
      { path: '/command-centre', label: 'Command Centre', icon: Home, description: 'Your daily private-office view: priority buyers, listings, approvals, deals, and Club Diamondz requests.' },
      { path: '/about', label: 'About', icon: Info, description: 'A plain-English guide to how this CRM connects clients, properties, conversations, AI drafts, and approvals.' },
      { path: '/client-intelligence', label: 'Client Intelligence', icon: ContactRound, description: 'Private-client profiles with preferences, consent, intent bands, languages, notes, and relationship signals.' },
      { path: '/leads-intent', label: 'Leads & Intent', icon: Mail, description: 'New enquiries from website, social, email, referrals, and chat, with next actions for the team.' },
      { path: '/property-inventory', label: 'Property Inventory', icon: Building2, description: 'Website-sourced listings, off-market assets, developer stock, imagery, source IDs, and buyer fit context.' },
      { path: '/matching-engine', label: 'Matching Engine', icon: Sparkle, description: 'Pairs buyers with suitable homes using visible reasons and intent bands, not hidden scores.' },
    ],
  },
  {
    label: 'Deal Flow',
    items: [
      { path: '/deal-pipeline', label: 'Deal Pipeline', icon: BriefcaseBusiness, description: 'Tracks each opportunity from first qualification through viewing, diligence, offer, contract, and settlement.' },
      { path: '/conversations', label: 'Conversations', icon: Inbox, description: 'Email, WhatsApp, WeCom, Instagram, website chat, phone notes, summaries, and approval-held replies.' },
      { path: '/concierge', label: 'Concierge', icon: BadgeCheck, description: 'Routes Access, Network, Events, and Lifestyle requests to the right owner or partner with an audit trail.' },
      { path: '/developer-stock', label: 'Developer Stock', icon: Layers3, description: 'Private releases and project inventory for matching buyers to upcoming luxury residences.' },
      { path: '/campaigns', label: 'Campaigns', icon: Globe2, description: 'Tracks source campaigns, corridors, language, conversion, and follow-up opportunities.' },
      { path: '/social-channels', label: 'Social & Channels', icon: MessageSquare, description: 'Shows lead and conversation flow across social channels without sending anything automatically.' },
    ],
  },
  {
    label: 'Control',
    items: [
      { path: '/ai-agents', label: 'AI Agents', icon: Bot, description: 'Drafting and summarising assistants that show sources and wait for human approval before use.' },
      { path: '/automations', label: 'Automations', icon: GitBranch, description: 'Workflow simulations for reminders, handoffs, drafts, and checks, with approval gates for sensitive actions.' },
      { path: '/reports', label: 'Reports', icon: LineChart, description: 'Executive views of pipeline value, source performance, concierge completion, and approval activity.' },
      { path: '/integrations', label: 'Integrations', icon: CircleDot, description: 'Connector health, website CMS syncs, permissions, and cross-border warnings; all demo syncs are local.' },
      { path: '/knowledge-base', label: 'Knowledge Base', icon: FileText, description: 'Approved brochures, templates, market notes, and SOPs the assistants can cite.' },
      { path: '/privacy-compliance', label: 'Privacy & Compliance', icon: ShieldCheck, description: 'Consent, audit logs, privacy rules, and guardrails that prevent unsafe or unsupported actions.' },
      { path: '/settings', label: 'Settings', icon: Settings, description: 'Workspace, brand, role, and reset controls for restoring the fictional demo environment.' },
    ],
  },
];

const allRoutes = navGroups.flatMap((group) => group.items);

function classNames(...values: Array<string | false | undefined>) {
  return values.filter(Boolean).join(' ');
}

function formatAction(value: string) {
  return value.replace(/_/g, ' ');
}

function Badge({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'good' | 'warn' | 'risk' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function Button({
  children,
  onClick,
  variant = 'primary',
  disabled,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <button type="button" aria-label={ariaLabel} className={`btn btn-${variant}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

function Surface({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={classNames('surface', className)}>{children}</section>;
}

function Header({ title, eyebrow, subtitle, action }: { title: string; eyebrow: string; subtitle: string; action?: React.ReactNode }) {
  return (
    <div className="page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="header-actions">{action}</div>
    </div>
  );
}

function SurfaceHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="surface-header">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function App() {
  const [state, setState] = useState<DemoState>(() => loadState());
  const [detail, setDetail] = useState<Detail>(null);
  const [query, setQuery] = useState('');
  const [aiRun, setAiRun] = useState<AiRun | null>(null);
  const aiTimers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const navigate = useNavigate();

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      aiTimers.current.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const mutate = (producer: (current: DemoState) => DemoState) => {
    setState((current) => producer(current));
  };

  const clearAiTimers = () => {
    aiTimers.current.forEach((timer) => clearTimeout(timer));
    aiTimers.current = [];
  };

  const runAiAction = (options: AiRunOptions, complete: () => void) => {
    const steps = options.steps.length > 0 ? options.steps : aiStepPresets.drafting;
    clearAiTimers();
    setAiRun({ ...options, steps, activeStep: 0, status: 'running' });

    steps.slice(1).forEach((_, index) => {
      aiTimers.current.push(setTimeout(() => {
        setAiRun((current) => current?.key === options.key ? { ...current, activeStep: index + 1 } : current);
      }, wizardStepMs * (index + 1)));
    });

    aiTimers.current.push(setTimeout(() => {
      complete();
      setAiRun((current) => current?.key === options.key ? { ...current, activeStep: steps.length - 1, status: 'complete' } : current);
    }, wizardStepMs * steps.length));

    aiTimers.current.push(setTimeout(() => {
      setAiRun((current) => current?.key === options.key ? null : current);
    }, wizardStepMs * steps.length + wizardCompleteMs));
  };

  const actions = {
    open: setDetail,
    runAiAction,
    isAiRunning: (key: string) => aiRun?.key === key && aiRun.status === 'running',
    selectClient: (clientId: string) =>
      runAiAction({
        key: `select-client:${clientId}`,
        agentName: 'Matching Engine',
        title: 'Refreshing client matches',
        targetLabel: state.clients.find((client) => client.id === clientId)?.name || clientId,
        steps: aiStepPresets.matching,
        loadingLabel: 'Matching...',
      }, () => mutate((current) => audit({ ...current, selectedClientId: clientId }, 'client_selected_for_matching', 'client', clientId))),
    addApproval: (agent: string, targetType: string, targetId: string, output: string, sources: string[]) =>
      runAiAction({
        key: approvalKey(agent, targetType, targetId),
        agentName: agent,
        title: 'Preparing approval-held draft',
        targetLabel: `${targetType} · ${targetId}`,
        steps: stepsForAgent(agent, targetType),
        loadingLabel: targetType === 'match' ? 'Drafting...' : 'Checking...',
      }, () => mutate((current) => addApproval(current, agent, targetType, targetId, output, sources))),
    simulateAllClientOutreach: () =>
      runAiAction({
        key: 'all-client-outreach',
        agentName: 'Luxury Property Matching Agent',
        title: 'Simulating all-client outreach',
        targetLabel: `${state.clients.length} private clients`,
        steps: [...aiStepPresets.matching, `Preparing ${state.clients.length} approval drafts`],
        loadingLabel: 'Drafting...',
      }, () => mutate((current) => simulateAllClientOutreach(current))),
    approve: (approvalId: string) => mutate((current) => updateApproval(current, approvalId, 'Approved')),
    reject: (approvalId: string) => mutate((current) => updateApproval(current, approvalId, 'Rejected')),
    send: (objectType: string, objectId: string) =>
      runAiAction({
        key: sendKey(objectType, objectId),
        agentName: 'Outbound Guardrail Agent',
        title: 'Simulating approved send',
        targetLabel: `${objectType} · ${objectId}`,
        steps: aiStepPresets.drafting,
        loadingLabel: 'Checking...',
      }, () => mutate((current) => simulateSend(current, objectType, objectId))),
    export: (objectType: string, objectId: string) =>
      runAiAction({
        key: exportKey(objectType, objectId),
        agentName: objectType.includes('report') || objectType.includes('audit') ? 'Executive Reporting Agent' : 'Document Pack Agent',
        title: objectType.includes('report') || objectType.includes('audit') ? 'Preparing simulated report export' : 'Preparing simulated export pack',
        targetLabel: `${objectType} · ${objectId}`,
        steps: objectType.includes('report') || objectType.includes('audit') ? aiStepPresets.briefing : aiStepPresets.property,
        loadingLabel: 'Exporting...',
      }, () => mutate((current) => simulateExport(current, objectType, objectId))),
    audit: (action: string, objectType: string, objectId: string) => mutate((current) => audit(current, action, objectType, objectId)),
    advanceDeal: (dealId: string) =>
      runAiAction({
        key: `deal-stage:${dealId}`,
        agentName: 'Deal Flow Assistant',
        title: 'Checking deal stage movement',
        targetLabel: dealId,
        steps: aiStepPresets.briefing,
        loadingLabel: 'Checking...',
      }, () => mutate((current) =>
        audit({
          ...current,
          deals: current.deals.map((deal) => deal.id === dealId ? { ...deal, stage: nextDealStage(deal.stage) } : deal),
        }, 'deal_stage_changed', 'deal', dealId),
      )),
    routeConcierge: (requestId: string) =>
      runAiAction({
        key: `concierge-route:${requestId}`,
        agentName: 'Concierge Routing Agent',
        title: 'Suggesting concierge route',
        targetLabel: requestId,
        steps: aiStepPresets.concierge,
        loadingLabel: 'Routing...',
      }, () => mutate((current) =>
        audit({
          ...current,
          concierge: current.concierge.map((request) => request.id === requestId ? { ...request, status: 'In progress' } : request),
        }, 'concierge_request_routed', 'concierge_request', requestId),
      )),
    completeConcierge: (requestId: string) =>
      runAiAction({
        key: `concierge-complete:${requestId}`,
        agentName: 'Concierge Proof Agent',
        title: 'Preparing completion proof',
        targetLabel: requestId,
        steps: aiStepPresets.concierge,
        loadingLabel: 'Checking...',
      }, () => mutate((current) =>
        audit({
          ...current,
          concierge: current.concierge.map((request) => request.id === requestId ? { ...request, status: 'Completed' } : request),
        }, 'concierge_request_completed', 'concierge_request', requestId),
      )),
    routeClub: (enquiryId: string) =>
      runAiAction({
        key: `club-route:${enquiryId}`,
        agentName: 'Club Diamondz Concierge Agent',
        title: 'Reviewing Club Diamondz access lane',
        targetLabel: enquiryId,
        steps: aiStepPresets.concierge,
        loadingLabel: 'Routing...',
      }, () => mutate((current) =>
        audit({
          ...current,
          clubEnquiries: current.clubEnquiries.map((enquiry) => enquiry.id === enquiryId ? { ...enquiry, status: 'Routed' } : enquiry),
        }, 'club_diamondz_enquiry_routed', 'club_enquiry', enquiryId),
      )),
    qualifyLead: (leadId: string) =>
      runAiAction({
        key: `lead-intent:${leadId}`,
        agentName: 'Intent Review Agent',
        title: 'Reviewing lead intent signals',
        targetLabel: leadId,
        steps: aiStepPresets.matching,
        loadingLabel: 'Analysing...',
      }, () => mutate((current) =>
        audit({
          ...current,
          leads: current.leads.map((lead) => lead.id === leadId ? { ...lead, intentBand: 'High Intent', nextAction: 'Prepare private briefing' } : lead),
        }, 'lead_intent_updated', 'lead', leadId),
      )),
    syncIntegration: (integrationId: string) =>
      runAiAction({
        key: syncKey(integrationId),
        agentName: 'Connector Sync Agent',
        title: integrationId === 'INT-001' ? 'Reading Black Diamondz Website CMS' : 'Reading connector snapshot',
        targetLabel: state.integrations.find((integration) => integration.id === integrationId)?.label || integrationId,
        steps: aiStepPresets.integration,
        loadingLabel: 'Syncing...',
      }, () => mutate((current) => integrationId === 'INT-001' ? simulateWebsiteSync(current) : audit(current, 'connector_sync_simulated', 'integration', integrationId))),
    openMetric: (metricId: string) => {
      setDetail(null);
      if (metricId === 'm1') {
        navigate('/concierge');
        const enquiry = state.clubEnquiries.find((item) => item.status === 'New') || state.clubEnquiries[0];
        if (enquiry) setDetail({ type: 'club', id: enquiry.id });
      } else if (metricId === 'm2') {
        navigate('/property-inventory');
        mutate((current) => audit(current, 'featured_inventory_opened', 'property_inventory', 'featured'));
      } else if (metricId === 'm3') {
        const match = state.matches.find((item) => item.category === 'Off-market' && ['High Intent', 'Offer Ready'].includes(item.intentBand)) || state.matches.find((item) => item.category === 'Off-market');
        if (match) mutate((current) => audit({ ...current, selectedClientId: match.clientId }, 'off_market_matches_focused', 'match', match.id));
        navigate('/matching-engine?tab=Off-market');
      } else if (metricId === 'm4') {
        const approval = state.approvals.find((item) => item.status === 'Drafted');
        if (approval) setDetail({ type: 'approval', id: approval.id });
        mutate((current) => audit(current, 'approval_queue_focused', 'approval_queue', approval?.id || 'none'));
      } else if (metricId === 'm5') {
        navigate('/concierge');
        mutate((current) => audit(current, 'concierge_completion_focused', 'concierge', 'all'));
      } else if (metricId === 'm6') {
        navigate('/campaigns');
        mutate((current) => audit(current, 'campaign_reviewed', 'campaign', 'CAM001'));
      } else if (metricId === 'm7') {
        navigate('/conversations');
        mutate((current) => audit(current, 'conversation_sla_focused', 'conversation', 'open'));
      } else if (metricId === 'm8') {
        navigate('/privacy-compliance');
        mutate((current) => audit(current, 'audit_coverage_focused', 'audit_log', 'all'));
      } else if (metricId === 'm9') {
        navigate('/developer-stock');
        mutate((current) => audit(current, 'developer_stock_matches_focused', 'developer_project', 'all'));
      } else if (metricId === 'm10') {
        navigate('/deal-pipeline');
        mutate((current) => audit(current, 'settlement_pipeline_focused', 'deal', 'settlement'));
      }
    },
    reset: () => {
      const reset = resetState();
      setState(reset);
      setDetail(null);
      navigate('/command-centre');
    },
  };

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return [
      ...state.clients.map((client) => ({ type: 'client' as const, id: client.id, label: client.name, meta: `${client.intentBand} · ${client.corridor}` })),
      ...state.properties.map((property) => ({ type: 'property' as const, id: property.id, label: property.name, meta: `${property.inventoryType} · ${property.priceBand}` })),
      ...state.deals.map((deal) => ({ type: 'deal' as const, id: deal.id, label: deal.id, meta: `${deal.stage} · ${deal.value}` })),
    ].filter((item) => `${item.label} ${item.meta}`.toLowerCase().includes(q)).slice(0, 8);
  }, [query, state]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img className="brand-wordmark" src="/brand/black-diamondz-wordmark.svg" alt="Black Diamondz" />
          <div>
            <strong>Intelligence Platform</strong>
            <span>Private office command system</span>
          </div>
        </div>
        <nav>
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <p>{group.label}</p>
              {group.items.map(({ path, label, icon: Icon, description }) => {
                const descriptionId = `nav-help-${path.replace(/\W/g, '-')}`;
                return (
                  <NavLink key={path} to={path} aria-describedby={descriptionId} className={({ isActive }) => classNames('nav-link', isActive && 'active')}>
                    <Icon size={16} />
                    <span className="nav-label">{label}</span>
                    <span id={descriptionId} className="nav-tooltip" role="tooltip">{description}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="side-footer">
          <p className="eyebrow">Demo integrity</p>
          <span>Fictional private-client workspace. No live sends or connector writes.</span>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div className="breadcrumb">
            <span>{state.workspace.organisation}</span>
            <ChevronRight size={15} />
            <span>{state.workspace.product}</span>
          </div>
          <div className="search-wrap">
            <Search size={16} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search clients, properties, deals" />
            {searchResults.length > 0 && (
              <div className="search-results">
                {searchResults.map((result) => (
                  <button key={`${result.type}-${result.id}`} onClick={() => { setDetail({ type: result.type, id: result.id }); setQuery(''); }}>
                    <strong>{result.label}</strong>
                    <span>{result.meta}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button variant="secondary" onClick={() => setDetail({ type: 'quick-add' })}><Plus size={15} /> Add</Button>
          <Button
            disabled={actions.isAiRunning(approvalKey('Director Briefing Agent', 'briefing', 'morning'))}
            onClick={() => actions.addApproval('Director Briefing Agent', 'briefing', 'morning', 'Morning director briefing prepared with high-intent clients, restricted stock, and concierge exceptions.', ['CRM', 'Deals', 'Concierge'])}
          >
            <Bot size={15} /> {actions.isAiRunning(approvalKey('Director Briefing Agent', 'briefing', 'morning')) ? 'Preparing...' : 'Briefing'}
          </Button>
          <Button variant="ghost" ariaLabel="Notifications" onClick={() => setDetail({ type: 'notifications' })}><Bell size={17} /></Button>
        </header>

        <div className="workspace">
          <section className="content">
            <Routes>
              <Route path="/" element={<CommandCentre state={state} actions={actions} />} />
              <Route path="/command-centre" element={<CommandCentre state={state} actions={actions} />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/client-intelligence" element={<ClientIntelligence state={state} actions={actions} />} />
              <Route path="/leads-intent" element={<LeadsIntent state={state} actions={actions} />} />
              <Route path="/property-inventory" element={<PropertyInventory state={state} actions={actions} />} />
              <Route path="/matching-engine" element={<MatchingEngine state={state} actions={actions} />} />
              <Route path="/deal-pipeline" element={<DealPipeline state={state} actions={actions} />} />
              <Route path="/conversations" element={<Conversations state={state} actions={actions} />} />
              <Route path="/concierge" element={<Concierge state={state} actions={actions} />} />
              <Route path="/developer-stock" element={<DeveloperStock state={state} actions={actions} />} />
              <Route path="/campaigns" element={<Campaigns state={state} actions={actions} />} />
              <Route path="/social-channels" element={<SocialChannels state={state} actions={actions} />} />
              <Route path="/ai-agents" element={<AiAgents state={state} actions={actions} />} />
              <Route path="/automations" element={<Automations state={state} actions={actions} />} />
              <Route path="/reports" element={<Reports state={state} actions={actions} />} />
              <Route path="/integrations" element={<Integrations state={state} actions={actions} />} />
              <Route path="/knowledge-base" element={<KnowledgeBase state={state} actions={actions} />} />
              <Route path="/privacy-compliance" element={<PrivacyCompliance state={state} actions={actions} />} />
              <Route path="/settings" element={<SettingsPage state={state} actions={actions} />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </section>
          <ApprovalRail approvals={state.approvals} actions={actions} aiRun={aiRun} />
        </div>
      </main>
      <DetailDrawer detail={detail} state={state} actions={actions} onClose={() => setDetail(null)} />
    </div>
  );
}

type Actions = {
  open: (detail: Detail) => void;
  runAiAction: (options: AiRunOptions, complete: () => void) => void;
  isAiRunning: (key: string) => boolean;
  selectClient: (clientId: string) => void;
  addApproval: (agent: string, targetType: string, targetId: string, output: string, sources: string[]) => void;
  simulateAllClientOutreach: () => void;
  approve: (approvalId: string) => void;
  reject: (approvalId: string) => void;
  send: (objectType: string, objectId: string) => void;
  export: (objectType: string, objectId: string) => void;
  audit: (action: string, objectType: string, objectId: string) => void;
  advanceDeal: (dealId: string) => void;
  routeConcierge: (requestId: string) => void;
  completeConcierge: (requestId: string) => void;
  routeClub: (enquiryId: string) => void;
  qualifyLead: (leadId: string) => void;
  syncIntegration: (integrationId: string) => void;
  openMetric: (metricId: string) => void;
  reset: () => void;
};

function MetricGrid({ metrics, actions }: { metrics: DemoState['metrics']; actions: Actions }) {
  return (
    <div className="metric-grid">
      {metrics.map((metric) => (
        <button
          type="button"
          key={metric.id}
          className={`surface metric metric-${metric.tone} metric-button`}
          onClick={() => actions.openMetric(metric.id)}
          aria-label={`${metric.label}: ${metric.value}. ${metric.trend}`}
        >
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
          <p>{metric.trend}</p>
        </button>
      ))}
    </div>
  );
}

function FeatureLine({ property }: { property: LuxuryProperty }) {
  const parts = [
    property.features.beds ? `${property.features.beds} bed` : null,
    property.features.baths ? `${property.features.baths} bath` : null,
    property.features.parking ? `${property.features.parking} parking` : null,
    property.features.openSpaces ? `${property.features.openSpaces} open spaces` : null,
  ].filter(Boolean);
  return <span>{parts.join(' · ') || property.type}</span>;
}

function PropertyCardGrid({ properties, actions, compact = false }: { properties: LuxuryProperty[]; actions: Actions; compact?: boolean }) {
  return (
    <div className={classNames('property-card-grid', compact && 'compact')}>
      {properties.map((property) => (
        <article className="property-card" key={property.id}>
          <button className="property-media" onClick={() => actions.open({ type: 'property', id: property.id })}>
            <img src={property.heroImage} alt={property.name} />
            {property.clubAccessRequired && <span>Exclusive listing</span>}
          </button>
          <div className="property-card-body">
            <p>{property.displayAddress}</p>
            <h3>{property.market}{property.state ? `, ${property.state}` : ''} {property.postcode}</h3>
            <strong>{property.priceView}</strong>
            <FeatureLine property={property} />
            <div className="card-actions">
              <Button variant="secondary" onClick={() => actions.open({ type: 'property', id: property.id })}>Open</Button>
              <Button
                disabled={actions.isAiRunning(approvalKey('Luxury Property Matching Agent', 'property', property.id))}
                onClick={() => actions.addApproval('Luxury Property Matching Agent', 'property', property.id, `Prepare Black Diamondz private outreach for ${property.displayAddress}, ${property.market}. Approval required before any external share.`, ['Black Diamondz Website CMS', property.sourceListingId, 'Client profile'])}
              >
                {actions.isAiRunning(approvalKey('Luxury Property Matching Agent', 'property', property.id)) ? 'Matching...' : 'Match'}
              </Button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function CommandCentre({ state, actions }: { state: DemoState; actions: Actions }) {
  const highIntent = state.clients.filter((client) => ['High Intent', 'Offer Ready'].includes(client.intentBand)).slice(0, 5);
  const dealsAtRisk = state.deals.filter((deal) => deal.blocker !== 'None').slice(0, 5);
  const featuredHomes = state.properties.filter((property) => property.listingMode === 'Featured home').slice(0, 4);
  const offMarket = state.properties.filter((property) => property.isOffMarket).slice(0, 4);
  return (
    <>
      <Header
        eyebrow="Black Diamondz Private Office"
        title="Command Centre"
        subtitle={`${state.websiteSnapshot.featuredTitle}. Website-sourced property intelligence, Club Diamondz access requests, high-intent buyers, and approval-gated outreach.`}
        action={<Badge tone="good">0 autonomous sends</Badge>}
      />
      <div className="page-grid">
        <Surface className="hero-panel">
          <div>
            <p className="eyebrow">Website CMS snapshot</p>
            <h2>{state.websiteSnapshot.featuredTitle}</h2>
            <p>{state.websiteSnapshot.propertyCount} properties and {state.websiteSnapshot.imageCount} cached media assets are available for the local private-office demo.</p>
          </div>
          <Button variant="secondary" disabled={actions.isAiRunning(syncKey('INT-001'))} onClick={() => actions.syncIntegration('INT-001')}>
            <RotateCcw size={15} /> {actions.isAiRunning(syncKey('INT-001')) ? 'Syncing...' : 'Sync website snapshot'}
          </Button>
        </Surface>
        <MetricGrid metrics={state.metrics.slice(0, 8)} actions={actions} />
        <Surface className="span-all">
          <SurfaceHeader title="Featured homes in Australia" subtitle="Website-style property cards feed the CRM matching workflow." />
          <PropertyCardGrid properties={featuredHomes} actions={actions} />
        </Surface>
        <Surface className="span-all">
          <SurfaceHeader title="Off-market access queue" subtitle="Members-only opportunities require audience approval before any share." />
          <PropertyCardGrid properties={offMarket} actions={actions} compact />
        </Surface>
        <Surface>
          <SurfaceHeader title="High-intent private clients" subtitle="Intent bands with reasons, not hidden scores." />
          <RowList items={highIntent} render={(client) => (
            <button onClick={() => actions.open({ type: 'client', id: client.id })}>
              <strong>{client.name}</strong>
              <span>{client.intentBand} · {client.budget} · {client.corridor}</span>
              <Badge tone={client.intentBand === 'Offer Ready' ? 'warn' : 'good'}>{client.intentBand}</Badge>
            </button>
          )} />
        </Surface>
        <Surface>
          <SurfaceHeader title="Deals needing director attention" subtitle="Blockers are explicit and auditable." />
          <RowList items={dealsAtRisk} render={(deal) => (
            <button onClick={() => actions.open({ type: 'deal', id: deal.id })}>
              <strong>{deal.id} · {deal.value}</strong>
              <span>{deal.stage} · {deal.blocker}</span>
              <Badge tone="warn">{deal.stage}</Badge>
            </button>
          )} />
        </Surface>
        <Surface>
          <SurfaceHeader title="Club Diamondz enquiries" subtitle="Access, Network, Events and Lifestyle requests routed through audit." />
          <RowList items={state.clubEnquiries} render={(enquiry) => (
            <button onClick={() => actions.open({ type: 'club', id: enquiry.id })}>
              <strong>{enquiry.lane} · {state.clients.find((client) => client.id === enquiry.clientId)?.name}</strong>
              <span>{enquiry.request}</span>
              <Badge tone={enquiry.status === 'New' ? 'warn' : 'good'}>{enquiry.status}</Badge>
            </button>
          )} />
        </Surface>
        <Surface>
          <SurfaceHeader title="Director briefing" subtitle="Creates a sourced briefing draft without external send." action={<Button disabled={actions.isAiRunning(approvalKey('Director Briefing Agent', 'briefing', 'director'))} onClick={() => actions.addApproval('Director Briefing Agent', 'briefing', 'director', 'Director briefing: C001, C010, and C011 need discreet follow-up. Restricted stock requires explicit audience approval.', ['Client profiles', 'Off-market inventory', 'Deal blockers'])}><Bot size={15} /> {actions.isAiRunning(approvalKey('Director Briefing Agent', 'briefing', 'director')) ? 'Generating...' : 'Generate'}</Button>} />
          <p className="quiet-block">Morning briefings combine high-intent clients, off-market availability, concierge exceptions, and approval queue status.</p>
        </Surface>
      </div>
    </>
  );
}

function AboutPage() {
  const explainerCards = [
    ['What this CRM is', 'A private-office command system for luxury client, property, and deal intelligence. It helps the team see who needs attention, which assets fit, and what requires approval before anything is shared.'],
    ['How information connects', 'Website listings, off-market notes, client signals, conversations, concierge requests, and deal stages sit in one workspace instead of separate tabs and spreadsheets.'],
    ['How matching works', 'The Matching Engine uses visible reason chips such as suburb fit, budget band, privacy tier, buyer corridor, and Club Diamondz access. It does not create hidden buyer scores.'],
    ['How the assistant works', 'Assistants draft summaries, outreach, briefings, and follow-ups from approved sources. Every personalised draft stays in the approval queue until a human approves or rejects it.'],
    ['What is simulated here', 'Website CMS syncs, external sends, exports, and connector actions are local demo simulations. The demo creates audit records, but never contacts live third-party systems.'],
    ['Why governance matters', 'Consent, approval queues, source references, and immutable audit logs protect private clients, prestige assets, and the Black Diamondz team during high-value conversations.'],
  ];

  return (
    <>
      <Header
        eyebrow="Plain-English Guide"
        title="About"
        subtitle="A simple explanation of how the Black Diamondz Intelligence Platform works for clients, agents, principals, and demo audiences."
        action={<Badge tone="good">Approval-first CRM</Badge>}
      />
      <div className="about-layout">
        <Surface className="about-hero">
          <p className="eyebrow">The idea</p>
          <h2>One calm place to understand clients, homes, conversations, deals, and decisions.</h2>
          <p>
            The platform acts like a private-office operating desk. It gathers the important context around luxury buyers and properties,
            suggests next steps, drafts careful communications, and keeps humans in control of every sensitive action.
          </p>
        </Surface>
        <div className="about-card-grid">
          {explainerCards.map(([title, body]) => (
            <Surface key={title} className="about-card">
              <h3>{title}</h3>
              <p>{body}</p>
            </Surface>
          ))}
        </div>
        <Surface className="span-all about-flow">
          <SurfaceHeader title="A typical demo story" subtitle="Website listing to matched buyer to approved outreach." />
          <div className="flow-steps">
            {['Website CMS brings in a listing', 'Client profile shows preferences and consent', 'Matching Engine explains the fit', 'Assistant drafts outreach only', 'Adviser approves or rejects', 'Audit log records the action'].map((step, index) => (
              <div key={step}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{step}</strong>
              </div>
            ))}
          </div>
        </Surface>
      </div>
    </>
  );
}

function ClientIntelligence({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header eyebrow="CRM" title="Client Intelligence" subtitle="Private-client profiles with buyer preferences, consent, engagement signals, and next-best actions." />
      <TableSurface headers={['Client', 'Corridor', 'Budget', 'Intent', 'Consent']} rows={state.clients.map((client) => ({
        id: client.id,
        cells: [client.name, client.corridor, client.budget, client.intentBand, client.consentStatus],
        onClick: () => actions.open({ type: 'client', id: client.id }),
      }))} />
    </>
  );
}

function LeadsIntent({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header eyebrow="Signals" title="Leads & Intent" subtitle="New enquiries by channel, corridor, intent band, owner, and immediate next action." />
      <TableSurface headers={['Lead', 'Source', 'Intent', 'Owner', 'Next action']} rows={state.leads.map((lead) => ({
        id: lead.id,
        cells: [lead.name, lead.source, lead.intentBand, lead.owner, lead.nextAction],
        onClick: () => actions.open({ type: 'lead', id: lead.id }),
        action: <Button variant="secondary" onClick={() => actions.qualifyLead(lead.id)}><Check size={14} /> Mark high intent</Button>,
      }))} />
    </>
  );
}

function PropertyInventory({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header
        eyebrow="Website-sourced inventory"
        title="Property Inventory"
        subtitle="Featured homes, off-market previews, developer releases, imagery, source IDs, and confidentiality tiers."
        action={<Button disabled={actions.isAiRunning(syncKey('INT-001'))} onClick={() => actions.syncIntegration('INT-001')}><RotateCcw size={15} /> {actions.isAiRunning(syncKey('INT-001')) ? 'Syncing...' : 'Sync CMS'}</Button>}
      />
      <div className="page-grid">
        <Surface className="span-all">
          <SurfaceHeader title="Featured homes and exclusive listings" subtitle={`${state.websiteSnapshot.source} · ${state.websiteSnapshot.capturedAt}`} />
          <PropertyCardGrid properties={state.properties.slice(0, 8)} actions={actions} />
        </Surface>
        <TableSurface className="span-all" headers={['Asset', 'Mode', 'Market', 'Guide', 'Source']} rows={state.properties.map((property) => ({
          id: property.id,
          cells: [property.displayAddress === 'Exclusive listing' ? property.name : `${property.displayAddress}, ${property.market}`, property.listingMode, property.market, property.priceView, property.sourceListingId],
          onClick: () => actions.open({ type: 'property', id: property.id }),
        }))} />
      </div>
    </>
  );
}

function MatchingEngine({ state, actions }: { state: DemoState; actions: Actions }) {
  const selectedClient = state.clients.find((client) => client.id === state.selectedClientId) || state.clients[0];
  const matches = state.matches.filter((match) => match.clientId === selectedClient.id);
  const [tab, setTab] = useState<'All' | 'On-market' | 'Off-market' | 'Developer stock' | 'Investment'>('All');
  const location = useLocation();

  useEffect(() => {
    const requestedTab = new URLSearchParams(location.search).get('tab');
    if (requestedTab && ['All', 'On-market', 'Off-market', 'Developer stock', 'Investment'].includes(requestedTab)) {
      setTab(requestedTab as 'All' | 'On-market' | 'Off-market' | 'Developer stock' | 'Investment');
    }
  }, [location.search]);

  const visibleMatches = tab === 'All' ? matches : matches.filter((match) => match.category === tab);

  return (
    <>
      <Header
        eyebrow="Hero demo"
        title="Matching Engine"
        subtitle="Transparent client-to-property intelligence with reason chips, conflicts, last verified date, and approve-gated outreach."
        action={<><Badge tone="good">No hidden scores</Badge><Button disabled={actions.isAiRunning('all-client-outreach')} onClick={actions.simulateAllClientOutreach}><Send size={15} /> {actions.isAiRunning('all-client-outreach') ? 'Drafting...' : 'Simulate all-client outreach'}</Button></>}
      />
      <div className="matching-layout">
        <Surface>
          <SurfaceHeader title="Client selector" subtitle="Search by name, corridor, intent band, or adviser." />
          <div className="client-picker">
            {state.clients.map((client) => (
              <button key={client.id} className={client.id === selectedClient.id ? 'selected' : ''} disabled={actions.isAiRunning(`select-client:${client.id}`)} onClick={() => actions.selectClient(client.id)}>
                <strong>{client.name}</strong>
                <span>{actions.isAiRunning(`select-client:${client.id}`) ? 'Refreshing matches...' : `${client.intentBand} · ${client.corridor}`}</span>
              </button>
            ))}
          </div>
        </Surface>
        <Surface className="span-2">
          <SurfaceHeader title={selectedClient.name} subtitle={`${selectedClient.persona} · ${selectedClient.budget}`} />
          <div className="preference-grid">
            {selectedClient.preferences.map((preference, index) => <Badge key={`preference-${preference}-${index}`}>{preference}</Badge>)}
            {selectedClient.priorityMarkets.map((market, index) => <Badge key={`market-${market}-${index}`} tone="good">{market}</Badge>)}
            <Badge tone="warn">{selectedClient.privacyLevel}</Badge>
            <Badge>{selectedClient.channelPreference}</Badge>
          </div>
          <div className="tabs">
            {(['All', 'On-market', 'Off-market', 'Developer stock', 'Investment'] as const).map((item) => (
              <button
                key={item}
                className={tab === item ? 'active' : ''}
                disabled={actions.isAiRunning(`match-tab:${item}`)}
                onClick={() => actions.runAiAction({
                  key: `match-tab:${item}`,
                  agentName: 'Matching Engine',
                  title: 'Refreshing match category',
                  targetLabel: `${selectedClient.name} · ${item}`,
                  steps: aiStepPresets.matching,
                  loadingLabel: 'Analysing...',
                }, () => setTab(item))}
              >
                {actions.isAiRunning(`match-tab:${item}`) ? 'Analysing...' : item}
              </button>
            ))}
          </div>
          <div className="match-list">
            {visibleMatches.map((match) => {
              const property = state.properties.find((item) => item.id === match.propertyId)!;
              return (
                <article key={match.id} className="match-card">
                  <button className="match-media" onClick={() => actions.open({ type: 'property', id: property.id })}>
                    <img src={property.heroImage} alt={property.name} />
                    <span>{property.listingMode}</span>
                  </button>
                  <div>
                    <p className="eyebrow">{match.category} · {match.lastVerified}</p>
                    <h3>{property.displayAddress === 'Exclusive listing' ? property.name : `${property.displayAddress}, ${property.market}`}</h3>
                    <p>{property.priceView} · {property.accessTier} · {property.confidentiality}</p>
                  </div>
                  <Badge tone={match.confidence === 'High' ? 'good' : 'neutral'}>{match.confidence} confidence</Badge>
                  <div className="reason-row">{match.reasonChips.map((chip, index) => <Badge key={`${match.id}-${chip}-${index}`}>{chip}</Badge>)}</div>
                  {match.conflicts.length > 0 && <p className="warning">{match.conflicts.join(', ')}</p>}
                  <details>
                    <summary>Why this match?</summary>
                    <p>{selectedClient.name} matches this asset through {match.reasonChips.join(', ')} plus Black Diamondz source metadata from {property.sourceLabel}. This is an explainable match suggestion, not a hidden ranking or qualification decision.</p>
                  </details>
                  <div className="card-actions">
                    <Button
                      disabled={actions.isAiRunning(approvalKey('Luxury Property Matching Agent', 'match', match.id))}
                      onClick={() => actions.addApproval('Luxury Property Matching Agent', 'match', match.id, match.outreachDraft, ['Client profile', 'Property inventory', 'Engagement signals'])}
                    >
                      <Send size={14} /> {actions.isAiRunning(approvalKey('Luxury Property Matching Agent', 'match', match.id)) ? 'Drafting...' : 'Draft outreach'}
                    </Button>
                    <Button variant="secondary" onClick={() => actions.open({ type: 'property', id: property.id })}>Open asset</Button>
                  </div>
                </article>
              );
            })}
          </div>
        </Surface>
      </div>
    </>
  );
}

function DealPipeline({ state, actions }: { state: DemoState; actions: Actions }) {
  const stages = Array.from(new Set(state.deals.map((deal) => deal.stage)));
  return (
    <>
      <Header eyebrow="Pipeline" title="Deal Pipeline" subtitle="Luxury deal progression from match to settlement and post-settlement concierge." />
      <div className="kanban">
        {stages.map((stage) => (
          <Surface key={stage} className="kanban-column">
            <SurfaceHeader title={stage} subtitle={`${state.deals.filter((deal) => deal.stage === stage).length} deals`} />
            {state.deals.filter((deal) => deal.stage === stage).map((deal) => {
              const client = state.clients.find((item) => item.id === deal.clientId);
              return (
                <article key={deal.id} className="mini-card">
                  <strong>{client?.name}</strong>
                  <span>{deal.value} · {deal.owner}</span>
                  <p>{deal.blocker}</p>
                  <Button variant="secondary" onClick={() => actions.advanceDeal(deal.id)}><ChevronRight size={14} /> Move stage</Button>
                </article>
              );
            })}
          </Surface>
        ))}
      </div>
    </>
  );
}

function Conversations({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header eyebrow="Channels" title="Conversations" subtitle="Email, WhatsApp, WeCom, Instagram, website chat, phone notes, translation states, and extracted preferences." />
      <TableSurface headers={['Thread', 'Client', 'Channel', 'Linked object', 'Status']} rows={state.conversations.slice(0, 30).map((thread) => ({
        id: thread.id,
        cells: [thread.subject, state.clients.find((client) => client.id === thread.clientId)?.name || thread.clientId, thread.channel, thread.linkedObject, thread.translationRequired ? 'Translation needed' : thread.status],
        onClick: () => actions.open({ type: 'conversation', id: thread.id }),
        action: <Button variant="secondary" disabled={actions.isAiRunning(approvalKey('Email Intelligence Agent', 'conversation', thread.id))} onClick={() => actions.addApproval('Email Intelligence Agent', 'conversation', thread.id, `Draft reply for ${thread.subject}; held for adviser approval.`, ['Conversation thread', 'Client profile'])}><MessageSquare size={14} /> {actions.isAiRunning(approvalKey('Email Intelligence Agent', 'conversation', thread.id)) ? 'Drafting...' : 'Draft reply'}</Button>,
      }))} />
    </>
  );
}

function Concierge({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header eyebrow="Club Diamondz" title="Concierge" subtitle="Access, Network, Events and Lifestyle requests with consent-aware routing and auditable partner introductions." />
      <div className="club-lanes">
        {(['Access', 'Network', 'Events', 'Lifestyle'] as const).map((lane) => (
          <Surface key={lane}>
            <SurfaceHeader title={lane} subtitle="Club Diamondz lane" />
            <RowList items={state.clubEnquiries.filter((enquiry) => enquiry.lane === lane)} render={(enquiry) => (
              <button onClick={() => actions.open({ type: 'club', id: enquiry.id })}>
                <strong>{state.clients.find((client) => client.id === enquiry.clientId)?.name}</strong>
                <span>{enquiry.request}</span>
                <Badge tone={enquiry.status === 'New' ? 'warn' : 'good'}>{enquiry.status}</Badge>
              </button>
            )} />
          </Surface>
        ))}
      </div>
      <TableSurface headers={['Request', 'Client', 'Priority', 'Partner', 'Status']} rows={state.concierge.map((request) => ({
        id: request.id,
        cells: [request.type, state.clients.find((client) => client.id === request.clientId)?.name || request.clientId, request.priority, request.partner, request.status],
        onClick: () => actions.open({ type: 'concierge', id: request.id }),
        action: <Button
          variant="secondary"
          disabled={actions.isAiRunning(request.status === 'Completed' ? exportKey('concierge_request', request.id) : `concierge-route:${request.id}`)}
          onClick={() => request.status === 'Completed' ? actions.export('concierge_request', request.id) : actions.routeConcierge(request.id)}
        >
          {request.status === 'Completed' ? <FileText size={14} /> : <ChevronRight size={14} />} {actions.isAiRunning(request.status === 'Completed' ? exportKey('concierge_request', request.id) : `concierge-route:${request.id}`) ? 'Checking...' : request.status === 'Completed' ? 'Proof' : 'Route'}
        </Button>,
      }))} />
    </>
  );
}

function DeveloperStock({ state, actions }: { state: DemoState; actions: Actions }) {
  return <GenericTable title="Developer Stock" eyebrow="Projects" subtitle="Project stock, availability, buyer fit, campaign status, and likely buyers." headers={['Project', 'Market', 'Completion', 'Stock', 'Status']} rows={state.developerProjects.map((project) => [project.name, project.market, project.completion, String(project.availableStock), project.campaignStatus])} action={() => actions.addApproval('Developer Stock Matching Agent', 'developer_project', 'D001', 'Suggested buyer shortlist for Aureate Quay Residences; outreach remains approval-gated.', ['Developer stock', 'Buyer profiles'])} />;
}

function Campaigns({ state, actions }: { state: DemoState; actions: Actions }) {
  return <GenericTable title="Campaigns" eyebrow="Growth" subtitle="Campaign intelligence by corridor, language variant, source, CTA, and conversion." headers={['Campaign', 'Corridor', 'Language', 'Source', 'Conversion']} rows={state.campaigns.map((campaign) => [campaign.name, campaign.corridor, campaign.language, campaign.source, campaign.conversion])} action={() => actions.audit('campaign_reviewed', 'campaign', 'CAM001')} />;
}

function SocialChannels({ state, actions }: { state: DemoState; actions: Actions }) {
  const rows = ['Website chat', 'Email', 'WhatsApp Business', 'WeCom', 'Instagram messaging', 'Phone notes'].map((channel, index) => [channel, `${state.conversations.filter((thread) => thread.channel === channel).length} threads`, index % 2 ? 'Stable response' : 'Source quality improving', index % 3 ? 'Connected' : 'Review']);
  return <GenericTable title="Social & Channels" eyebrow="Source mix" subtitle="Channel health, source quality, response time, and inbound/outbound mix." headers={['Channel', 'Volume', 'Signal', 'Status']} rows={rows} action={() => actions.audit('channel_mix_reviewed', 'channel', 'all')} />;
}

function AiAgents({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header eyebrow="Agentic layer" title="AI Agents" subtitle="Agent roster with status, channels, confidence, approval requirement, sources, and example output." />
      <div className="card-grid">
        {state.aiAgents.map((agent) => <AgentCard key={agent.id} agent={agent} actions={actions} />)}
      </div>
    </>
  );
}

function AgentCard({ agent, actions }: { agent: AiAgent; actions: Actions }) {
  return (
    <Surface>
      <SurfaceHeader title={agent.name} subtitle={agent.purpose} action={<Badge tone={agent.status === 'Attention' ? 'warn' : 'good'}>{agent.status}</Badge>} />
      <div className="card-body">
        <p>{agent.exampleOutput}</p>
        <div className="reason-row">{agent.channels.map((channel) => <Badge key={channel}>{channel}</Badge>)}</div>
        <p><strong>{agent.confidence}</strong> confidence · {agent.confidenceReason}</p>
        <p>{agent.approvalRequired ? 'Human approval required for external use.' : 'Internal reporting or retrieval only.'}</p>
        <Button variant="secondary" onClick={() => actions.open({ type: 'agent', id: agent.id })}>Open agent</Button>
      </div>
    </Surface>
  );
}

function Automations({ actions }: { state: DemoState; actions: Actions }) {
  const rows = [
    ['New website enquiry', 'Lead → enrich → suggest match → draft reply', 'Approval required'],
    ['WhatsApp enquiry', 'Link client → extract preferences → create follow-up', 'Approval required'],
    ['WeCom message', 'Translate → suggest profile update', 'Sensitive write review'],
    ['New stock upload', 'Match buyers → director briefing', 'No automatic share'],
    ['Viewing complete', 'Generate follow-up and next action', 'Approval required'],
  ];
  return <GenericTable title="Automations" eyebrow="Workflow" subtitle="Trigger-action simulations with approval gates for risky actions." headers={['Trigger', 'Flow', 'Control']} rows={rows} action={() => actions.audit('automation_simulated', 'automation', 'new-stock-upload')} />;
}

function Reports({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header eyebrow="Intelligence" title="Reports" subtitle="Pipeline value, source performance, AI approval rate, concierge completion, and settlement pipeline." action={<Button disabled={actions.isAiRunning(exportKey('report', 'executive'))} onClick={() => actions.export('report', 'executive') }><FileText size={15} /> {actions.isAiRunning(exportKey('report', 'executive')) ? 'Exporting...' : 'Export report'}</Button>} />
      <MetricGrid metrics={state.metrics} actions={actions} />
      <Surface>
        <SurfaceHeader title="Pipeline signal" subtitle="Muted chart preview for executive reporting." />
        <div className="chart">{[42, 68, 54, 76, 71, 88, 79, 92].map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}</div>
      </Surface>
    </>
  );
}

function Integrations({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header eyebrow="Connectors" title="Integrations" subtitle="Connector status, sync health, last import, permissions, and cross-border warnings." />
      <div className="card-grid">
        {state.integrations.map((integration) => <IntegrationCard key={integration.id} integration={integration} actions={actions} />)}
      </div>
      <Surface className="table-surface">
        <SurfaceHeader title="Website CMS sync log" subtitle="All website syncs are local simulations for the sales demo." />
        <RowList items={state.siteSyncLog} render={(sync) => (
          <button onClick={() => actions.audit('site_sync_log_viewed', 'site_sync_log', sync.id)}>
            <strong>{sync.action}</strong>
            <span>{sync.provider} · {sync.status} · {sync.records} records · {sync.createdAt}</span>
          </button>
        )} />
      </Surface>
    </>
  );
}

function IntegrationCard({ integration, actions }: { integration: Integration; actions: Actions }) {
  return (
    <Surface>
      <SurfaceHeader title={integration.label} subtitle={integration.purpose} action={<Badge tone={integration.status === 'Connected' ? 'good' : integration.status === 'Attention' ? 'warn' : 'neutral'}>{integration.status}</Badge>} />
      <div className="card-body">
        <div className="reason-row">{integration.scopes.map((scope) => <Badge key={scope}>{scope}</Badge>)}</div>
        {integration.crossBorderCaution && <p className="warning">{integration.crossBorderCaution}</p>}
        <Button variant="secondary" disabled={actions.isAiRunning(syncKey(integration.id))} onClick={() => actions.syncIntegration(integration.id)}>
          {actions.isAiRunning(syncKey(integration.id)) ? 'Syncing...' : 'Sync now'}
        </Button>
      </div>
    </Surface>
  );
}

function KnowledgeBase({ state, actions }: { state: DemoState; actions: Actions }) {
  return <GenericTable title="Knowledge Base" eyebrow="RAG" subtitle="Approved brochures, source material, templates, market reports, and indexed SOPs." headers={['Source', 'Type', 'Corridor', 'Confidence', 'Indexed']} rows={state.knowledgeSources.map((source) => [source.title, source.type, source.corridor, source.confidence, source.indexedAt])} action={() => actions.addApproval('Knowledge Base / RAG Agent', 'knowledge_source', 'KB001', 'Answer generated from approved sources only. No approved source found for unsupported claims.', ['KB001'])} />;
}

function PrivacyCompliance({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header eyebrow="Governance" title="Privacy & Compliance" subtitle="Consent, outbound approvals, AI overrides, role access, retention, and immutable audit logs." action={<Button disabled={actions.isAiRunning(exportKey('audit_log', 'privacy'))} onClick={() => actions.export('audit_log', 'privacy') }><FileText size={15} /> {actions.isAiRunning(exportKey('audit_log', 'privacy')) ? 'Exporting...' : 'Export audit'}</Button>} />
      <div className="page-grid two">
        <Surface>
          <SurfaceHeader title="Guardrails" subtitle="Human oversight and explainability are built into the demo." />
          <div className="guardrails">
            {['No hidden buyer or lead scoring.', 'No autonomous outbound AI.', 'No automatic qualification to deal stage.', 'No external share without approved audience and consent.', 'All sensitive actions are audit logged.'].map((item) => <div key={item}><ShieldCheck size={16} />{item}</div>)}
          </div>
        </Surface>
        <Surface>
          <SurfaceHeader title="Audit log" subtitle={`${state.auditLogs.length} recorded actions`} />
          <RowList items={state.auditLogs.slice(0, 18)} render={(log) => (
            <button onClick={() => actions.audit('audit_log_viewed', 'audit_log', log.id)}>
              <strong>{log.action}</strong>
              <span>{log.objectType} · {log.actor}</span>
            </button>
          )} />
        </Surface>
      </div>
    </>
  );
}

function SettingsPage({ state, actions }: { state: DemoState; actions: Actions }) {
  return (
    <>
      <Header eyebrow="Workspace" title="Settings" subtitle="Workspace, teams, roles, templates, language, brand, and demo controls." />
      <div className="page-grid two">
        <Surface>
          <SurfaceHeader title={state.workspace.organisation} subtitle={state.workspace.product} />
          <div className="card-body">
            <p><strong>{state.workspace.role}</strong> · {state.workspace.user}</p>
            <p>Fictional internal-demo dataset. No real client data, connector writes, sends, or exports.</p>
          </div>
        </Surface>
        <Surface>
          <SurfaceHeader title="Reset workspace" subtitle="Restore pristine fictional data for the next presentation." />
          <div className="card-body">
            <Button variant="danger" onClick={actions.reset}><RotateCcw size={15} /> Reset demo workspace</Button>
          </div>
        </Surface>
      </div>
    </>
  );
}

function NotFound() {
  return (
    <>
      <Header
        eyebrow="Route"
        title="Page not found"
        subtitle="This standalone platform starts at the command centre and does not include a /agents flow."
        action={<NavLink className="btn btn-primary" to="/command-centre">Open Command Centre</NavLink>}
      />
    </>
  );
}

function GenericTable({ title, eyebrow, subtitle, headers, rows, action }: { title: string; eyebrow: string; subtitle: string; headers: string[]; rows: string[][]; action: () => void }) {
  return (
    <>
      <Header eyebrow={eyebrow} title={title} subtitle={subtitle} action={<Button onClick={action}><Check size={15} /> Run action</Button>} />
      <TableSurface headers={headers} rows={rows.map((row, index) => ({ id: `${title}-${index}`, cells: row, onClick: action }))} />
    </>
  );
}

function TableSurface({ headers, rows, className }: { headers: string[]; rows: Array<{ id: string; cells: string[]; onClick?: () => void; action?: React.ReactNode }>; className?: string }) {
  return (
    <Surface className={classNames('table-surface', className)}>
      <div className="table-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>{headers.map((header) => <th key={header}>{header}</th>)}<th /></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} onClick={row.onClick}>
                {row.cells.map((cell, index) => <td key={`${row.id}-${index}`} className={index === 0 ? 'primary-cell' : ''}>{cell}</td>)}
                <td className="action-cell" onClick={(event) => event.stopPropagation()}>{row.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Surface>
  );
}

function RowList<T>({ items, render }: { items: T[]; render: (item: T) => React.ReactNode }) {
  return <div className="row-list">{items.map((item, index) => <div key={index}>{render(item)}</div>)}</div>;
}

function LiveAiRunPanel({ run }: { run: AiRun }) {
  const progress = run.steps.length > 1 ? ((run.activeStep + 1) / run.steps.length) * 100 : 100;
  return (
    <article className="live-ai-panel" role="status" aria-live="polite">
      <div className="live-ai-top">
        <div>
          <p className="eyebrow">Live AI Run</p>
          <h3>{run.title}</h3>
          <span>{run.agentName} · {run.targetLabel}</span>
        </div>
        <Badge tone={run.status === 'complete' ? 'good' : 'warn'}>{run.status === 'complete' ? 'Ready' : 'Running'}</Badge>
      </div>
      <div className="ai-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      <ol className="ai-step-list">
        {run.steps.map((step, index) => (
          <li key={step} className={classNames(index < run.activeStep && 'done', index === run.activeStep && run.status === 'running' && 'active', run.status === 'complete' && 'done')}>
            <span>{index < run.activeStep || run.status === 'complete' ? <Check size={11} /> : index === run.activeStep ? <span className="ai-pulse-dot" /> : null}</span>
            {step}
          </li>
        ))}
      </ol>
    </article>
  );
}

function ApprovalRail({ approvals, actions, aiRun }: { approvals: ApprovalItem[]; actions: Actions; aiRun: AiRun | null }) {
  const pending = approvals.filter((approval) => approval.status === 'Drafted').slice(0, 5);
  return (
    <aside className="approval-rail">
      {aiRun && <LiveAiRunPanel run={aiRun} />}
      <div className="rail-header">
        <div>
          <p className="eyebrow">Human control</p>
          <h2>Approval Queue</h2>
        </div>
        <Badge tone="warn">{pending.length} pending</Badge>
      </div>
      <p className="rail-note">Personalised AI output cannot send without approval.</p>
      {pending.map((approval) => (
        <article className="approval-card" key={approval.id}>
          <div className="approval-title">
            <strong>{approval.agent}</strong>
            <Badge>{approval.confidence}</Badge>
          </div>
          <p>{approval.output}</p>
          <div className="reason-row">{approval.sources.map((source) => <Badge key={source}>{source}</Badge>)}</div>
          <div className="card-actions">
            <Button onClick={() => actions.approve(approval.id)}><Check size={14} /> Approve</Button>
            <Button variant="secondary" onClick={() => actions.reject(approval.id)}><X size={14} /> Reject</Button>
          </div>
        </article>
      ))}
    </aside>
  );
}

function DetailDrawer({ detail, state, actions, onClose }: { detail: Detail; state: DemoState; actions: Actions; onClose: () => void }) {
  if (!detail) return null;
  const hasId = 'id' in detail;
  const client = hasId ? state.clients.find((item) => item.id === detail.id) : undefined;
  const property = hasId ? state.properties.find((item) => item.id === detail.id) : undefined;
  const lead = hasId ? state.leads.find((item) => item.id === detail.id) : undefined;
  const deal = hasId ? state.deals.find((item) => item.id === detail.id) : undefined;
  const thread = hasId ? state.conversations.find((item) => item.id === detail.id) : undefined;
  const concierge = hasId ? state.concierge.find((item) => item.id === detail.id) : undefined;
  const club = hasId ? state.clubEnquiries.find((item) => item.id === detail.id) : undefined;
  const agent = hasId ? state.aiAgents.find((item) => item.id === detail.id) : undefined;
  const integration = hasId ? state.integrations.find((item) => item.id === detail.id) : undefined;
  const knowledge = hasId ? state.knowledgeSources.find((item) => item.id === detail.id) : undefined;
  const approval = hasId ? state.approvals.find((item) => item.id === detail.id) : undefined;
  const title = detail.type === 'quick-add' ? 'Create record' : detail.type === 'notifications' ? 'Notifications' : detail.type === 'reset' ? 'Reset workspace' : client?.name || property?.name || lead?.name || deal?.id || thread?.subject || concierge?.type || club?.request || agent?.name || integration?.label || knowledge?.title || approval?.agent || 'Record';

  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true">
      <button className="drawer-scrim" onClick={onClose} aria-label="Close detail drawer" />
      <aside className="drawer">
        <div className="drawer-header">
          <div><p className="eyebrow">{formatAction(detail.type)}</p><h2>{title}</h2></div>
          <Button variant="ghost" ariaLabel="Close" onClick={onClose}><X size={17} /></Button>
        </div>
        <div className="drawer-body">
          {detail.type === 'quick-add' && <DrawerQuickAdd actions={actions} />}
          {detail.type === 'notifications' && <RowList items={state.notifications} render={(item) => <button onClick={() => actions.audit('notification_opened', 'notification', item.id)}><strong>{item.title}</strong><span>{item.body}</span></button>} />}
          {client && <ClientDrawer client={client} state={state} actions={actions} />}
          {property && <PropertyDrawer property={property} state={state} actions={actions} />}
          {lead && <RecordBlock rows={[['Source', lead.source], ['Intent', lead.intentBand], ['Corridor', lead.corridor], ['Owner', lead.owner], ['Next action', lead.nextAction]]} actions={<><Button onClick={() => actions.qualifyLead(lead.id)}>Update intent</Button><Button variant="secondary" onClick={() => actions.addApproval('Website Concierge Agent', 'lead', lead.id, `Draft private follow-up for ${lead.name}; approval required.`, ['Lead source', 'Campaign'])}>Draft follow-up</Button></>} />}
          {deal && <RecordBlock rows={[['Client', state.clients.find((item) => item.id === deal.clientId)?.name || deal.clientId], ['Asset', state.properties.find((item) => item.id === deal.propertyId)?.name || deal.propertyId], ['Stage', deal.stage], ['Value', deal.value], ['Blocker', deal.blocker]]} actions={<><Button onClick={() => actions.advanceDeal(deal.id)}>Move stage</Button><Button variant="secondary" onClick={() => actions.export('deal', deal.id)}>Export briefing</Button></>} />}
          {thread && <RecordBlock rows={[['Client', state.clients.find((item) => item.id === thread.clientId)?.name || thread.clientId], ['Channel', thread.channel], ['Linked object', thread.linkedObject], ['Translation', thread.translationRequired ? 'Required' : 'Not required'], ['Summary', thread.summary]]} actions={<><Button onClick={() => actions.addApproval('Email Intelligence Agent', 'conversation', thread.id, `Reply draft for ${thread.subject}; held for approval.`, ['Conversation', 'Client profile'])}>Draft reply</Button><Button variant="secondary" onClick={() => actions.send('conversation', thread.id)}>Simulate approved send</Button></>} />}
          {concierge && <RecordBlock rows={[['Client', state.clients.find((item) => item.id === concierge.clientId)?.name || concierge.clientId], ['Priority', concierge.priority], ['Status', concierge.status], ['Owner', concierge.owner], ['Partner', concierge.partner]]} actions={<><Button onClick={() => actions.routeConcierge(concierge.id)}>Route request</Button><Button variant="secondary" onClick={() => actions.completeConcierge(concierge.id)}>Complete with proof</Button></>} />}
          {club && <RecordBlock rows={[['Client', state.clients.find((item) => item.id === club.clientId)?.name || club.clientId], ['Lane', club.lane], ['Status', club.status], ['Owner', club.owner], ['Source', club.source], ['Request', club.request]]} actions={<><Button onClick={() => actions.routeClub(club.id)}>Route access</Button><Button variant="secondary" onClick={() => actions.addApproval('Club Diamondz Concierge Agent', 'club_enquiry', club.id, `Draft Club Diamondz ${club.lane.toLowerCase()} response for ${state.clients.find((item) => item.id === club.clientId)?.name}. Approval required before sending.`, ['Club Diamondz enquiry', 'Consent record', 'Website CMS'])}>Draft response</Button></>} />}
          {agent && <RecordBlock rows={[['Purpose', agent.purpose], ['Status', agent.status], ['Channels', agent.channels.join(', ')], ['Confidence', agent.confidence], ['Approval', agent.approvalRequired ? 'Required for external use' : 'Internal only']]} actions={<Button onClick={() => actions.addApproval(agent.name, 'ai_agent', agent.id, agent.exampleOutput, agent.dataSources)}>Create draft</Button>} />}
          {integration && <RecordBlock rows={[['Status', integration.status], ['Purpose', integration.purpose], ['Scopes', integration.scopes.join(', ')], ['Caution', integration.crossBorderCaution || 'No additional warning']]} actions={<Button onClick={() => actions.syncIntegration(integration.id)}>Sync now</Button>} />}
          {knowledge && <RecordBlock rows={[['Type', knowledge.type], ['Corridor', knowledge.corridor], ['Confidence', knowledge.confidence], ['Indexed', knowledge.indexedAt]]} actions={<Button onClick={() => actions.addApproval('Knowledge Base / RAG Agent', 'knowledge_source', knowledge.id, `Source-backed answer from ${knowledge.title}.`, [knowledge.id])}>Ask source</Button>} />}
          {approval && <RecordBlock rows={[['Agent', approval.agent], ['Target', `${approval.targetType} · ${approval.targetId}`], ['Confidence', approval.confidence], ['Status', approval.status], ['Output', approval.output]]} actions={<><Button onClick={() => actions.approve(approval.id)}>Approve</Button><Button variant="secondary" onClick={() => actions.reject(approval.id)}>Reject</Button></>} />}
          {detail.type === 'reset' && <RecordBlock rows={[['Workspace', state.workspace.organisation], ['Storage', 'Local browser only'], ['External systems', 'No live sends or writes']]} actions={<Button variant="danger" onClick={actions.reset}>Reset workspace</Button>} />}
        </div>
      </aside>
    </div>
  );
}

function ClientDrawer({ client, state, actions }: { client: ClientProfile; state: DemoState; actions: Actions }) {
  const clientMatches = state.matches.filter((match) => match.clientId === client.id).slice(0, 3);
  return (
    <>
      <RecordBlock rows={[['Persona', client.persona], ['Corridor', client.corridor], ['Budget', client.budget], ['Language', client.language], ['Privacy', client.privacyLevel], ['Consent', client.consentStatus], ['Adviser', client.adviser]]} actions={<><Button onClick={() => actions.selectClient(client.id)}>Use in Matching Engine</Button><Button variant="secondary" onClick={() => actions.addApproval('Client Profile Enrichment Agent', 'client', client.id, `Suggested profile update for ${client.name}; sensitive fields require approval.`, ['Conversation', 'Engagement signals'])}>Suggest profile update</Button></>} />
      <Surface>
        <SurfaceHeader title="Signals and match candidates" />
        <div className="reason-row">{client.preferences.map((preference, index) => <Badge key={`${client.id}-${preference}-${index}`}>{preference}</Badge>)}</div>
        <RowList items={clientMatches} render={(match) => <button onClick={() => actions.open({ type: 'property', id: match.propertyId })}><strong>{state.properties.find((item) => item.id === match.propertyId)?.name}</strong><span>{match.confidence} confidence · {match.reasonChips.join(', ')}</span></button>} />
      </Surface>
    </>
  );
}

function PropertyDrawer({ property, state, actions }: { property: LuxuryProperty; state: DemoState; actions: Actions }) {
  const candidateMatches = state.matches.filter((match) => match.propertyId === property.id).slice(0, 4);
  return (
    <>
      <Surface>
        <div className="drawer-gallery">
          <img src={property.heroImage} alt={property.name} />
          <div>{property.gallery.slice(1, 3).map((url) => <img key={url} src={url} alt={property.name} />)}</div>
        </div>
        <div className="record-grid">
          <div><span>Address</span><strong>{property.displayAddress}, {property.market} {property.state} {property.postcode}</strong></div>
          <div><span>Guide</span><strong>{property.priceView} · {property.priceBand}</strong></div>
          <div><span>Source</span><strong>{property.sourceLabel} · {property.sourceListingId}</strong></div>
          <div><span>Access</span><strong>{property.accessTier} · {property.clubAccessRequired ? 'Club Diamondz access required' : 'Team access'}</strong></div>
          <div><span>Features</span><strong><FeatureLine property={property} /></strong></div>
        </div>
        <div className="reason-row">{property.fitTags.map((tag) => <Badge key={tag}>{tag}</Badge>)}</div>
        <div className="drawer-actions">
          <Button disabled={actions.isAiRunning(approvalKey('Luxury Property Matching Agent', 'property', property.id))} onClick={() => actions.addApproval('Luxury Property Matching Agent', 'property', property.id, `Prepare discreet buyer shortlist for ${property.displayAddress}, ${property.market}. Approval required before external share.`, ['Black Diamondz Website CMS', property.sourceListingId, 'Buyer profiles'])}>{actions.isAiRunning(approvalKey('Luxury Property Matching Agent', 'property', property.id)) ? 'Matching...' : 'Match buyers'}</Button>
          <Button variant="secondary" disabled={actions.isAiRunning(approvalKey('Club Diamondz Concierge Agent', 'property', property.id))} onClick={() => actions.addApproval('Club Diamondz Concierge Agent', 'property', property.id, `Draft members-only access note for ${property.name}. Audience, consent, and adviser approval required.`, ['Club Diamondz', property.sourceListingId])}>{actions.isAiRunning(approvalKey('Club Diamondz Concierge Agent', 'property', property.id)) ? 'Drafting...' : 'Club access draft'}</Button>
          <Button variant="secondary" disabled={actions.isAiRunning(exportKey('property', property.id))} onClick={() => actions.export('property', property.id)}>{actions.isAiRunning(exportKey('property', property.id)) ? 'Exporting...' : 'Export pack'}</Button>
        </div>
      </Surface>
      <Surface>
        <SurfaceHeader title="Buyer matches" subtitle="Reason chips only, no hidden scoring." />
        <RowList items={candidateMatches} render={(match) => {
          const client = state.clients.find((item) => item.id === match.clientId);
          return (
            <button onClick={() => client && actions.open({ type: 'client', id: client.id })}>
              <strong>{client?.name || match.clientId}</strong>
              <span>{match.confidence} confidence · {match.reasonChips.join(', ')}</span>
            </button>
          );
        }} />
      </Surface>
    </>
  );
}

function DrawerQuickAdd({ actions }: { actions: Actions }) {
  const options = [
    ['lead_created', 'lead', 'new', 'Lead'],
    ['client_note_added', 'client', 'C001', 'Client note'],
    ['deal_created', 'deal', 'new', 'Deal'],
    ['concierge_request_created', 'concierge_request', 'new', 'Concierge request'],
  ];
  return <Surface><SurfaceHeader title="Quick add" subtitle="Creates local audited records for presentation flow." /><div className="card-body">{options.map(([action, type, id, label]) => <Button key={action} variant="secondary" onClick={() => actions.audit(action, type, id)}><Plus size={14} /> {label}</Button>)}</div></Surface>;
}

function RecordBlock({ rows, actions }: { rows: string[][]; actions: React.ReactNode }) {
  return <Surface><div className="record-grid">{rows.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><div className="drawer-actions">{actions}</div></Surface>;
}

export default App;
