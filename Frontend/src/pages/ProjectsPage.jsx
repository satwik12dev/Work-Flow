import { useEffect, useState, useCallback } from 'react';
import { FolderKanban, Plus, Search, UserPlus, Trash2, BarChart2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { projectApi, teamApi, organizationApi, analyticsApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { Badge, Button, EmptyState, InputField, Modal, SelectField, Spinner } from '../components/ui';

const ALLOWED_TRANSITIONS = {
  PLANNING: ['ACTIVE', 'CANCELLED'],
  ACTIVE: ['ON_HOLD', 'COMPLETED', 'CANCELLED'],
  ON_HOLD: ['ACTIVE', 'CANCELLED'],
  COMPLETED: ['ACTIVE'],
  CANCELLED: ['PLANNING'],
};

export const ProjectsPage = () => {
  const { activeOrgId, activeRole } = useAuth();
  const toast = useToast();

  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [orgMembers, setOrgMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectAnalytics, setProjectAnalytics] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Forms
  const [form, setForm] = useState({
    name: '',
    description: '',
    priority: 'MEDIUM',
    status: 'PLANNING',
    teamId: '',
    managerId: '',
    endDate: '',
  });
  const [newMember, setNewMember] = useState({ userId: '', role: 'MEMBER' });

  const canManage = activeRole === 'ADMIN' || activeRole === 'MANAGER';

  const loadProjects = useCallback(async () => {
    if (!activeOrgId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [pRes, tRes, mRes] = await Promise.all([
        projectApi.list({
          limit: 50,
          ...(search ? { search } : {}),
          ...(statusFilter ? { status: statusFilter } : {}),
        }),
        teamApi.list({ limit: 50 }),
        organizationApi.listMembers(activeOrgId, { limit: 100 }),
      ]);
      setProjects(pRes.data?.data?.projects || []);
      setTeams(tRes.data?.data?.teams || []);
      setOrgMembers(mRes.data?.data?.members || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeOrgId, search, statusFilter, toast]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await projectApi.create({
        name: form.name,
        description: form.description,
        priority: form.priority,
        status: form.status,
        ...(form.teamId ? { teamId: form.teamId } : {}),
        ...(form.managerId ? { managerId: form.managerId } : {}),
        ...(form.endDate ? { endDate: form.endDate } : {}),
      });
      toast.success('Project created successfully');
      setForm({
        name: '',
        description: '',
        priority: 'MEDIUM',
        status: 'PLANNING',
        teamId: '',
        managerId: '',
        endDate: '',
      });
      setCreateOpen(false);
      loadProjects();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const openProjectDetail = async (projectId) => {
    try {
      const [detailRes, analyticsRes] = await Promise.all([
        projectApi.getById(projectId),
        analyticsApi.getProjectAnalytics(projectId),
      ]);
      setSelectedProject(detailRes.data?.data?.project || null);
      setProjectAnalytics(analyticsRes.data?.data?.analytics || null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!selectedProject || !newStatus) return;
    try {
      await projectApi.changeStatus(selectedProject._id, newStatus);
      toast.success(`Project status moved to ${newStatus}`);
      openProjectDetail(selectedProject._id);
      loadProjects();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMember.userId || !selectedProject) return;
    try {
      await projectApi.addMember(selectedProject._id, newMember);
      toast.success('Member added to project');
      setNewMember({ userId: '', role: 'MEMBER' });
      openProjectDetail(selectedProject._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await projectApi.removeMember(selectedProject._id, userId);
      toast.success('Member removed from project');
      openProjectDetail(selectedProject._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteProject = async (projectId) => {
    try {
      await projectApi.delete(projectId);
      toast.success('Project deleted');
      setSelectedProject(null);
      loadProjects();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (!activeOrgId) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="No Active Organization"
        description="Select or create an organization to manage projects."
      />
    );
  }

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Projects</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create projects, assign members, and track completion progress.
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            New Project
          </Button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="wf-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#0B1F3A]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-[#0B1F3A]"
        >
          <option value="">All Statuses</option>
          <option value="PLANNING">PLANNING</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="ON_HOLD">ON HOLD</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>

      {/* Project Grid */}
      {loading ? (
        <Spinner label="Loading projects..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description="Create a project and add organization members so tasks can be assigned."
          action={
            canManage && (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4" />
                Create Project
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => (
            <div
              key={p._id}
              onClick={() => openProjectDetail(p._id)}
              className="wf-card wf-card-interactive p-5 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Badge value={p.status} />
                  <Badge value={p.priority} />
                </div>
                <h3 className="text-base font-bold text-slate-900 line-clamp-1">{p.name}</h3>
                <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 min-h-[2rem]">
                  {p.description || 'No project description.'}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-500">Completion</span>
                    <span className="font-bold text-[#0B1F3A]">
                      {p.completionPercentage ?? 0}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#0B1F3A] rounded-full transition-all duration-300"
                      style={{ width: `${p.completionPercentage ?? 0}%` }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Lead: <strong className="text-slate-800">{p.managerId?.name || 'N/A'}</strong>
                  </span>
                  <span className="font-semibold text-[#0B1F3A]">Open →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Project"
        subtitle="Set up a new project in your organization."
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <InputField
            label="Project Name"
            required
            placeholder="Q4 Platform Launch"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-[#0B1F3A]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SelectField
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="URGENT">URGENT</option>
            </SelectField>
            <SelectField
              label="Initial Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="PLANNING">PLANNING</option>
              <option value="ACTIVE">ACTIVE</option>
            </SelectField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SelectField
              label="Project Manager"
              value={form.managerId}
              onChange={(e) => setForm({ ...form, managerId: e.target.value })}
            >
              <option value="">Me (Default)</option>
              {orgMembers.map((m) => (
                <option key={m.userId?._id} value={m.userId?._id}>
                  {m.userId?.name} ({m.role})
                </option>
              ))}
            </SelectField>
            <SelectField
              label="Team (Optional)"
              value={form.teamId}
              onChange={(e) => setForm({ ...form, teamId: e.target.value })}
            >
              <option value="">None</option>
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </SelectField>
          </div>
          <InputField
            label="Target End Date (Optional)"
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create Project
            </Button>
          </div>
        </form>
      </Modal>

      {/* Project Detail & Members Modal */}
      <Modal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.name || 'Project Details'}
        subtitle={selectedProject?.description || 'Manage members, status, and analytics'}
        maxWidth="max-w-2xl"
      >
        {selectedProject && (
          <div className="space-y-6">
            {/* Status & Analytics */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2.5">
                <Badge value={selectedProject.status} />
                <Badge value={selectedProject.priority} />
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1 ml-2">
                  <BarChart2 className="w-3.5 h-3.5 text-[#0B1F3A]" />
                  {projectAnalytics?.totalTasks ?? 0} tasks ({selectedProject.completionPercentage ?? 0}% done)
                </span>
              </div>
              {canManage && (
                <select
                  value=""
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#0B1F3A]"
                >
                  <option value="" disabled>
                    Transition status...
                  </option>
                  {(ALLOWED_TRANSITIONS[selectedProject.status] || []).map((st) => (
                    <option key={st} value={st}>
                      Move to {st}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Add Member */}
            {canManage && (
              <form onSubmit={handleAddMember} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
                <SelectField
                  label="Add Organization Member to Project"
                  value={newMember.userId}
                  onChange={(e) => setNewMember({ ...newMember, userId: e.target.value })}
                  className="flex-1 w-full"
                >
                  <option value="">Select user...</option>
                  {orgMembers.map((m) => (
                    <option key={m.userId?._id} value={m.userId?._id}>
                      {m.userId?.name} ({m.role})
                    </option>
                  ))}
                </SelectField>
                <SelectField
                  label="Project Role"
                  value={newMember.role}
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                  className="sm:w-36"
                >
                  <option value="MEMBER">MEMBER</option>
                  <option value="MANAGER">MANAGER</option>
                </SelectField>
                <Button type="submit" className="shrink-0">
                  <UserPlus className="w-4 h-4" />
                  Add
                </Button>
              </form>
            )}

            {/* Members Roster */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Project Members ({selectedProject.members?.length || 0})
              </h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-56 overflow-y-auto">
                {(selectedProject.members || []).map((m) => (
                  <div key={m.memberId} className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{m.user?.name}</p>
                      <p className="text-xs text-slate-500 truncate">{m.user?.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge value={m.role} />
                      {canManage && selectedProject.managerId?._id !== m.user?._id && (
                        <button
                          onClick={() => handleRemoveMember(m.user?._id)}
                          className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {activeRole === 'ADMIN' && (
              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <Button
                  variant="outlineDanger"
                  size="sm"
                  onClick={() => handleDeleteProject(selectedProject._id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Project
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
