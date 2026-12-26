import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from '@/guards/ProtectedRoute';
import PageLoading from '@components/common/PageLoading';
import { ROLES } from '@/constants/roles';
// The landing page is where most visits start, so it ships in the main bundle
// instead of costing a second request before anything is shown.
import MainPage from '@pages/MainPage';

const VenuesMapPage = lazy(() => import('@pages/VenuesMapPage'));
const VenuePage = lazy(() => import('@pages/VenuePage'));
const HelpPage = lazy(() => import('@pages/HelpPage'));
const PrivacyPage = lazy(() => import('@pages/PrivacyPage'));
const LoginPage = lazy(() => import('@pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@pages/auth/RegisterPage'));
const SettingsPage = lazy(() => import('@pages/SettingsPage'));
const AdminDashboard = lazy(() => import('@pages/admin/AdminDashboard'));
const AdminUsersPage = lazy(() => import('@pages/admin/UserManagement'));
const AdminEstablishmentsPage = lazy(
  () => import('@pages/admin/EstablishmentsManagement')
);
const OwnerDashboard = lazy(() => import('@pages/owner/OwnerDashboard'));
const NewVenuePage = lazy(() => import('@pages/owner/NewVenuePage'));
const OwnerVenuePage = lazy(() => import('@pages/owner/OwnerVenuePage'));
const NotFoundPage = lazy(() => import('@pages/NotFoundPage'));

const AppRoutes = () => (
  <Suspense fallback={<PageLoading />}>
    <Routes>
      <Route path="/" element={<MainPage />} />
      <Route path="/explore" element={<VenuesMapPage />} />
      <Route path="/establishment/:id" element={<VenuePage />} />
      <Route path="/help" element={<HelpPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/settings" element={<ProtectedRoute />}>
        <Route index element={<SettingsPage />} />
      </Route>
      <Route
        path="/admin"
        element={<ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]} />}
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="user" element={<AdminUsersPage />} />
        <Route path="establishments" element={<AdminEstablishmentsPage />} />
      </Route>
      <Route
        path="/owner"
        element={<ProtectedRoute allowedRoles={[ROLES.OWNER]} />}
      >
        <Route index element={<OwnerDashboard />} />
        <Route path="venues/new" element={<NewVenuePage />} />
        <Route path="venues/:id" element={<OwnerVenuePage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Suspense>
);

export default AppRoutes;
