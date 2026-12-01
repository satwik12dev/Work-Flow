import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { AuthShell } from './AuthShell';
import { Button, InputField } from '../../components/ui';
import { authApi } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../api/client';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.register(form);
      toast.success('Account created! Check your email for the 6-digit verification code.');
      navigate('/verify-otp', { state: { email: form.email, purpose: 'REGISTRATION' } });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register once to join or create company workspaces."
      footer={
        <>
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#0B1F3A] hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <InputField
          label="Full name"
          type="text"
          required
          minLength={2}
          placeholder="Jane Doe"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <InputField
          label="Work email"
          type="email"
          required
          placeholder="jane@company.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <div>
          <InputField
            label="Password"
            type="password"
            required
            placeholder="Min 8 chars, upper, lower, digit, symbol"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <p className="text-[11px] text-slate-400 mt-1">
            Must include uppercase, lowercase, a number, and a special character.
          </p>
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          <UserPlus className="w-4 h-4" />
          Create account
        </Button>
      </form>
    </AuthShell>
  );
};
