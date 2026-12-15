import { useEffect } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';

export default function AuthAddress({ view }) {
  const { openAuth } = useAuth();

  useEffect(() => openAuth(view), [openAuth, view]);

  return <Navigate to="/" replace />;
}
