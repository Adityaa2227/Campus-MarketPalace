import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-black text-white">Loading...</div>;
  
  // Check if user exists AND has admin/mod role
  if (!user || !['admin', 'super-admin', 'moderator'].includes(user.role)) {
    return <Navigate to="/admin/login" />;
  }

  return children;
}
