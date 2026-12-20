import { createContext, useContext, useEffect, useState } from 'react';

const AUTH_STORAGE_KEY = 'setcall-auth';
const LOCAL_USERS_KEY = 'setcall-local-users';

// Automatically attach JWT Authorization header to all /api/* requests
if (typeof window !== 'undefined' && !window.__setcallFetchWrapped) {
  window.__setcallFetchWrapped = true;
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    const url = typeof input === 'string' ? input : input?.url || '';
    if (url.startsWith('/api/') && !url.startsWith('/api/auth/login') && !url.startsWith('/api/auth/signup')) {
      try {
        const saved = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
        if (saved?.token) {
          const headers = new Headers(init.headers || (typeof input !== 'string' ? input.headers : undefined));
          if (!headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${saved.token}`);
          }
          return originalFetch(input, { ...init, headers });
        }
      } catch {
        // Ignore malformed storage and proceed with original fetch
      }
    }
    return originalFetch(input, init);
  };
}

const AuthContext = createContext(null);

export function getRoleHome(role) {
  switch (role) {
    case 'manager':
      return '/manager';
    case 'cast':
      return '/cast';
    case 'crew':
      return '/crew';
    default:
      return '/welcome';
  }
}

export function getRoleLabel(role) {
  switch (role) {
    case 'manager':
      return 'Production Manager';
    case 'cast':
      return 'Cast';
    case 'crew':
      return 'Crew';
    default:
      return 'Member';
  }
}

function readLocalUsers() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : { user: null, token: null };
    } catch {
      return { user: null, token: null };
    }
  });

  useEffect(() => {
    if (auth?.user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [auth]);

  const signup = async ({ name, email, password, role }) => {
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: normalizedEmail, password, role }),
      });

      if (res.status !== 404) {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || data.error || 'Sign up failed');
        }
        return data.user;
      }
    } catch (err) {
      if (err instanceof TypeError === false && err.message !== 'Failed to fetch') {
        throw err;
      }
    }

    // Local preview fallback until /api/auth/signup is wired on the backend
    const users = readLocalUsers();
    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const newUser = {
      id: `local-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
    };
    writeLocalUsers([...users, newUser]);

    const sessionUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    };
    return sessionUser;
  };

  const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });

      if (res.status !== 404) {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || data.error || 'Invalid email or password');
        }
        setAuth({ user: data.user, token: data.token || null });
        return data.user;
      }
    } catch (err) {
      if (err instanceof TypeError === false && err.message !== 'Failed to fetch') {
        throw err;
      }
    }

    // Local preview fallback until /api/auth/login is wired on the backend
    const users = readLocalUsers();
    const matched = users.find(
      (u) => u.email === normalizedEmail && u.password === password
    );
    if (!matched) {
      throw new Error('Invalid email or password.');
    }

    const sessionUser = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: matched.role,
    };
    setAuth({ user: sessionUser, token: 'local-preview-token' });
    return sessionUser;
  };

  const logout = () => {
    setAuth({ user: null, token: null });
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        isAuthenticated: Boolean(auth.user),
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
