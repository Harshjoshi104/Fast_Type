import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={redirectTo} replace />;

  const handleChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ft-auth container-xl">
      <div className="ft-auth-card">
        <p className="ft-eyebrow">welcome back</p>
        <h1 className="ft-auth-title">Log in</h1>
        <p className="ft-muted">Your saved results and dashboard are waiting.</p>

        <ErrorMessage message={error} />

        <form onSubmit={handleSubmit} className="ft-form" noValidate>
          <label className="ft-field">
            <span className="ft-field-label">Email</span>
            <input
              type="email"
              name="email"
              className="form-control ft-input"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </label>

          <label className="ft-field">
            <span className="ft-field-label">Password</span>
            <input
              type="password"
              name="password"
              className="form-control ft-input"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </label>

          <button type="submit" className="ft-btn ft-btn-primary w-100" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="ft-auth-switch">
          New to Fast Type? <Link to="/register">Create an account</Link>
        </p>
        <p className="ft-auth-guest">
          No account? <Link to="/">Practice as a guest</Link>
        </p>
      </div>
    </div>
  );
}
