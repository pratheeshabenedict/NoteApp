import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const [shouldRedirect, setShouldRedirect] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      setShouldRedirect(true);
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (shouldRedirect || user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default PublicRoute;