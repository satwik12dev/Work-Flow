import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Building2, Check, X, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { organizationApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { Button, Spinner } from '../components/ui';

export const AcceptInvitationPage = () => {
  const { token } = useParams();
  const { user, isAuthenticated, loading: authLoading, refreshOrganizations } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleAccept = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await organizationApi.acceptInvitation(token);
      const orgId = res.data?.data?.organizationId;
      await refreshOrganizations(orgId);
      toast.success('Invitation accepted! Welcome to the organization.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to accept invitation'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    setError('');
    setSubmitting(true);
    try {
      await organizationApi.rejectInvitation(token);
      toast.info('Invitation declined.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to decline invitation'));
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <Spinner label="Checking your session..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 animate-page-enter">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center font-extrabold">
            W
          </div>
          <span className="text-xl font-extrabold text-[#0B1F3A]">WorkFlowX</span>
        </div>

        <div className="w-12 h-12 rounded-xl bg-[#F2F6FB] text-[#0B1F3A] flex items-center justify-center mb-4">
          <Building2 className="w-6 h-6" strokeWidth={1.75} />
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Organization Invitation
        </h1>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {isAuthenticated ? (
          <div className="mt-3 space-y-5">
            <p className="text-sm text-slate-600 leading-relaxed">
              You are signed in as{' '}
              <strong className="text-slate-900">{user?.email}</strong>. Click below to accept or
              decline this organization invitation.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleAccept}
                loading={submitting}
                className="flex-1"
                size="lg"
              >
                <Check className="w-4 h-4" />
                Accept Invitation
              </Button>
              <Button
                variant="secondary"
                onClick={handleReject}
                disabled={submitting}
                size="lg"
              >
                <X className="w-4 h-4" />
                Decline
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-3 space-y-5">
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in or create an account with the invited email address to accept this
              organization invitation.
            </p>

            <div className="flex flex-col gap-2.5">
              <Link
                to="/login"
                state={{ from: `/invitations/${token}` }}
                className="inline-flex items-center justify-center gap-2 bg-[#0B1F3A] text-white font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-[#13315C] transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Sign in to Accept
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 bg-white text-slate-800 border border-slate-300 font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Create Account
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
