import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ManagerLayout from './components/ManagerLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import CarDetailPage from './pages/CarDetailPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import MyApplicationsPage from './pages/MyApplicationsPage.jsx';
import ManagerDashboardPage from './pages/manager/ManagerDashboardPage.jsx';
import ManagerCarsPage from './pages/manager/ManagerCarsPage.jsx';
import ManagerCarFormPage from './pages/manager/ManagerCarFormPage.jsx';
import ManagerApplicationsPage from './pages/manager/ManagerApplicationsPage.jsx';

const managerRoles = ['manager', 'admin'];

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/cars/:id" element={<CarDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/my-applications"
          element={
            <ProtectedRoute>
              <MyApplicationsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route
        path="/manager"
        element={
          <ProtectedRoute roles={managerRoles}>
            <ManagerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ManagerDashboardPage />} />
        <Route path="cars" element={<ManagerCarsPage />} />
        <Route path="cars/new" element={<ManagerCarFormPage />} />
        <Route path="cars/:id/edit" element={<ManagerCarFormPage />} />
        <Route path="applications" element={<ManagerApplicationsPage />} />
      </Route>
    </Routes>
  );
}
