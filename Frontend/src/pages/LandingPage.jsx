import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FolderKanban,
  ShieldCheck,
  BellRing,
  Users,
  Lock,
  MailCheck,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const CAPABILITIES = [
  {
    icon: Building2,
    title: 'Multi-Tenant Organizations',
    description:
      'Run isolated company workspaces in a single platform. Users can belong to multiple organizations with distinct roles.',
  },
  {
    icon: ShieldCheck,
    title: 'Strict Role-Based Access',
    description:
      'Granular Admin, Manager, and Employee permissions enforced at every API route and database query.',
  },
  {
    icon: FolderKanban,
    title: 'Projects & Task Workflows',
    description:
      'Track project completion percentages, status transitions, priorities, deadlines, comments, and Cloudinary attachments.',
  },
  {
    icon: MailCheck,
    title: 'Reliable Brevo Email & BullMQ',
    description:
      'Task assignments, reassignments, OTP verification, and org invitations are queued atomically via Outbox + Redis.',
  },
  {
    icon: BellRing,
    title: 'Real-Time Socket.IO Alerts',
    description:
      'Authenticated, organization-scoped WebSocket rooms deliver instant in-app notifications without cross-tenant leaks.',
  },
  {
    icon: Users,
    title: 'Team Workload & Analytics',
    description:
      'Role-tailored dashboards powered by MongoDB aggregation pipelines for organization, manager, and personal metrics.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Create your organization',
    detail: 'Launch an isolated workspace in seconds and become its Admin owner.',
  },
  {
    step: '02',
    title: 'Add or invite your team',
    detail: 'Directly assign roles to registered users or send Brevo email invitations.',
  },
  {
    step: '03',
    title: 'Launch projects & assign tasks',
    detail: 'Add members to projects, assign tasks, and track progress in real time.',
  },
];

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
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

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-[#0B1F3A] transition-colors">
              Features
            </a>
            <a href="#workflow" className="hover:text-[#0B1F3A] transition-colors">
              How it works
            </a>
            <a href="#security" className="hover:text-[#0B1F3A] transition-colors">
              Security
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
                  className="text-sm font-semibold text-slate-700 hover:text-[#0B1F3A] px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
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
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center animate-page-enter">
          {/* Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2F6FB] border border-[#E6EDF6] text-[#0B1F3A] text-xs font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-[#0B1F3A]" />
              Multi-Tenant Project &amp; Team Platform
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
              Ship projects faster with{' '}
              <span className="text-[#0B1F3A] underline decoration-[#1E3A8A]/30 decoration-4 underline-offset-4">
                clear ownership
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              WorkFlowX brings organizations, role-based access, task assignment, real-time alerts,
              and project analytics into one structured workspace built for engineering and operations
              teams.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 bg-[#0B1F3A] text-white text-sm font-semibold px-6 py-3 rounded-lg hover:bg-[#13315C] transition-all active:scale-[0.98] shadow-xs"
              >
                {isAuthenticated ? 'Go to Workspace' : 'Create free account'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-white text-slate-800 border border-slate-300 text-sm font-semibold px-6 py-3 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all"
              >
                Sign in to workspace
              </Link>
            </div>
          </div>

          {/* Product Preview Card (Craft Moment) */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-6 shadow-xl shadow-slate-900/5">
              {/* Mock Window Header */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#0B1F3A]" />
                    <span className="text-xs font-bold text-slate-900">Acme Engineering</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#0B1F3A] text-white">
                      ADMIN
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    Live Sync
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Project Progress Bar */}
                  <div className="p-4 rounded-xl bg-[#F2F6FB] border border-[#E6EDF6]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-[#0B1F3A]">
                        Core Platform v2.0
                      </span>
                      <span className="text-xs font-extrabold text-[#0B1F3A]">78%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white overflow-hidden">
                      <div className="h-full w-[78%] bg-[#0B1F3A] rounded-full" />
                    </div>
                  </div>

                  {/* Sample Task Rows */}
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
                    <div className="px-4 py-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          Configure Redis OTP Verification
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Assigned to Aarav · Due Tomorrow
                        </p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                        DONE
                      </span>
                    </div>

                    <div className="px-4 py-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          Integrate Brevo Assignment Emails
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Assigned to Sanya · High Priority
                        </p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                        IN PROGRESS
                      </span>
                    </div>

                    <div className="px-4 py-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          Finalize Security Audit &amp; Tests
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-[#0B1F3A]" /> 23/23 tests passing
                        </p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        IN REVIEW
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Capabilities Grid ─────────────────────────────────────────── */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
            Platform Capabilities
          </p>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
            Everything your teams need to stay aligned.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="wf-card wf-card-interactive p-6">
              <div className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-base font-bold text-slate-900">{title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works (Navy Band) ──────────────────────────────────── */}
      <section id="workflow" className="bg-[#0B1F3A] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Three-Step Setup
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight mt-2">
              From signup to active sprint in under two minutes.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-white/15 bg-white/5 p-6 transition-colors hover:bg-white/10"
              >
                <span className="text-xs font-extrabold tracking-widest text-slate-300">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-bold mt-2">{item.title}</h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Security & CTA Section ────────────────────────────────────── */}
      <section id="security" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="wf-card p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1F3A] bg-[#F2F6FB] px-3 py-1 rounded-md mb-3">
              <Lock className="w-3.5 h-3.5" />
              Enterprise-Grade Security
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Protected by rotating JWTs, Redis OTPs, and strict tenant isolation.
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Every session uses short-lived access tokens, HTTP-only refresh cookies with reuse
              detection, Helmet HSTS headers, NoSQL sanitization, and dedicated login/OTP rate
              limiting.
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
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-bold text-[#0B1F3A]">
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
