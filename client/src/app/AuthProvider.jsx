import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, restoreSession, setAccessToken, setLoginNeededHandler } from '../lib/api.js';

const AuthContext = createContext(null);

// The access token stays in memory (lib/api.js). After a reload the refresh cookie restores the session.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isChecking, setIsChecking] = useState(true);
  // 'login', 'register' or null (popup closed)
  const [authView, setAuthView] = useState(null);
  const closeAuth = useCallback(() => setAuthView(null), []);

  useEffect(() => {
    restoreSession().then((restoredUser) => {
      setUser(restoredUser);
      setIsChecking(false);
    });
  }, []);

  useEffect(() => {
    setLoginNeededHandler(() => {
      setUser(null);
      setAuthView('login');
    });
  }, []);

  function startSession(session) {
    setAccessToken(session.accessToken);
    setUser(session.user);
  }

  function endSession() {
    setAccessToken(null);
    setUser(null);
  }

  // A full reload clears everything the old user had in memory.
  async function logOut() {
    await api('/auth/logout', { method: 'POST' });
    setAccessToken(null);
    window.location.assign('/');
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isChecking,
        startSession,
        endSession,
        logOut,
        authView,
        openAuth: setAuthView,
        closeAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
