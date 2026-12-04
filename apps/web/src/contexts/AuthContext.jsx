import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import supabase, { requireSupabase } from '@/lib/supabaseClient';
const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(Boolean(supabase));
    useEffect(() => {
        if (!supabase) return undefined;
        let active = true;
        let changed = false;
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            changed = true;
            if (active) { setUser(session?.user ?? null); setLoading(false); }
        });
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (active && !changed) { setUser(session?.user ?? null); setLoading(false); }
        }).catch(() => { if (active) setLoading(false); });
        return () => { active = false; subscription.unsubscribe(); };
    }, []);
    const value = useMemo(() => ({
        user, loading, isAuthed: Boolean(user),
        login: async (email, password) => {
            const { data, error } = await requireSupabase().auth.signInWithPassword({ email, password });
            if (error) throw error;
            return data;
        },
        signup: async (email, password, extraFields = {}) => {
            const { data, error } = await requireSupabase().auth.signUp({ email, password, options: {
                data: { full_name: extraFields.name || '' },
                emailRedirectTo: `${window.location.origin}/auth/callback`,
            } });
            if (error) throw error;
            return data;
        },
        logout: async () => {
            const { error } = await requireSupabase().auth.signOut();
            if (error) throw error;
        },
    }), [user, loading]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
export const useAuth = () => useContext(AuthContext);
export default AuthContext;
