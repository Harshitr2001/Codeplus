import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Loader } from './Loader.jsx';

export const RequireAuth = ({ roles }) => {
  const { status, user } = useSelector(state => state.session);
  const location = useLocation();

  if (status === 'checking') return <Loader />;
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/profile" replace />;
  }
  return <Outlet />;
};

export const GuestOnly = () => {
  const { status, user } = useSelector(state => state.session);
  const location = useLocation();

  if (status === 'checking') return <Loader />;
  if (user) {
    return <Navigate to={location.state?.from ?? '/profile'} replace />;
  }
  return <Outlet />;
};
