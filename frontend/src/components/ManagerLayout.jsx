import { Link, Outlet, useNavigate } from 'react-router-dom';
import { SITE_NAME } from '../constants/site.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ManagerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <header className="bg-carvana-navy text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
          <Link to="/manager" className="font-bold text-lg">
            Кабінет менеджера
          </Link>
          <nav className="flex items-center gap-4 text-sm flex-wrap">
            <Link to="/manager" className="hover:text-carvana-blue">
              Дашборд
            </Link>
            <Link to="/manager/cars" className="hover:text-carvana-blue">
              Автомобілі
            </Link>
            <Link to="/manager/applications" className="hover:text-carvana-blue">
              Заявки
            </Link>
            <Link to="/" className="hover:text-carvana-blue">
              {SITE_NAME}
            </Link>
            <span className="text-white/70 hidden md:inline">{user?.full_name}</span>
            <button type="button" onClick={handleLogout} className="hover:text-carvana-blue">
              Вихід
            </button>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
