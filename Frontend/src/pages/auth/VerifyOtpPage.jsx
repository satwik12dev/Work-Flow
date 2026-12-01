import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, RotateCw } from 'lucide-react';
import { AuthShell } from './AuthShell';
import { Button, InputField } from '../../components/ui';
import { authApi } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../api/client';

export const VerifyOtpPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState(location.state?.email || '');
  const [purpose] = useState(location.state?.purpose || 'REGISTRATION');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.verifyOtp({ email, otp, purpose });
      toast.success(res.data?.message || 'OTP verified!');
      if (purpose === 'FORGOT_PASSWORD') {
        navigate('/forgot-password', {
          state: { email, resetToken: res.data?.data?.resetToken },
        });
      } else {
        navigate('/login');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Verification failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError('Enter your email address first');
      return;
    }
    setError('');
    setResending(true);
    try {
      await authApi.resendOtp({ email, purpose });
      toast.success('A new 6-digit verification code has been sent.');
      setCooldown(60);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not resend code'));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the 6-digit verification code sent to your inbox."
      footer={
        <Link to="/login" className="font-semibold text-[#0B1F3A] hover:underline">
          Back to Sign in
        </Link>
      }
    >
      <form onSubmit={handleVerify} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <InputField
          label="Email address"
          type="email"
          required
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <InputField
          label="6-digit OTP code"
          type="text"
          required
          maxLength={6}
          pattern="\d{6}"
          placeholder="123456"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          className="tracking-widest"
        />

        <Button type="submit" loading={loading} className="w-full" size="lg">
          <ShieldCheck className="w-4 h-4" />
          Verify Code
        </Button>

        <div className="text-center pt-1">
          <button
            type="button"
            disabled={resending || cooldown > 0}
            onClick={handleResend}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] hover:underline disabled:opacity-50 cursor-pointer"
          >
            <RotateCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
            {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend verification code'}
          </button>
        </div>
      </form>
    </AuthShell>
  );
};
