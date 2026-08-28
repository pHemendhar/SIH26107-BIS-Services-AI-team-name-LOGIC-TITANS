import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { 
  loginUser, 
  signupUser, 
  getAuthUserProfile, 
  logoutUser,
  getUserSavedStandards,
  saveUserStandard,
  unsaveUserStandard,
  getLocalBookmarks,
  toggleLocalBookmark
} from '../services/api.js';

export const AuthContext = createContext(null);

export const DEMO_USERS = {
  admin: {
    name: 'BIS Administrator',
    email: 'admin@bis.gov.in',
    password: 'AdminPassword@123',
    role: 'admin',
    label: 'BIS Administrator',
    badge: 'Gov Admin',
    desc: 'Full administrative access, analytics oversight & standards management.',
    avatarColor: 'bg-saffron-500 text-white',
  },
  manufacturer: {
    name: 'Tata Steel Manufacturing Ltd.',
    email: 'manufacturer@tata.com',
    password: 'Manufacturer@123',
    role: 'manufacturer',
    label: 'Industry Manufacturer',
    badge: 'Manufacturer',
    desc: 'Conformity assessment, ISI/CRS licensing & compliance tracking.',
    avatarColor: 'bg-navy-800 text-white',
  },
  public: {
    name: 'Priya Sharma',
    email: 'citizen@example.com',
    password: 'Citizen@123',
    role: 'public',
    label: 'Public Citizen / Consumer',
    badge: 'Citizen',
    desc: 'Search standards, verify consumer goods & ask AI assistant.',
    avatarColor: 'bg-emerald-600 text-white',
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('bis_auth_token') || null);
  const [isLoading, setIsLoading] = useState(true);
  const [bookmarkedIds, setBookmarkedIds] = useState(() => getLocalBookmarks());
  const [authError, setAuthError] = useState(null);

  // Sync user profile on mount if token exists
  const refreshUser = useCallback(async () => {
    const savedToken = localStorage.getItem('bis_auth_token');
    if (!savedToken) {
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const res = await getAuthUserProfile();
      if (res && res.data && res.data.user) {
        setUser(res.data.user);
        setToken(savedToken);
        
        // Also fetch saved standards for this user
        try {
          const savedRes = await getUserSavedStandards();
          if (savedRes && savedRes.data) {
            const serverIds = savedRes.data.map(item => item.id);
            // Merge with local bookmarks without duplicates
            const merged = Array.from(new Set([...serverIds, ...getLocalBookmarks()]));
            setBookmarkedIds(merged);
            localStorage.setItem('bis_saved_standards', JSON.stringify(merged));
          }
        } catch (err) {
          console.warn('Could not sync user bookmarks on load:', err);
        }
      } else {
        // Invalid session
        localStorage.removeItem('bis_auth_token');
        setUser(null);
        setToken(null);
      }
    } catch (err) {
      console.warn('Auth token verification failed:', err.message);
      localStorage.removeItem('bis_auth_token');
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Login handler
  const login = async (email, password) => {
    setAuthError(null);
    try {
      const res = await loginUser({ email, password });
      if (res && res.data) {
        const { user: userData, token: jwtToken } = res.data;
        localStorage.setItem('bis_auth_token', jwtToken);
        setToken(jwtToken);
        setUser(userData);

        // Fetch user bookmarks from backend
        try {
          const savedRes = await getUserSavedStandards();
          if (savedRes && savedRes.data) {
            const serverIds = savedRes.data.map(item => item.id);
            const merged = Array.from(new Set([...serverIds, ...getLocalBookmarks()]));
            setBookmarkedIds(merged);
            localStorage.setItem('bis_saved_standards', JSON.stringify(merged));
          }
        } catch (err) {
          console.warn('Could not fetch bookmarks after login:', err);
        }

        return { success: true, user: userData };
      }
      throw new Error(res.message || 'Login failed');
    } catch (err) {
      const message = err.message || 'Invalid email or password';
      setAuthError(message);
      return { success: false, error: message };
    }
  };

  // Signup handler
  const signup = async (userData) => {
    setAuthError(null);
    try {
      const res = await signupUser(userData);
      if (res && res.data) {
        const { user: newUser, token: jwtToken } = res.data;
        localStorage.setItem('bis_auth_token', jwtToken);
        setToken(jwtToken);
        setUser(newUser);
        return { success: true, user: newUser };
      }
      throw new Error(res.message || 'Registration failed');
    } catch (err) {
      const message = err.message || 'Registration failed';
      setAuthError(message);
      return { success: false, error: message };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('bis_auth_token');
      setUser(null);
      setToken(null);
      setAuthError(null);
    }
  };

  // Quick Demo Login helper
  const quickLogin = async (roleKey = 'admin') => {
    const demo = DEMO_USERS[roleKey] || DEMO_USERS.admin;
    return login(demo.email, demo.password);
  };

  // Standard bookmark toggle helper
  const toggleBookmark = async (standardId) => {
    const id = Number(standardId);
    const isCurrentlySaved = bookmarkedIds.includes(id);

    // Update local state optimistically
    const nextBookmarks = isCurrentlySaved 
      ? bookmarkedIds.filter(bId => bId !== id)
      : [...bookmarkedIds, id];
    
    setBookmarkedIds(nextBookmarks);
    localStorage.setItem('bis_saved_standards', JSON.stringify(nextBookmarks));

    // If authenticated, sync with server
    if (user && token) {
      try {
        if (isCurrentlySaved) {
          await unsaveUserStandard(id);
        } else {
          await saveUserStandard(id);
        }
      } catch (err) {
        console.warn('Failed to sync bookmark with backend:', err);
      }
    }

    return !isCurrentlySaved;
  };

  const isBookmarked = (standardId) => {
    return bookmarkedIds.includes(Number(standardId));
  };

  const value = {
    user,
    token,
    isLoading,
    authError,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isManufacturer: user?.role === 'manufacturer',
    isPublic: user?.role === 'public' || (!user && true),
    role: user?.role || 'guest',
    bookmarkedIds,
    login,
    signup,
    logout,
    quickLogin,
    refreshUser,
    toggleBookmark,
    isBookmarked,
    demoUsers: DEMO_USERS,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
