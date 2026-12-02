import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { analyticsApi } from '../api/services';
import { Badge, Button, EmptyState, Spinner } from '../components/ui';

const StatCard = ({ label, value, icon: Icon, tone = 'navy' }) => {
  const tones = {
    navy: 'bg-[#F2F6FB] text-[#0B1F3A]',
    blue: 'bg-blue-50 text-blue-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
  }[tone];

  return (
    <div className="wf-card wf-card-interactive p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${tones}`}>
          <Icon className="w-4 h-4" strokeWidth={2} />
        </div>
      </div>
      <p className="text-3xl font-extrabold text-slate-900 mt-3 tracking-tight">{value ?? 0}</p>
    </div>
  );
};

export const DashboardPage = () => {
  const { user, activeOrg, activeOrgId, activeRole } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [orgStats, setOrgStats] = useState(null);
  const [managerStats, setManagerStats] = useState(null);
  const [myStats, setMyStats] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      if (!activeOrgId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const requests = [analyticsApi.getMyDashboard()];
        if (activeRole === 'ADMIN') {
          requests.push(analyticsApi.getOrgDashboard());
        } else {
          requests.push(Promise.resolve(null));
        }
        if (activeRole === 'ADMIN' || activeRole === 'MANAGER') {
          requests.push(analyticsApi.getManagerDashboard());
        } else {
          requests.push(Promise.resolve(null));
        }

        const [myRes, orgRes, mgrRes] = await Promise.all(requests);
        setMyStats(myRes?.data?.data?.analytics || null);
        setOrgStats(orgRes?.data?.data?.analytics || null);
        setManagerStats(mgrRes?.data?.data?.analytics || null);
      } catch {
        // handled gracefully
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [activeOrgId, activeRole]);

  if (!activeOrgId) {
    return (
      <div className="animate-page-enter max-w-2xl mx-auto py-8">
        <EmptyState
          icon={Building2}
          title={`Welcome, ${user?.name || 'there'}`}
          description="Create your first organization workspace or accept an invitation to start managing teams, projects, and tasks."
          action={
            <Button onClick={() => navigate('/organizations')} size="lg">
              <Plus className="w-4 h-4" />
              Create or Join Organization
            </Button>
          }
        />
      </div>
    );
  }

  if (loading) return <Spinner label="Loading workspace analytics..." />;

  return (
    <div className="space-y-8 animate-page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {activeOrg?.organization?.name} Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Signed in as <span className="font-semibold text-slate-700">{user?.name}</span> · Role:{' '}
            <span className="font-semibold text-[#0B1F3A]">{activeRole}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {(activeRole === 'ADMIN' || activeRole === 'MANAGER') && (
            <Button onClick={() => navigate('/projects')}>
              <FolderKanban className="w-4 h-4" />
              Manage Projects
            </Button>
          )}
          <Button variant="secondary" onClick={() => navigate('/tasks')}>
            View Tasks
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* ADMIN: Organization-Wide Metrics */}
      {activeRole === 'ADMIN' && orgStats && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Organization Metrics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Employees" value={orgStats.totalEmployees} icon={Users} tone="navy" />
            <StatCard label="Active Projects" value={orgStats.activeProjects} icon={FolderKanban} tone="blue" />
            <StatCard label="Completed Tasks" value={orgStats.completedTasks} icon={CheckCircle2} tone="emerald" />
            <StatCard label="Overdue Tasks" value={orgStats.overdueTasks} icon={AlertTriangle} tone="red" />
          </div>
        </section>
      )}

      {/* Personal Workload */}
      {myStats && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            My Task Summary
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Assigned to Me" value={myStats.myTasks} icon={CheckCircle2} tone="navy" />
            <StatCard label="In Progress" value={myStats.inProgressTasks} icon={Clock} tone="blue" />
            <StatCard label="Completed" value={myStats.completedTasks} icon={CheckCircle2} tone="emerald" />
            <StatCard label="Overdue" value={myStats.overdueTasks} icon={AlertTriangle} tone="red" />
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <div className="wf-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Upcoming Deadlines (7 Days)</h3>
            <button
              onClick={() => navigate('/tasks')}
              className="text-xs font-semibold text-[#0B1F3A] hover:underline cursor-pointer"
            >
              All tasks
            </button>
          </div>
          {!myStats?.upcomingDeadlines?.length ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No tasks due in the next 7 days.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {myStats.upcomingDeadlines.map((t) => (
                <div
                  key={t._id}
                  onClick={() => navigate('/tasks')}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{t.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.projectId?.name || 'Project'} · Due{' '}
                      {new Date(t.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge value={t.priority} />
                    <Badge value={t.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Manager Team Workload */}
        {(activeRole === 'ADMIN' || activeRole === 'MANAGER') && (
          <div className="wf-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Team Workload (Managed Projects)</h3>
              <span className="text-xs font-semibold text-slate-500">
                {managerStats?.managedProjectsCount || 0} projects
              </span>
            </div>
            {!managerStats?.teamWorkload?.length ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No assigned task workload yet across managed projects.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {managerStats.teamWorkload.map((w) => (
                  <div key={w.userId} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{w.name}</p>
                      <p className="text-xs text-slate-500 truncate">{w.email}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold shrink-0">
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                        {w.totalAssigned} tasks
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700">
                        {w.completed} done
                      </span>
                      {w.overdue > 0 && (
                        <span className="px-2.5 py-1 rounded-md bg-red-50 text-red-700">
                          {w.overdue} overdue
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
