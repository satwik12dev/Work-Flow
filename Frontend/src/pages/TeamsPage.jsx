import { useEffect, useState, useCallback } from 'react';
import { Users, Plus, UserPlus, Trash2, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { teamApi, organizationApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { Button, EmptyState, InputField, Modal, SelectField, Spinner } from '../components/ui';

export const TeamsPage = () => {
  const { activeOrgId, activeRole } = useAuth();
  const toast = useToast();

  const [teams, setTeams] = useState([]);
  const [orgMembers, setOrgMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [workloadData, setWorkloadData] = useState(null);
  const [memberUserId, setMemberUserId] = useState('');
  const [form, setForm] = useState({ name: '', description: '', managerId: '' });
  const [submitting, setSubmitting] = useState(false);

  const canManage = activeRole === 'ADMIN' || activeRole === 'MANAGER';

  const loadTeams = useCallback(async () => {
    if (!activeOrgId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [tRes, mRes] = await Promise.all([
        teamApi.list({ limit: 50 }),
        organizationApi.listMembers(activeOrgId, { limit: 100 }),
      ]);
      setTeams(tRes.data?.data?.teams || []);
      setOrgMembers(mRes.data?.data?.members || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeOrgId, toast]);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await teamApi.create({
        name: form.name,
        description: form.description,
        ...(form.managerId ? { managerId: form.managerId } : {}),
      });
      toast.success('Team created successfully');
      setForm({ name: '', description: '', managerId: '' });
      setCreateOpen(false);
      loadTeams();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const openTeamDetails = async (teamId) => {
    try {
      const [detailRes, workloadRes] = await Promise.all([
        teamApi.getById(teamId),
        canManage ? teamApi.getWorkload(teamId) : Promise.resolve(null),
      ]);
      setSelectedTeam(detailRes.data?.data?.team || null);
      setWorkloadData(workloadRes?.data?.data?.workload || null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberUserId || !selectedTeam) return;
    try {
      await teamApi.addMember(selectedTeam._id, memberUserId);
      toast.success('Member added to team');
      setMemberUserId('');
      openTeamDetails(selectedTeam._id);
      loadTeams();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await teamApi.removeMember(selectedTeam._id, userId);
      toast.success('Member removed from team');
      openTeamDetails(selectedTeam._id);
      loadTeams();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteTeam = async (teamId) => {
    try {
      await teamApi.delete(teamId);
      toast.success('Team deleted');
      setSelectedTeam(null);
      loadTeams();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (!activeOrgId) {
    return (
      <EmptyState
        icon={Users}
        title="No Active Organization"
        description="Select or create an organization first to manage teams."
      />
    );
  }

  return (
    <div className="space-y-6 animate-page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Teams</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Group organization members into functional engineering or delivery teams.
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            New Team
          </Button>
        )}
      </div>

      {loading ? (
        <Spinner label="Loading teams..." />
      ) : teams.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No teams created yet"
          description="Create teams to organize members and track workload."
          action={
            canManage && (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4" />
                Create First Team
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.map((team) => (
            <div
              key={team._id}
              onClick={() => openTeamDetails(team._id)}
              className="wf-card wf-card-interactive p-5 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-slate-900 text-base">{team.name}</h3>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#F2F6FB] text-[#0B1F3A]">
                    {team.memberCount ?? 0} members
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                  {team.description || 'No description provided.'}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Manager:{' '}
                  <strong className="text-slate-800">{team.managerId?.name || 'Unassigned'}</strong>
                </span>
                <span className="text-[#0B1F3A] font-semibold">Manage →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Team Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Team"
        subtitle="Organize active members into a team."
      >
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <InputField
            label="Team Name"
            required
            placeholder="Backend Core"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:border-[#0B1F3A]"
            />
          </div>
          <SelectField
            label="Team Manager (Optional)"
            value={form.managerId}
            onChange={(e) => setForm({ ...form, managerId: e.target.value })}
          >
            <option value="">-- Unassigned --</option>
            {orgMembers.map((m) => (
              <option key={m.userId?._id} value={m.userId?._id}>
                {m.userId?.name} ({m.role})
              </option>
            ))}
          </SelectField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create Team
            </Button>
          </div>
        </form>
      </Modal>

      {/* Team Detail & Members Modal */}
      <Modal
        isOpen={Boolean(selectedTeam)}
        onClose={() => setSelectedTeam(null)}
        title={selectedTeam?.name || 'Team Details'}
        subtitle={selectedTeam?.description || 'Manage team members and workload'}
        maxWidth="max-w-2xl"
      >
        {selectedTeam && (
          <div className="space-y-6">
            {canManage && (
              <form onSubmit={handleAddMember} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
                <SelectField
                  label="Add Organization Member"
                  value={memberUserId}
                  onChange={(e) => setMemberUserId(e.target.value)}
                  className="flex-1 min-w-0"
                >
                  <option value="">Select user...</option>
                  {orgMembers.map((m) => (
                    <option key={m.userId?._id} value={m.userId?._id}>
                      {m.userId?.name} ({m.userId?.email})
                    </option>
                  ))}
                </SelectField>
                <Button type="submit" size="md" className="shrink-0">
                  <UserPlus className="w-4 h-4" />
                  Add
                </Button>
              </form>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Team Roster ({selectedTeam.members?.length || 0})
              </h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-56 overflow-y-auto">
                {(selectedTeam.members || []).map((m) => (
                  <div key={m.memberId} className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{m.user?.name}</p>
                      <p className="text-xs text-slate-500 truncate">{m.user?.email}</p>
                    </div>
                    {canManage && selectedTeam.managerId?._id !== m.user?._id && (
                      <button
                        onClick={() => handleRemoveMember(m.user?._id)}
                        className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {workloadData && workloadData.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5" />
                  Workload Breakdown
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {workloadData.map((w) => (
                    <div
                      key={w.user?._id}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-slate-800">{w.user?.name}</span>
                      <span className="text-slate-600">
                        {w.stats.completedTasks}/{w.stats.totalTasks} done
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeRole === 'ADMIN' && (
              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <Button
                  variant="outlineDanger"
                  size="sm"
                  onClick={() => handleDeleteTeam(selectedTeam._id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Team
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
