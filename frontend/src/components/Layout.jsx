import { Link, Outlet, useNavigate } from 'react-router-dom';
import { SITE_NAME } from '../constants/site.js';
import { useAuth } from '../context/AuthContext.jsx';
import Footer from './Footer.jsx';

export default function Layout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-lg bg-carvana-blue flex items-center justify-center text-white font-bold text-lg">
              A
            </span>
            <span className="font-bold text-xl text-carvana-navy">{SITE_NAME}</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link
              to="/"
              className="text-carvana-navy hover:text-carvana-blue transition-colors"
            >
              Каталог
            </Link>
            {!loading && user?.role === 'client' && (
              <Link
                to="/my-applications"
                className="text-carvana-navy hover:text-carvana-blue transition-colors"
              >
                Мої заявки
              </Link>
            )}
            {!loading && (user?.role === 'manager' || user?.role === 'admin') && (
              <Link
                to="/manager"
                className="text-carvana-navy hover:text-carvana-blue transition-colors"
              >
                Кабінет менеджера
              </Link>
            )}
            {!loading && !user && (
              <>
                <Link
                  to="/login"
                  className="text-carvana-navy hover:text-carvana-blue transition-colors"
                >
                  Вхід
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 rounded-lg bg-carvana-blue text-white hover:bg-carvana-blue-dark transition-colors"
                >
                  Реєстрація
                </Link>
              </>
            )}
            {!loading && user && (
              <div className="flex items-center gap-3">
                <span className="text-carvana-gray hidden sm:inline">
                  {user.full_name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-carvana-gray hover:text-carvana-blue"
                >
                  Вихід
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
