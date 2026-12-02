import { Link } from 'react-router-dom';
import { ShieldCheck, Layers, BellRing, ArrowLeft } from 'lucide-react';

export const AuthShell = ({ title, subtitle, children, footer }) => (
  <div className="min-h-screen bg-[#F8FAFC] flex">
    {/* Left Navy Brand Panel (Desktop) */}
    <div className="hidden lg:flex lg:w-[44%] bg-[#0B1F3A] text-white p-12 flex-col justify-between relative overflow-hidden">
      <div className="relative z-10">
        <Link to="/" className="inline-flex items-center gap-3 hover:opacity-90 transition-opacity">
          <div className="w-10 h-10 rounded-xl bg-white text-[#0B1F3A] flex items-center justify-center font-extrabold text-lg">
            W
          </div>
          <span className="text-2xl font-extrabold tracking-tight">WorkFlowX</span>
        </Link>

        <div className="mt-16 max-w-md">
          <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
            Multi-tenant project execution built for clarity.
          </h1>
          <p className="mt-4 text-slate-300 text-sm leading-relaxed">
            Organize teams, isolate company workspaces, assign tasks with automated notifications,
            and track delivery across every project.
          </p>
        </div>
      </div>

      <div className="relative z-10 space-y-5 max-w-md">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-lg bg-white/10 text-white shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">Strict Role-Based Access</p>
            <p className="text-xs text-slate-300 mt-0.5">
              Admin, Manager, and Employee permissions enforced across every organization.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-lg bg-white/10 text-white shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">Projects, Tasks &amp; Teams</p>
            <p className="text-xs text-slate-300 mt-0.5">
              Track progress, comments, and Cloudinary attachments in one place.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-lg bg-white/10 text-white shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">Real-Time Alerts</p>
            <p className="text-xs text-slate-300 mt-0.5">
              Instant Socket.IO updates and transactional Brevo email notifications.
            </p>
          </div>
        </div>
      </div>

      {/* Subtle geometric navy accent lines */}
      <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full border border-white/10 pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-56 h-56 rounded-full border border-white/10 pointer-events-none" />
    </div>

    {/* Right White Form Surface */}
    <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-md animate-page-enter">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="lg:hidden inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center font-extrabold">
              W
            </div>
            <span className="text-xl font-extrabold text-[#0B1F3A]">WorkFlowX</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0B1F3A] transition-colors ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to home
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sm:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">{title}</h2>
            {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
          </div>

          {children}

          {footer && (
            <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
              {footer}
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          WorkFlowX Platform · <Link to="/login" className="hover:text-[#0B1F3A]">Secure Access</Link>
        </p>
      </div>
    </div>
  </div>
);
