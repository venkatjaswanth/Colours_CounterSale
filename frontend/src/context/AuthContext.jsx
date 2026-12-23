import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearApiAuthTokens,
  getApiAuthToken,
  setApiAuthTokens,
  setOnUnauthorized,
} from '../api/client';
import {
  changePasswordRequest,
  getMeRequest,
  loginRequest,
} from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getApiAuthToken()));

  const logout = useCallback(() => {
    clearApiAuthTokens();
    setAdmin(null);
  }, []);

  useEffect(() => {
    setOnUnauthorized(logout);
    const token = getApiAuthToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    getMeRequest()
      .then((res) => {
        if (!cancelled) setAdmin(res.admin);
      })
      .catch(() => {
        if (!cancelled) logout();
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [logout]);

  const login = async (username, password) => {
    if (!username.trim() || !password) {
      return { ok: false, error: 'Please enter both username and password.' };
    }
    try {
      const data = await loginRequest(username.trim(), password);
      setApiAuthTokens(data.accessToken, data.refreshToken);
      setAdmin(data.admin);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'Login failed' };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!currentPassword || !newPassword) {
      return { ok: false, error: 'All password fields are required.' };
    }
    if (newPassword.length < 8) {
      return { ok: false, error: 'New password must be at least 8 characters.' };
    }
    if (currentPassword === newPassword) {
      return { ok: false, error: 'New password must be different from current password.' };
    }
    try {
      const data = await changePasswordRequest(currentPassword, newPassword);
      if (data.accessToken) {
        setApiAuthTokens(data.accessToken, data.refreshToken);
      }
      setAdmin((prev) =>
        prev ? { ...prev, mustChangePassword: Boolean(data.mustChangePassword) } : prev
      );
      return { ok: true, message: data.message || 'Password updated successfully.' };
    } catch (err) {
      return { ok: false, error: err.message || 'Failed to update password.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        authLoading,
        login,
        logout,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
