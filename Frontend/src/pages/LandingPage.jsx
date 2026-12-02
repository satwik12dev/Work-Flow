import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FolderKanban,
  ShieldCheck,
  BellRing,
  Lock,
  MailCheck,
  Clock,
  Check,
  Layers,
  BarChart3,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_PREVIEWS = {
  ADMIN: {
    badge: 'ADMIN',
    orgName: 'Acme Engineering',
    project: 'Core Platform v2.0',
    progress: 78,
    statLabel: 'Org Employees',
    statValue: '42',
    liveEvent: 'Brevo Email Queued · Role upgraded to MANAGER for Sanya',
    tasks: [
      {
        title: 'Configure Redis OTP Verification',
        meta: 'Assigned to Aarav · Security',
        status: 'DONE',
        statusStyle: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      },
      {
        title: 'Roll out Multi-Tenant Role Matrix',
        meta: 'Assigned to Sanya · High Priority',
        status: 'IN PROGRESS',
        statusStyle: 'bg-blue-50 text-blue-800 border-blue-200',
      },
      {
        title: 'Audit Production SSL & Rate Limits',
        meta: 'Assigned to Rohan · Due Tomorrow',
        status: 'IN REVIEW',
        statusStyle: 'bg-amber-50 text-amber-800 border-amber-200',
      },
    ],
  },
  MANAGER: {
    badge: 'MANAGER',
    orgName: 'Acme Engineering',
    project: 'Mobile Checkout Sprint',
    progress: 64,
    statLabel: 'Team Workload',
    statValue: '18 tasks',
    liveEvent: 'Socket.IO Alert · Aarav moved "API Gateway" to IN REVIEW',
    tasks: [
      {
        title: 'Assign API Integration to Dev Team',
        meta: '3 members active · Due Fri',
        status: 'IN PROGRESS',
        statusStyle: 'bg-blue-50 text-blue-800 border-blue-200',
      },
      {
        title: 'Review Cloudinary Upload Limits',
        meta: 'Commented 12m ago · Medium',
        status: 'IN REVIEW',
        statusStyle: 'bg-amber-50 text-amber-800 border-amber-200',
      },
      {
        title: 'Approve Sprint Milestone 2',
        meta: 'Completed yesterday',
        status: 'DONE',
        statusStyle: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      },
    ],
  },
  EMPLOYEE: {
    badge: 'EMPLOYEE',
    orgName: 'Acme Engineering',
    project: 'My Assigned Queue',
    progress: 85,
    statLabel: 'Due This Week',
    statValue: '3 tasks',
    liveEvent: 'New Assignment · "Build Brevo Email Parser" assigned to you',
    tasks: [
      {
        title: 'Build Brevo Email Template Parser',
        meta: 'Assigned by Manager · High',
        status: 'IN PROGRESS',
        statusStyle: 'bg-blue-50 text-blue-800 border-blue-200',
      },
      {
        title: 'Upload Architecture Spec PDF',
        meta: '2 attachments · Due Tomorrow',
        status: 'TODO',
        statusStyle: 'bg-slate-100 text-slate-700 border-slate-200',
      },
      {
        title: 'Verify OTP Cooldown Edge Cases',
        meta: 'Marked DONE · Comments closed',
        status: 'DONE',
        statusStyle: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      },
    ],
  },
};

const CAPABILITIES = [
  {
    icon: Building2,
    title: 'Multi-Tenant Isolation',
    description:
      'Every company workspace is strictly isolated via organization-scoped queries and memberships.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Access Control',
    description:
      'Admin, Manager, and Employee permissions enforced across every endpoint and UI action.',
  },
  {
    icon: FolderKanban,
    title: 'Projects & Task Workflows',
    description:
      'Validated status transitions, live completion bars, comments, and Cloudinary file attachments.',
  },
  {
    icon: BellRing,
    title: 'Real-Time Socket.IO Alerts',
    description:
      'Authenticated, organization-scoped WebSocket rooms push task and project updates instantly.',
  },
  {
    icon: BarChart3,
    title: 'Aggregation Dashboards',
    description:
      'Dedicated Organization, Manager, Employee, and Project analytics powered by MongoDB pipelines.',
  },
];

const ROLE_CARDS = [
  {
    role: 'ADMIN',
    summary: 'Full workspace control & governance',
    points: [
      'Create & configure organization settings',
      'Directly add or invite users & assign roles',
      'Manage all teams, projects & org analytics',
    ],
  },
  {
    role: 'MANAGER',
    summary: 'Project execution & team delivery',
    points: [
      'Create projects & manage project members',
      'Assign & reassign tasks with Brevo alerts',
      'Track team workload & moderate comments',
    ],
  },
  {
    role: 'EMPLOYEE',
    summary: 'Focused daily task execution',
    points: [
      'View assigned projects & personal task queue',
      'Update task statuses & upload attachments',
      'Collaborate via comments & live notifications',
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Create your organization',
    detail: 'Verify your email via 6-digit Redis OTP and launch an isolated workspace.',
    previewTitle: 'Workspace Initialized',
    previewLines: [
      'Organization "Acme Engineering" created',
      'Creator automatically assigned ADMIN role',
      'JWT + HttpOnly Refresh Rotation active',
    ],
  },
  {
    step: '02',
    title: 'Assign team members & roles',
    detail: 'Add registered users directly by email or dispatch Brevo invitation links.',
    previewTitle: 'Members & Roles Synced',
    previewLines: [
      'Sanya added as MANAGER (Brevo email sent)',
      'Aarav added as EMPLOYEE (Brevo email sent)',
      'Team "Backend Core" & Project members linked',
    ],
  },
  {
    step: '03',
    title: 'Launch projects & assign tasks',
    detail: 'Assign tasks to project members, track statuses, and monitor live analytics.',
    previewTitle: 'Live Execution Pipeline',
    previewLines: [
      'Task assigned → EmailOutbox → BullMQ → Brevo',
      'Socket.IO pushes instant notification to assignee',
      'Project completion % & dashboards update live',
    ],
  },
];

const FAQS = [
  {
    q: 'How is data isolated between multiple companies?',
    a: 'Every organization-owned resource (Teams, Projects, Tasks, Comments, Attachments, Notifications) stores an organizationId and is strictly scoped by the orgContext middleware via X-Organization-Id.',
  },
  {
    q: 'What happens if an email fails to send during task assignment?',
    a: 'WorkFlowX uses a Transactional Outbox pattern backed by BullMQ and Redis. Assignments return immediately while the background worker retries failed Brevo deliveries with exponential backoff.',
  },
  {
    q: 'Can one user belong to multiple organizations with different roles?',
    a: 'Yes. Memberships are stored in OrganizationMember, allowing a user to be an ADMIN in one organization and an EMPLOYEE or MANAGER in another.',
  },
  {
    q: 'How does real-time collaboration work?',
    a: 'Authenticated Socket.IO connections verify organization membership before joining org-scoped rooms, delivering instant updates for task assignments, comments, and deadline alerts.',
  },
];

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const [previewRole, setPreviewRole] = useState('ADMIN');
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const activePreview = ROLE_PREVIEWS[previewRole];
  const currentStep = WORKFLOW_STEPS[activeStep];

  return (
    <div
      className="min-h-screen text-[#0B1F3A] flex flex-col"
      style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 50%, #FFFFFF 100%)' }}
    >
      {/* ── Top Navigation ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center font-extrabold text-sm">
              W
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#0B1F3A]">
              WorkFlow<span className="text-[#1E3A8A]">X</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#173A66]/80">
            <a href="#features" className="hover:text-[#0B1F3A] transition-colors">
              Features
            </a>
            <a href="#roles" className="hover:text-[#0B1F3A] transition-colors">
              Roles
            </a>
            <a href="#workflow" className="hover:text-[#0B1F3A] transition-colors">
              Workflow
            </a>
            <a href="#faq" className="hover:text-[#0B1F3A] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 bg-[#0B1F3A] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#13315C] transition-all active:scale-[0.98]"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-[#0B1F3A] px-3.5 py-2 rounded-lg hover:bg-[#F2F6FB] transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 bg-[#0B1F3A] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#13315C] transition-all active:scale-[0.98]"
                >
                  Get started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero Section ──────────────────────────────────────────────── */}
      <section className="relative border-b border-slate-200/80 overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center animate-page-enter">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#DCE6F2] text-[#0B1F3A] text-xs font-bold tracking-wide shadow-2xs">
              <Layers className="w-3.5 h-3.5 text-[#1E3A8A]" />
              Multi-Tenant Project &amp; Team Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-[#0B1F3A] tracking-tight leading-[1.06]">
              Run every team and project with{' '}
              <span className="text-[#1E3A8A] underline decoration-[#0B1F3A]/25 decoration-4 underline-offset-4">
                zero chaos
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-[#173A66]/85 font-medium leading-relaxed max-w-xl">
              WorkFlowX unifies multi-organization workspaces, role-based access, task assignment
              with automated Brevo emails, and real-time Socket.IO updates in one fast, structured
              platform.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 bg-[#0B1F3A] text-white text-sm font-semibold px-6 py-3 rounded-lg hover:bg-[#13315C] transition-all active:scale-[0.98] shadow-sm"
              >
                {isAuthenticated ? 'Go to Workspace' : 'Create free account'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 bg-white text-[#0B1F3A] border border-slate-300 text-sm font-semibold px-6 py-3 rounded-lg hover:bg-[#F2F6FB] hover:border-[#0B1F3A]/40 transition-all"
                >
                  Sign in to workspace
                </Link>
              )}
            </div>

            <div className="pt-5 grid grid-cols-3 gap-4 border-t border-slate-200/80 max-w-lg">
              <div>
                <p className="text-lg font-extrabold text-[#0B1F3A]">3 Roles</p>
                <p className="text-xs font-medium text-[#173A66]/75">Admin, Manager, Employee</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#0B1F3A]">Real-Time</p>
                <p className="text-xs font-medium text-[#173A66]/75">Socket.IO + BullMQ</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#0B1F3A]">Isolated</p>
                <p className="text-xs font-medium text-[#173A66]/75">Per-Org Tenant Scope</p>
              </div>
            </div>
          </div>

          {/* Right Interactive Workspace Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 sm:p-6 shadow-xl shadow-[#0B1F3A]/8">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#173A66]/70">
                  Interactive Role Preview
                </span>
                <div className="inline-flex rounded-lg bg-[#F8FAFC] border border-slate-200 p-0.5">
                  {['ADMIN', 'MANAGER', 'EMPLOYEE'].map((r) => (
                    <button
                      key={r}
                      onClick={() => setPreviewRole(r)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                        previewRole === r
                          ? 'bg-[#0B1F3A] text-white shadow-2xs'
                          : 'text-[#173A66] hover:text-[#0B1F3A]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Building2 className="w-4 h-4 text-[#0B1F3A] shrink-0" />
                    <span className="text-xs font-bold text-[#0B1F3A] truncate">
                      {activePreview.orgName}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#0B1F3A] text-white shrink-0">
                      {activePreview.badge}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#173A66] bg-[#F2F6FB] px-2.5 py-0.5 rounded-md shrink-0">
                    {activePreview.statLabel}:{' '}
                    <strong className="text-[#0B1F3A]">{activePreview.statValue}</strong>
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Live Event Pill */}
                  <div className="px-3 py-2 rounded-lg bg-[#F2F6FB] border border-[#DCE6F2] flex items-center gap-2 text-[11px] font-semibold text-[#0B1F3A]">
                    <BellRing className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
                    <span className="truncate">{activePreview.liveEvent}</span>
                  </div>

                  {/* Project Progress Bar */}
                  <div className="p-4 rounded-xl bg-white border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-[#0B1F3A]">
                        {activePreview.project}
                      </span>
                      <span className="text-xs font-extrabold text-[#0B1F3A]">
                        {activePreview.progress}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#0B1F3A] rounded-full transition-all duration-300"
                        style={{ width: `${activePreview.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Task Rows */}
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
                    {activePreview.tasks.map((task) => (
                      <div
                        key={task.title}
                        className="px-4 py-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0B1F3A] truncate">{task.title}</p>
                          <p className="text-[11px] text-[#173A66]/70 mt-0.5 flex items-center gap-1 truncate">
                            <Clock className="w-3 h-3 shrink-0" />
                            {task.meta}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 whitespace-nowrap text-[10px] font-bold px-2 py-0.5 rounded border ${task.statusStyle}`}
                        >
                          {task.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Capabilities Bento Grid ───────────────────────────────────── */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
            Platform Capabilities
          </p>
          <h2 className="text-3xl font-extrabold text-[#0B1F3A] tracking-tight mt-2">
            Engineered for accountability at every layer.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="wf-card wf-card-interactive p-6 bg-white">
              <div className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-base font-bold text-[#0B1F3A]">{title}</h3>
              <p className="text-sm text-[#173A66]/80 mt-2 leading-relaxed">{description}</p>
            </div>
          ))}

          <div className="wf-card wf-card-interactive bg-white border-2 border-[#0B1F3A] p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center mb-4">
                <MailCheck className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-base font-bold text-[#0B1F3A]">Outbox + BullMQ + Brevo</h3>
              <p className="text-sm text-[#173A66]/80 mt-2 leading-relaxed">
                Zero lost notifications. Every task assignment, role change, team update, and
                deadline reminder is persisted atomically and delivered asynchronously.
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-bold text-[#0B1F3A]">
              <CheckCircle2 className="w-4 h-4 text-[#1E3A8A] shrink-0" />
              Exponential retry &amp; event deduplication
            </div>
          </div>
        </div>
      </section>

      {/* ── Role Permissions Breakdown ────────────────────────────────── */}
      <section id="roles" className="bg-white/80 border-y border-slate-200/80 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              Role-Based Structure
            </p>
            <h2 className="text-3xl font-extrabold text-[#0B1F3A] tracking-tight mt-2">
              Clear boundaries for every member.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ROLE_CARDS.map((card) => (
              <div key={card.role} className="wf-card wf-card-interactive p-6 flex flex-col justify-between">
                <div>
                  <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded bg-[#0B1F3A] text-white">
                    {card.role}
                  </span>
                  <p className="text-sm font-bold text-[#0B1F3A] mt-3">{card.summary}</p>
                  <ul className="mt-4 space-y-2.5">
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-xs font-medium text-[#173A66]/85">
                        <Check className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Interactive 3-Step Workflow ───────────────────────────────── */}
      <section id="workflow" className="border-b border-slate-200/80 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              Three-Step Setup
            </p>
            <h2 className="text-3xl font-extrabold text-[#0B1F3A] tracking-tight mt-2">
              From signup to active sprint in under two minutes.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Stepper Controls */}
            <div className="lg:col-span-6 space-y-3">
              {WORKFLOW_STEPS.map((item, idx) => {
                const selected = activeStep === idx;
                return (
                  <button
                    key={item.step}
                    onClick={() => setActiveStep(idx)}
                    className={`w-full text-left p-5 rounded-xl border transition-all duration-150 cursor-pointer ${
                      selected
                        ? 'bg-white border-2 border-[#0B1F3A] shadow-md shadow-[#0B1F3A]/5'
                        : 'bg-white/70 border-slate-200 hover:border-[#0B1F3A]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold tracking-widest px-2.5 py-0.5 rounded ${
                          selected
                            ? 'bg-[#0B1F3A] text-white'
                            : 'bg-[#F2F6FB] text-[#1E3A8A]'
                        }`}
                      >
                        STEP {item.step}
                      </span>
                      {selected && (
                        <span className="text-xs font-bold text-[#1E3A8A]">Active</span>
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-[#0B1F3A] mt-3">{item.title}</h3>
                    <p className="text-xs text-[#173A66]/80 mt-1.5 leading-relaxed">{item.detail}</p>
                  </button>
                );
              })}
            </div>

            {/* Live Step Outcome Card */}
            <div className="lg:col-span-6 wf-card bg-white p-6 sm:p-8 border-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1E3A8A] mb-2">
                <Sparkles className="w-4 h-4" />
                Step {currentStep.step} Outcome
              </div>
              <h3 className="text-xl font-extrabold text-[#0B1F3A]">{currentStep.previewTitle}</h3>

              <div className="mt-5 space-y-3">
                {currentStep.previewLines.map((line) => (
                  <div
                    key={line}
                    className="flex items-center gap-3 p-3.5 rounded-lg bg-[#F2F6FB] border border-[#DCE6F2] text-xs font-semibold text-[#0B1F3A]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#1E3A8A] shrink-0" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Accordion ─────────────────────────────────────────────── */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">FAQ</p>
          <h2 className="text-3xl font-extrabold text-[#0B1F3A] tracking-tight mt-2">
            Common questions
          </h2>
        </div>

        <div className="wf-card bg-white divide-y divide-slate-100 overflow-hidden">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <span className="text-sm font-bold text-[#0B1F3A]">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#0B1F3A] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-xs sm:text-sm text-[#173A66]/85 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Security & Final CTA Section ──────────────────────────────── */}
      <section id="security" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <div className="wf-card bg-white border-2 border-[#0B1F3A] p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1F3A] bg-[#F2F6FB] px-3 py-1 rounded-md mb-3">
              <Lock className="w-3.5 h-3.5" />
              Enterprise-Grade Security
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] tracking-tight">
              Protected by rotating JWTs, Redis OTPs, and strict tenant isolation.
            </h2>
            <p className="text-sm text-[#173A66]/80 mt-3 leading-relaxed">
              Short-lived access tokens, HTTP-only refresh cookies with reuse detection, Helmet
              HSTS headers, NoSQL sanitization, and dedicated login/OTP rate limiting.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-2 bg-[#0B1F3A] text-white text-sm font-semibold px-6 py-3 rounded-lg hover:bg-[#13315C] transition-all active:scale-[0.98]"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Start with WorkFlowX'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            {!isAuthenticated && (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-white text-[#0B1F3A] border border-slate-300 text-sm font-semibold px-6 py-3 rounded-lg hover:bg-[#F2F6FB] transition-all"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-[#173A66]/75">
          <div className="flex items-center gap-2 font-extrabold text-[#0B1F3A]">
            <span className="w-6 h-6 rounded bg-[#0B1F3A] text-white flex items-center justify-center text-[11px]">
              W
            </span>
            WorkFlowX
          </div>
          <p>Multi-Tenant Project &amp; Team Management Platform</p>
        </div>
      </footer>
    </div>
  );
};
