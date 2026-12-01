import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, organizationApi } from '../api/services';
import { tokenStorage } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [activeOrg, setActiveOrg] = useState(null); // { organization: {...}, role: 'ADMIN'|'MANAGER'|'EMPLOYEE' }
  const [loading, setLoading] = useState(true);

  const selectOrganization = useCallback((orgMembership) => {
    setActiveOrg(orgMembership);
    if (orgMembership?.organization?._id) {
      tokenStorage.setOrgId(orgMembership.organization._id);
    } else {
      tokenStorage.setOrgId(null);
    }
  }, []);

  const refreshOrganizations = useCallback(
    async (preferredOrgId = null) => {
      try {
        const res = await organizationApi.listMyOrgs();
        const orgList = res.data?.data?.organizations || [];
        setOrganizations(orgList);

        const targetId = preferredOrgId || tokenStorage.getOrgId();
        const matched =
          orgList.find((m) => m.organization?._id === targetId) || orgList[0] || null;

        selectOrganization(matched);
        return orgList;
      } catch {
        setOrganizations([]);
        selectOrganization(null);
        return [];
      }
    },
    [selectOrganization]
  );

  const bootstrap = useCallback(async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const meRes = await authApi.me();
      const loadedUser = meRes.data?.data?.user;
      setUser(loadedUser);
      await refreshOrganizations();
    } catch {
      tokenStorage.clearAll();
      setUser(null);
      setOrganizations([]);
      setActiveOrg(null);
    } finally {
      setLoading(false);
    }
  }, [refreshOrganizations]);

  useEffect(() => {
    bootstrap();

    const handleUnauthorized = () => {
      setUser(null);
      setOrganizations([]);
      setActiveOrg(null);
    };
    window.addEventListener('workflowx:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('workflowx:unauthorized', handleUnauthorized);
  }, [bootstrap]);

  const login = async ({ email, password }) => {
    const res = await authApi.login({ email, password });
    const { user: loggedInUser, accessToken } = res.data.data;
    tokenStorage.setAccessToken(accessToken);
    setUser(loggedInUser);
    await refreshOrganizations();
    return loggedInUser;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      tokenStorage.clearAll();
      setUser(null);
      setOrganizations([]);
      setActiveOrg(null);
    }
  };

  const logoutAll = async () => {
    try {
      await authApi.logoutAll();
    } finally {
      tokenStorage.clearAll();
      setUser(null);
      setOrganizations([]);
      setActiveOrg(null);
    }
  };

  const value = {
    user,
    setUser,
    organizations,
    activeOrg,
    activeOrgId: activeOrg?.organization?._id || null,
    activeRole: activeOrg?.role || null,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
    logoutAll,
    selectOrganization,
    refreshOrganizations,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
