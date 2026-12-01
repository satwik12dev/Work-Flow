import { useEffect, useState, useCallback } from 'react';
import {
  Building2,
  Plus,
  UserPlus,
  Mail,
  Trash2,
  Check,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { organizationApi, userApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { Badge, Button, EmptyState, InputField, Modal, SelectField, Spinner } from '../components/ui';

export const OrganizationsPage = () => {
  const { activeOrg, activeOrgId, activeRole, organizations, selectOrganization, refreshOrganizations } =
    useAuth();
  const toast = useToast();

  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);

  // Forms
  const [orgForm, setOrgForm] = useState({ name: '', description: '' });
  const [addForm, setAddForm] = useState({ email: '', role: 'EMPLOYEE' });
  const [userSearchResults, setUserSearchResults] = useState([]);
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'EMPLOYEE' });
  const [inviteToken, setInviteToken] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOrgData = useCallback(async () => {
    if (!activeOrgId) return;
    setLoadingMembers(true);
    try {
      const reqs = [organizationApi.listMembers(activeOrgId, { limit: 100 })];
      if (activeRole === 'ADMIN') {
        reqs.push(organizationApi.listInvitations(activeOrgId));
      }
      const [memRes, invRes] = await Promise.all(reqs);
      setMembers(memRes.data?.data?.members || []);
      setInvitations(invRes?.data?.data?.invitations || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load members'));
    } finally {
      setLoadingMembers(false);
    }
  }, [activeOrgId, activeRole, toast]);

  useEffect(() => {
    loadOrgData();
  }, [loadOrgData]);

  // Search registered users for direct member addition
  useEffect(() => {
    if (!addMemberOpen || addForm.email.trim().length < 2) {
      setUserSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await userApi.searchUsers({ search: addForm.email.trim(), limit: 5 });
        setUserSearchResults(res.data?.data?.users || []);
      } catch {
        setUserSearchResults([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [addForm.email, addMemberOpen]);

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await organizationApi.create(orgForm);
      const newOrg = res.data?.data?.organization;
      toast.success(`Organization "${newOrg.name}" created!`);
      setOrgForm({ name: '', description: '' });
      setCreateOpen(false);
      await refreshOrganizations(newOrg._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddMemberDirect = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await organizationApi.addMemberDirect(activeOrgId, addForm);
      toast.success(`Added ${addForm.email} as ${addForm.role}`);
      setAddForm({ email: '', role: 'EMPLOYEE' });
      setAddMemberOpen(false);
      loadOrgData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleInviteMember = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await organizationApi.inviteMember(activeOrgId, inviteForm);
      toast.success(`Invitation email queued for ${inviteForm.email}`);
      setInviteForm({ email: '', role: 'EMPLOYEE' });
      setInviteOpen(false);
      loadOrgData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptInvite = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await organizationApi.acceptInvitation(inviteToken.trim());
      toast.success('Invitation accepted! Switching to organization.');
      setInviteToken('');
      setAcceptOpen(false);
      await refreshOrganizations(res.data?.data?.organizationId);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (memberId, newRole) => {
    try {
      await organizationApi.updateMemberRole(activeOrgId, memberId, newRole);
      toast.success('Member role updated');
      loadOrgData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await organizationApi.removeMember(activeOrgId, memberId);
      toast.success('Member removed from organization');
      loadOrgData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Organizations</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create workspaces, switch tenants, and assign roles to registered users.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={() => setAcceptOpen(true)}>
            <Check className="w-4 h-4" />
            Accept Invite Token
          </Button>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            New Organization
          </Button>
        </div>
      </div>

      {/* Organization Switcher Cards */}
      {organizations.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No organizations yet"
          description="Create an organization to start adding your team and projects."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" />
              Create Organization
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {organizations.map((m) => {
            const isSelected = m.organization?._id === activeOrgId;
            return (
              <button
                key={m.organization?._id}
                onClick={() => selectOrganization(m)}
                className={`text-left p-5 rounded-xl border transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-md'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-[#0B1F3A]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-base truncate">{m.organization?.name}</p>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      isSelected ? 'bg-white text-[#0B1F3A]' : 'bg-[#F2F6FB] text-[#0B1F3A]'
                    }`}
                  >
                    {m.role}
                  </span>
                </div>
                <p
                  className={`text-xs mt-1 truncate ${
                    isSelected ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {m.organization?.description || m.organization?.slug}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Organization Members */}
      {activeOrg && (
        <div className="wf-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {activeOrg.organization?.name} — Members ({members.length})
              </h2>
              <p className="text-xs text-slate-500">
                Registered users added here can be assigned to teams and projects.
              </p>
            </div>
            {activeRole === 'ADMIN' && (
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => setInviteOpen(true)}>
                  <Mail className="w-3.5 h-3.5" />
                  Email Invite
                </Button>
                <Button size="sm" onClick={() => setAddMemberOpen(true)}>
                  <UserPlus className="w-3.5 h-3.5" />
                  Add User Directly
                </Button>
              </div>
            )}
          </div>

          {loadingMembers ? (
            <Spinner label="Loading members..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-6">Member</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Joined</th>
                    {activeRole === 'ADMIN' && <th className="py-3 px-6 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {members.map((m) => (
                    <tr key={m._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-6">
                        <p className="font-semibold text-slate-900">{m.userId?.name}</p>
                        <p className="text-xs text-slate-500">{m.userId?.email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        {activeRole === 'ADMIN' &&
                        m.userId?._id !== activeOrg.organization?.ownerId ? (
                          <select
                            value={m.role}
                            onChange={(e) => handleRoleChange(m._id, e.target.value)}
                            className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-[#0B1F3A] focus:outline-none"
                          >
                            <option value="ADMIN">ADMIN</option>
                            <option value="MANAGER">MANAGER</option>
                            <option value="EMPLOYEE">EMPLOYEE</option>
                          </select>
                        ) : (
                          <Badge value={m.role} />
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {new Date(m.joinedAt || m.createdAt).toLocaleDateString()}
                      </td>
                      {activeRole === 'ADMIN' && (
                        <td className="py-3.5 px-6 text-right">
                          {m.userId?._id !== activeOrg.organization?.ownerId && (
                            <button
                              onClick={() => handleRemoveMember(m._id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Remove member"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pending Invitations */}
          {activeRole === 'ADMIN' && invitations.length > 0 && (
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Pending Email Invitations ({invitations.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {invitations.map((inv) => (
                  <div
                    key={inv._id}
                    className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                  >
                    <span className="font-semibold text-slate-800">{inv.email}</span>
                    <Badge value={inv.role} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Organization Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Organization"
        subtitle="You will automatically become the ADMIN and owner."
      >
        <form onSubmit={handleCreateOrg} className="space-y-4">
          <InputField
            label="Organization Name"
            required
            placeholder="Acme Engineering"
            value={orgForm.name}
            onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="What does this workspace manage?"
              value={orgForm.description}
              onChange={(e) => setOrgForm({ ...orgForm, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1F3A] focus:ring-2 focus:ring-[#0B1F3A]/15"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create Organization
            </Button>
          </div>
        </form>
      </Modal>

      {/* Direct Add Registered User Modal */}
      <Modal
        isOpen={addMemberOpen}
        onClose={() => setAddMemberOpen(false)}
        title="Add Registered User"
        subtitle="Search or enter the email of any registered WorkFlowX user and assign their role."
      >
        <form onSubmit={handleAddMemberDirect} className="space-y-4">
          <div className="relative">
            <InputField
              label="User Email"
              type="email"
              required
              placeholder="Search by name or enter email..."
              value={addForm.email}
              onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
            />
            {userSearchResults.length > 0 && (
              <div className="mt-1.5 border border-slate-200 rounded-lg divide-y divide-slate-100 bg-white max-h-40 overflow-y-auto shadow-sm">
                {userSearchResults.map((u) => (
                  <button
                    type="button"
                    key={u._id}
                    onClick={() => {
                      setAddForm({ ...addForm, email: u.email });
                      setUserSearchResults([]);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-[#F2F6FB] flex items-center justify-between text-xs cursor-pointer"
                  >
                    <span className="font-semibold text-slate-900">{u.name}</span>
                    <span className="text-slate-500 flex items-center gap-1">
                      <Search className="w-3 h-3" />
                      {u.email}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <SelectField
            label="Role"
            value={addForm.role}
            onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
          >
            <option value="EMPLOYEE">EMPLOYEE</option>
            <option value="MANAGER">MANAGER</option>
            <option value="ADMIN">ADMIN</option>
          </SelectField>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAddMemberOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Add to Organization
            </Button>
          </div>
        </form>
      </Modal>

      {/* Email Invite Modal */}
      <Modal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Send Email Invitation"
        subtitle="Dispatches a Brevo invitation email with a 7-day token."
      >
        <form onSubmit={handleInviteMember} className="space-y-4">
          <InputField
            label="Recipient Email"
            type="email"
            required
            placeholder="colleague@company.com"
            value={inviteForm.email}
            onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
          />
          <SelectField
            label="Role"
            value={inviteForm.role}
            onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
          >
            <option value="EMPLOYEE">EMPLOYEE</option>
            <option value="MANAGER">MANAGER</option>
            <option value="ADMIN">ADMIN</option>
          </SelectField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>

      {/* Accept Invitation Modal */}
      <Modal
        isOpen={acceptOpen}
        onClose={() => setAcceptOpen(false)}
        title="Accept Organization Invitation"
        subtitle="Paste the invitation token sent to your email."
      >
        <form onSubmit={handleAcceptInvite} className="space-y-4">
          <InputField
            label="Invitation Token"
            required
            placeholder="Paste token..."
            value={inviteToken}
            onChange={(e) => setInviteToken(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAcceptOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Join Organization
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
