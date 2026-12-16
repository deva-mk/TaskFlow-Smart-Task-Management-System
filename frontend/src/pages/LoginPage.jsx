import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, ArrowRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeSwitcher from '../components/ThemeSwitcher';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const validate = () => {
    const next = {};
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      next.password = 'Password is required.';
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
      await login({
        email: form.email.trim(),
        password: form.password,
        rememberMe: form.rememberMe,
      });
      showToast('Welcome back to TASKFLOW!');
      navigate('/');
    } catch (error) {
      setServerError(getErrorMessage(error, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tf-surface-main flex min-h-screen">
      {/* Left Brand Showcase */}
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
              backgroundColor: 'rgba(100, 133, 255, 0.14)',
              border: '1px solid rgba(100, 133, 255, 0.35)',
              color: '#9B8CFF',
            }}
          >
            Plan Smarter. Work Better. Achieve More.
          </span>
          <h1 className="font-display text-4xl leading-tight font-extrabold tracking-tight text-white">
            Focus on what matters. Ship every milestone on time.
          </h1>
          <p className="text-base leading-relaxed text-[#9AA8C1]">
            TASKFLOW brings clarity to daily execution with Kanban drag-and-drop, calendar
            scheduling, real-time analytics, and cross-device sync.
          </p>

          <div className="grid grid-cols-1 gap-3.5 pt-2">
            {[
              {
                icon: CheckCircle2,
                title: 'Board, List & Calendar Views',
                desc: 'Switch effortlessly between structured tables, Kanban boards, and monthly timelines.',
              },
              {
                icon: Zap,
                title: 'Live Productivity Analytics',
                desc: 'Track status distributions, priority load, and 7-day completion momentum.',
              },
              {
                icon: ShieldCheck,
                title: 'Private & JWT Authenticated',
                desc: 'Strict user-level ownership with bcrypt encryption and instant session persistence.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl p-4"
                style={{
                  backgroundColor: '#151F35',
                  border: '1px solid #293650',
                }}
              >
                <item.icon className="mt-0.5 h-5 w-5 shrink-0" style={{ color: '#6485FF' }} />
                <div>
                  <p className="text-sm font-semibold text-[#F5F7FF]">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[#9AA8C1]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-[#9AA8C1]">
          TASKFLOW Productivity Platform · Real-Time Workspace
        </p>
      </div>

      {/* Right Login Form */}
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
              Sign in to your account
            </h2>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Enter your credentials to access your personal task workspace.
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

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <div>
                <label
                  htmlFor="login-email"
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
                    id="login-email"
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
                  <p className="mt-1.5 text-xs font-medium" style={{ color: '#F06B78' }}>
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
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
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    placeholder="Enter your password"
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
                  <p className="mt-1.5 text-xs font-medium" style={{ color: '#F06B78' }}>
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label
                  className="flex cursor-pointer items-center gap-2 text-sm select-none"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <input
                    type="checkbox"
                    checked={form.rememberMe}
                    onChange={(e) => setForm((f) => ({ ...f, rememberMe: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[var(--accent-primary)]"
                  />
                  Remember me
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="tf-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p
              className="mt-6 text-center text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                Create an account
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
