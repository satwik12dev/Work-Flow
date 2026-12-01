import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, KeyRound, Laptop, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi, userApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { Button, InputField } from '../components/ui';

export const ProfilePage = () => {
  const { user, setUser, logoutAll } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' });
  const [sessions, setSessions] = useState([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    authApi
      .getSessions()
      .then((res) => setSessions(res.data?.data?.sessions || []))
      .catch(() => {});
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await userApi.updateProfile({ name });
      setUser(res.data?.data?.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await authApi.changePassword(passwords);
      toast.success('Password changed. Please log in again.');
      await logoutAll();
      navigate('/login');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogoutAll = async () => {
    await logoutAll();
    toast.success('Logged out from all devices');
    navigate('/login');
  };

  return (
    <div className="space-y-6 animate-page-enter max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Profile &amp; Security
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your account details, password, and active device sessions.
        </p>
      </div>

      {/* Profile Info */}
      <form onSubmit={handleUpdateProfile} className="wf-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Shield className="w-4 h-4 text-[#0B1F3A]" />
          Account Details
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <InputField label="Email Address" value={user?.email || ''} disabled />
        </div>
        <div className="flex justify-end">
          <Button type="submit" loading={savingProfile}>
            Save Changes
          </Button>
        </div>
      </form>

      {/* Change Password */}
      <form onSubmit={handleChangePassword} className="wf-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <KeyRound className="w-4 h-4 text-[#0B1F3A]" />
          Change Password
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Current Password"
            type="password"
            required
            value={passwords.oldPassword}
            onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
          />
          <InputField
            label="New Password"
            type="password"
            required
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" loading={savingPassword}>
            Update Password
          </Button>
        </div>
      </form>

      {/* Active Sessions */}
      <div className="wf-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Laptop className="w-4 h-4 text-[#0B1F3A]" />
            Active Sessions ({sessions.length})
          </div>
          <Button variant="outlineDanger" size="sm" onClick={handleLogoutAll}>
            <LogOut className="w-3.5 h-3.5" />
            Logout All Devices
          </Button>
        </div>
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {sessions.length === 0 ? (
            <p className="p-4 text-xs text-slate-500">No active sessions found.</p>
          ) : (
            sessions.map((s) => (
              <div key={s._id} className="px-4 py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{s.deviceInfo || 'Device'}</p>
                  <p className="text-slate-500 mt-0.5">
                    IP: {s.ipAddress || 'N/A'} · Started{' '}
                    {new Date(s.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                  Active
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
