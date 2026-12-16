import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, User, ArrowRight } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeSwitcher from '../components/ThemeSwitcher';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      showToast('Account created! Welcome to TASKFLOW.');
      navigate('/');
    } catch (error) {
      setServerError(getErrorMessage(error, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tf-surface-main flex min-h-screen">
      <div
        className="hidden w-1/2 flex-col justify-between p-12 lg:flex"
        style={{
          backgroundColor: '#0B1020',
          borderRight: '1px solid #293650',
          color: '#F5F7FF',
        }}
      >
        <div className="flex items-center gap-2.5 select-none">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl shadow-md"
            style={{ background: 'linear-gradient(135deg, #6485FF, #9B8CFF)' }}
          >
            <svg
              className="h-5 w-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-extrabold tracking-tight text-white">
              TASK<span style={{ color: '#6485FF' }}>FLOW</span>
            </span>
            <span className="mt-0.5 text-[10px] font-medium text-[#9AA8C1]">
              Plan Smarter. Work Better. Achieve More.
            </span>
          </div>
        </div>

        <div className="max-w-lg space-y-6">
          <span
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'rgba(155, 140, 255, 0.14)',
              border: '1px solid rgba(155, 140, 255, 0.35)',
              color: '#9B8CFF',
            }}
          >
            Get Started in Seconds
          </span>
          <h1 className="font-display text-4xl leading-tight font-extrabold tracking-tight text-white">
            Build momentum with a workspace designed for clarity.
          </h1>
          <p className="text-base leading-relaxed text-[#9AA8C1]">
            Create your TASKFLOW account to organize priorities, drag tasks across Kanban
            stages, track deadlines on your calendar, and monitor real-time metrics.
          </p>
        </div>

        <p className="text-xs text-[#9AA8C1]">
          Encrypted with bcrypt &amp; authenticated via JSON Web Tokens
        </p>
      </div>

      <div className="flex flex-1 flex-col justify-between px-4 py-8 sm:px-8 lg:px-14">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo showTagline />
          </div>
          <div className="ml-auto">
            <ThemeSwitcher compact />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto my-auto w-full max-w-md py-6"
        >
          <div className="tf-card rounded-2xl p-7 sm:p-9">
            <h2
              className="font-display text-2xl font-extrabold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Create your account
            </h2>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Plan smarter, work better, and achieve more every day.
            </p>

            {serverError && (
              <div
                role="alert"
                className="mt-5 rounded-xl px-4 py-3 text-sm font-medium"
                style={{
                  backgroundColor: 'rgba(240, 107, 120, 0.12)',
                  border: '1px solid rgba(240, 107, 120, 0.35)',
                  color: '#F06B78',
                }}
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="reg-name"
                  className="mb-1.5 block text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Alex Morgan"
                    className="tf-input w-full rounded-xl py-2.5 pr-4 pl-10 text-sm"
                    style={errors.name ? { borderColor: '#F06B78' } : undefined}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs font-medium" style={{ color: '#F06B78' }}>
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="alex@example.com"
                    className="tf-input w-full rounded-xl py-2.5 pr-4 pl-10 text-sm"
                    style={errors.email ? { borderColor: '#F06B78' } : undefined}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs font-medium" style={{ color: '#F06B78' }}>
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="mb-1.5 block text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    placeholder="Minimum 6 characters"
                    className="tf-input w-full rounded-xl py-2.5 pr-11 pl-10 text-sm"
                    style={errors.password ? { borderColor: '#F06B78' } : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1"
                    style={{ color: 'var(--text-secondary)' }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs font-medium" style={{ color: '#F06B78' }}>
                    {errors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="mb-1.5 block text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                    placeholder="Re-enter your password"
                    className="tf-input w-full rounded-xl py-2.5 pr-11 pl-10 text-sm"
                    style={errors.confirmPassword ? { borderColor: '#F06B78' } : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1"
                    style={{ color: 'var(--text-secondary)' }}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs font-medium" style={{ color: '#F06B78' }}>
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="tf-btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Register
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p
              className="mt-6 text-center text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>

        <div className="text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
          TASKFLOW · Plan Smarter. Work Better. Achieve More.
        </div>
      </div>
    </div>
  );
}
