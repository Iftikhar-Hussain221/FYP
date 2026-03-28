import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';

export const useAuth = () => {
  const location = useLocation();
  const authState = useSelector((state) => state.auth);

  const getRoleBranch = () => {
    if (location.pathname.startsWith('/admin')) return 'admin';
    if (location.pathname.startsWith('/partner')) return 'partner';
    return 'user';
  };

  const branch = getRoleBranch();
  const { user, isAuthenticated } = authState[branch];

  const hasRole = (roles) => {
    if (!user) return false;
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    return user.role === roles;
  };

  const isAdmin = () => user?.role === 'admin';
  const isHotelPartner = () => user?.role === 'hotel_partner';
  const isCarPartner = () => user?.role === 'car_partner';
  const isUser = () => user?.role === 'user';

  return {
    user,
    isAuthenticated,
    branch,
    hasRole,
    isAdmin,
    isHotelPartner,
    isCarPartner,
    isUser,
    loading: authState.loading,
    error: authState.error,
  };
};

export default useAuth;