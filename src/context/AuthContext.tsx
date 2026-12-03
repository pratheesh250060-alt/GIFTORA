import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getErrorMessage } from '../lib/errors';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { loadOrCreateProfile } from '../services/profileService';
import type { Profile } from '../types';

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  initializing: boolean;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
  applyProfile: (profile: Profile) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [initializing, setInitializing] = useState(isSupabaseConfigured);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setProfileError(error.message);
        setSession(data.session);
        setInitializing(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setProfileError(getErrorMessage(error));
        setInitializing(false);
      });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (!nextSession) {
        setProfile(null);
        setProfileError(null);
      }
      setInitializing(false);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;
    loadOrCreateProfile(session.user).then((result) => {
      if (!active) return;
      setProfile(result.data);
      setProfileError(result.error);
    });
    return () => {
      active = false;
    };
  }, [session]);

  const refreshProfile = useCallback(async () => {
    if (!session) return;
    const result = await loadOrCreateProfile(session.user);
    setProfile(result.data);
    setProfileError(result.error);
  }, [session]);

  const applyProfile = useCallback((next: Profile) => {
    setProfile(next);
    setProfileError(null);
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const value = useMemo(
    () => ({ session, profile, initializing, profileError, refreshProfile, applyProfile, signOut }),
    [session, profile, initializing, profileError, refreshProfile, applyProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider.');
  return value;
}
