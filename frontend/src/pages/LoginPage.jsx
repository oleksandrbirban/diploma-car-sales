import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getUserErrorMessage } from '../utils/messages.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setFieldErrors({});

    try {
      const user = await login(form);
      if (user.role === 'manager' || user.role === 'admin') {
        navigate('/manager');
      } else {
        navigate('/my-applications');
      }
    } catch (err) {
      if (err.errors) setFieldErrors(err.errors);
      else setError(getUserErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-carvana-navy">Вхід</h1>
      <p className="text-sm text-carvana-gray mt-1">Доступ до особистого кабінету та заявок</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4 bg-white p-6 rounded-xl shadow-md border border-slate-100">
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">
            Електронна пошта
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-carvana-blue focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="text-red-600 text-xs mt-1">{fieldErrors.email}</p>
          )}
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1">
            Пароль
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            value={form.password}
            onChange={handleChange}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-carvana-blue focus:outline-none"
          />
          {fieldErrors.password && (
            <p className="text-red-600 text-xs mt-1">{fieldErrors.password}</p>
          )}
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-carvana-blue text-white font-semibold hover:bg-carvana-blue-dark disabled:opacity-50"
        >
          {loading ? 'Вхід...' : 'Увійти'}
        </button>
      </form>
      <p className="mt-4 text-sm text-carvana-gray text-center">
        Немає акаунту?{' '}
        <Link to="/register" className="text-carvana-blue hover:underline">
          Зареєструватися
        </Link>
      </p>
    </div>
  );
}
