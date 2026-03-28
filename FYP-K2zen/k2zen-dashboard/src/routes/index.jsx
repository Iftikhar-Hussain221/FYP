import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { setCredentials } from '../store/authSlice';
import api from '../services/api';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import Layout from '../components/layout/Layout';
import AdminRoutes from './AdminRoutes';
import PartnerRoutes from './PartnerRoutes';
import UserRoutes from './UserRoutes';
import PublicRoutes from './PublicRoutes';

const AppRoutes = () => {
  const authState = useSelector((state) => state.auth);
  const location = useLocation();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  // Helper to get active role based on path
  const getActiveRoleBranch = () => {
    if (location.pathname.startsWith('/admin')) return 'admin';
    if (location.pathname.startsWith('/partner')) return 'partner';
    return 'user';
  };

  const activeBranch = getActiveRoleBranch();
  const { isAuthenticated, user } = authState[activeBranch];

  useEffect(() => {
    const handleSSO = async () => {
      const token = searchParams.get('token');
      if (token) {
        try {
          // Temporarily set user_token for check (SSO usually for regular users)
          localStorage.setItem('user_token', token);
          
          const response = await api.get('/auth/me');
          
          if (response.data.success) {
            const userData = response.data.user;
            
            // ROLE-BASED SSO LOGIC:
            // Only 'user' role gets automatic login via token
            if (userData.role === 'user') {
              dispatch(setCredentials({ user: userData, token, role: 'user' }));
              searchParams.delete('token');
              setSearchParams(searchParams);
            } else {
              // Admin/Partners must login manually
              localStorage.removeItem('user_token');
              searchParams.delete('token');
              setSearchParams(searchParams);
            }
          }
        } catch (error) {
          console.error('SSO failed:', error);
          localStorage.removeItem('user_token');
        }
      }
    };

    handleSSO();
  }, [searchParams, dispatch, setSearchParams]);

  // Public routes
  const publicRoutes = [
    { path: '/login', element: <Login /> },
    { path: '/register', element: <Register /> },
    { path: '/forgot-password', element: <ForgotPassword /> },
    { path: '/reset-password/:token', element: <ResetPassword /> },
  ];

  // Logic for where to go when accessing /login or / while "authenticated"
  const getDefaultRoute = () => {
    // Check if ANY role is authenticated to provide a sensible default, 
    // but prioritized based on where the user is
    if (authState.admin.isAuthenticated) return '/admin';
    if (authState.partner.isAuthenticated) return '/partner';
    if (authState.user.isAuthenticated) return '/user';
    return '/login';
  };

  return (
    <Routes>
      {/* Public Routes */}
      {publicRoutes.map((route) => (
        <Route
          key={route.path}
          path={route.path}
          element={
            isAuthenticated ? (
              <Navigate to={activeBranch === 'user' ? '/user' : `/${activeBranch}`} replace />
            ) : (
              route.element
            )
          }
        />
      ))}

      {/* Public Content Routes */}
      <Route path="/*" element={<PublicRoutes />} />

      {/* Protected Routes with Layout */}
      <Route element={<Layout />}>
        {/* Admin Routes */}
        <Route
          path="/admin/*"
          element={
            authState.admin.isAuthenticated && authState.admin.user?.role === 'admin' ? (
              <AdminRoutes />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Partner Routes */}
        <Route
          path="/partner/*"
          element={
            authState.partner.isAuthenticated && (authState.partner.user?.role?.includes('partner')) ? (
              <PartnerRoutes />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* User Routes */}
        <Route
          path="/user/*"
          element={
            authState.user.isAuthenticated ? (
              <UserRoutes />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Route>

      {/* Default redirect */}
      <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;