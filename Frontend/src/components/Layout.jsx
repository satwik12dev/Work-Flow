import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Building2,
  Bell,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Plus,
  UserCircle,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Badge } from './ui';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/teams', label: 'Teams', icon: Users },
  { to: '/organizations', label: 'Organization', icon: Building2 },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

export const Layout = () => {
  const { user, organizations, activeOrg, activeRole, selectOrganization, logout } = useAuth();
  const { unreadCount } = useSocket();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar (White + Bold Navy Active State) ─────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center font-extrabold text-sm tracking-tight shadow-xs">
              W
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#0B1F3A]">
              WorkFlow<span className="text-[#1E3A8A]">X</span>
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-slate-700 p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Workspace
          </p>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-[#0B1F3A] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-[18px] h-[18px] transition-colors ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-[#0B1F3A]'
                      }`}
                      strokeWidth={1.75}
                    />
                    {label}
                  </span>
                  {to === '/notifications' && unreadCount > 0 && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white text-[#0B1F3A]' : 'bg-[#0B1F3A] text-white'
                      }`}
                    >
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom User Card */}
        <div className="p-3 border-t border-slate-100 space-y-1">
          <NavLink
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            <UserCircle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold leading-tight">{user?.name}</p>
              <p className="truncate text-[11px] opacity-75">{user?.email}</p>
            </div>
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-[18px] h-[18px]" strokeWidth={1.75} />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main Content Area ────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Organization Switcher */}
            <div className="relative">
              <button
                onClick={() => setOrgMenuOpen((o) => !o)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#0B1F3A]/40 hover:bg-slate-50 transition-all duration-150 cursor-pointer"
              >
                <Building2 className="w-4 h-4 text-[#0B1F3A]" strokeWidth={2} />
                <span className="text-sm font-semibold text-slate-900 max-w-[160px] sm:max-w-[220px] truncate">
                  {activeOrg?.organization?.name || 'No Organization'}
                </span>
                {activeRole && <Badge value={activeRole} className="hidden sm:inline-flex" />}
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                    orgMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {orgMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setOrgMenuOpen(false)}
                  />
                  <div className="absolute left-0 mt-2 w-72 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-900/10 py-2 z-40 animate-modal-pop">
                    <div className="px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Switch Organization
                    </div>
                    {organizations.length === 0 ? (
                      <p className="px-3.5 py-2 text-xs text-slate-500">
                        You don&apos;t belong to any organization yet.
                      </p>
                    ) : (
                      <div className="max-h-60 overflow-y-auto">
                        {organizations.map((m) => {
                          const selected = m.organization?._id === activeOrg?.organization?._id;
                          return (
                            <button
                              key={m.organization?._id}
                              onClick={() => {
                                selectOrganization(m);
                                setOrgMenuOpen(false);
                              }}
                              className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                                selected ? 'bg-[#F2F6FB]' : 'hover:bg-slate-50'
                              }`}
                            >
                              <div className="min-w-0 pr-2">
                                <p className="text-sm font-semibold text-slate-900 truncate">
                                  {m.organization?.name}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                  {m.organization?.slug}
                                </p>
                              </div>
                              <Badge value={m.role} />
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <div className="border-t border-slate-100 mt-1.5 pt-1.5 px-2">
                      <button
                        onClick={() => {
                          setOrgMenuOpen(false);
                          navigate('/organizations');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#0B1F3A] hover:bg-[#F2F6FB] transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Create or Manage Organizations
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2">
            {activeRole && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F2F6FB] text-[#0B1F3A] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {activeRole}
              </div>
            )}
            <button
              onClick={() => navigate('/notifications')}
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#0B1F3A] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" strokeWidth={1.75} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white" />
              )}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full min-w-0 mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
