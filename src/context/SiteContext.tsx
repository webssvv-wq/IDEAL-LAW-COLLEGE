import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicAdminUser, SiteDataPayload } from '../types/cms';

interface AuthState {
  token: string | null;
  csrfToken: string | null;
  admin: PublicAdminUser | null;
  needsSetup: boolean;
  hasPasscodeOverride: boolean;
  checked: boolean;
}

interface SiteContextValue {
  siteData: SiteDataPayload | null;
  loading: boolean;
  error: string | null;
  lang: 'en' | 'hi';
  setLang: (lang: 'en' | 'hi') => void;
  refreshSite: () => Promise<void>;
  auth: AuthState;
  refreshAuthStatus: () => Promise<void>;
  setSession: (token: string, csrfToken: string, admin: PublicAdminUser) => void;
  clearSession: () => Promise<void>;
  authedFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteData, setSiteData] = useState<SiteDataPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<'en' | 'hi'>('en');

  const [auth, setAuth] = useState<AuthState>({
    token: null,
    csrfToken: null,
    admin: null,
    needsSetup: false,
    hasPasscodeOverride: false,
    checked: false,
  });

  const refreshSite = useCallback(async () => {
    try {
      const res = await fetch('/api/site');
      if (!res.ok) throw new Error('Failed to load college portal data');
      const data = (await res.json()) as SiteDataPayload;
      setSiteData(data);
      setError(null);
      if (data.settings?.websiteTitle) {
        document.title = data.settings.websiteTitle;
      }
    } catch (err: any) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const headers: HeadersInit = {};
      if (auth.token) headers['Authorization'] = `Bearer ${auth.token}`;
      const res = await fetch('/api/admin/auth/status', { headers });
      if (res.ok) {
        const data = await res.json();
        setAuth((prev) => ({
          token: data.authenticated ? prev.token : null,
          csrfToken: data.authenticated ? data.csrfToken || prev.csrfToken : null,
          admin: data.authenticated ? data.admin : null,
          needsSetup: Boolean(data.needsSetup),
          hasPasscodeOverride: Boolean(data.hasPasscodeOverride),
          checked: true,
        }));
      }
    } catch {
      setAuth((prev) => ({ ...prev, checked: true }));
    }
  }, [auth.token]);

  useEffect(() => {
    refreshSite();
    fetch('/api/visit', { method: 'POST' }).catch(() => {});
  }, [refreshSite]);

  useEffect(() => {
    refreshAuthStatus();
  }, [refreshAuthStatus]);

  const setSession = useCallback((token: string, csrfToken: string, admin: PublicAdminUser) => {
    setAuth((prev) => ({
      ...prev,
      token,
      csrfToken,
      admin,
      needsSetup: false,
      checked: true,
    }));
  }, []);

  const clearSession = useCallback(async () => {
    if (auth.token) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${auth.token}`,
            'X-CSRF-Token': auth.csrfToken || '',
          },
        });
      } catch {
        // ignore
      }
    }
    setAuth((prev) => ({
      ...prev,
      token: null,
      csrfToken: null,
      admin: null,
    }));
  }, [auth.token, auth.csrfToken]);

  const authedFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers || {});
      if (auth.token) headers.set('Authorization', `Bearer ${auth.token}`);
      if (auth.csrfToken && init.method && init.method !== 'GET') {
        headers.set('X-CSRF-Token', auth.csrfToken);
      }
      return fetch(url, { ...init, headers });
    },
    [auth.token, auth.csrfToken]
  );

  return (
    <SiteContext.Provider
      value={{
        siteData,
        loading,
        error,
        lang,
        setLang,
        refreshSite,
        auth,
        refreshAuthStatus,
        setSession,
        clearSession,
        authedFetch,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
