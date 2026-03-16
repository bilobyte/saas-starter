import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { PublicSignupInput } from '@starter/types';
import { authService } from '../services/auth.service';

type AuthState = {
    user: User | null;
    session: Session | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    isGuest: boolean;
    error: string | null;
};

type AuthContextValue = AuthState & {
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (input: PublicSignupInput) => Promise<void>;
    signOut: () => Promise<void>;
    refreshSession: () => Promise<void>;
    upgradeFromGuest: () => Promise<void>;
    retryGuestBootstrap: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
    children: React.ReactNode;
};

function isAnonymousUser(user: User | null): boolean {
    if (!user) return false;
    return Boolean((user as { is_anonymous?: boolean }).is_anonymous) || user.app_metadata?.provider === 'anonymous';
}

function toAuthState(session: Session | null, isLoading = false, error: string | null = null): AuthState {
    const user = session?.user ?? null;
    const isGuest = isAnonymousUser(user);

    return {
        user,
        session,
        isLoading,
        isGuest,
        isAuthenticated: Boolean(session && !isGuest),
        error,
    };
}

function toErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof Error && error.message) return error.message;
    return fallback;
}

function isAnonymousDisabledError(error: unknown): boolean {
    const message = toErrorMessage(error, "").toLowerCase();
    return message.includes("anonymous sign-ins are disabled");
}

export function AuthProvider({ children }: AuthProviderProps) {
    const guestBootstrapRef = useRef<Promise<void> | null>(null);
    const [state, setState] = useState<AuthState>({
        user: null,
        session: null,
        isLoading: true,
        isAuthenticated: false,
        isGuest: false,
        error: null,
    });

    const ensureGuestSession = useCallback(async () => {
        const current = await authService.getSession();
        if (current?.session) {
            setState(toAuthState(current.session));
            return;
        }

        try {
            const anonymous = await authService.signInAnonymously();
            setState(toAuthState(anonymous.session));
        } catch (error) {
            if (isAnonymousDisabledError(error)) {
                // Fallback mode when anonymous auth is disabled:
                // keep app usable for explicit login/signup without blocking gate error UI.
                setState(toAuthState(null));
                return;
            }
            throw error;
        }
    }, []);

    const runGuestBootstrap = useCallback(async () => {
        if (guestBootstrapRef.current) {
            return guestBootstrapRef.current;
        }

        const task = (async () => {
            await ensureGuestSession();
        })();

        guestBootstrapRef.current = task;

        try {
            await task;
        } finally {
            guestBootstrapRef.current = null;
        }
    }, [ensureGuestSession]);

    const retryGuestBootstrap = useCallback(async () => {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        try {
            await runGuestBootstrap();
        } catch (error) {
            const message = toErrorMessage(error, 'Gast-Sitzung konnte nicht erstellt werden.');
            setState({
                user: null,
                session: null,
                isLoading: false,
                isAuthenticated: false,
                isGuest: false,
                error: message,
            });
        }
    }, [runGuestBootstrap]);

    useEffect(() => {
        const initAuth = async () => {
            await retryGuestBootstrap();
        };

        initAuth();
    }, [retryGuestBootstrap]);

    useEffect(() => {
        const { data: { subscription } } = authService.onAuthStateChange((session) => {
            if (!session) {
                runGuestBootstrap().catch((error) => {
                    const message = toErrorMessage(error, 'Gast-Sitzung konnte nicht wiederhergestellt werden.');
                    setState({
                        user: null,
                        session: null,
                        isLoading: false,
                        isAuthenticated: false,
                        isGuest: false,
                        error: message,
                    });
                });
                return;
            }

            setState(toAuthState(session));
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [runGuestBootstrap]);

    const signIn = useCallback(async (email: string, password: string) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            const authSession = await authService.signIn({ email, password });
            setState(toAuthState(authSession.session));
        } catch (error) {
            setState(prev => ({ ...prev, isLoading: false }));
            throw error;
        }
    }, []);

    const signUp = useCallback(async (input: PublicSignupInput) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            const authSession = await authService.signUp(input);
            setState(toAuthState(authSession.session));
        } catch (error) {
            setState(prev => ({ ...prev, isLoading: false }));
            throw error;
        }
    }, []);

    const signOut = useCallback(async () => {
        setState(prev => ({ ...prev, isLoading: true }));
        try {
            await authService.signOut();
            await retryGuestBootstrap();
        } catch (error) {
            const message = toErrorMessage(error, 'Abmeldung fehlgeschlagen.');
            setState(prev => ({ ...prev, isLoading: false, error: message }));
            throw error;
        }
    }, [retryGuestBootstrap]);

    const refreshSession = useCallback(async () => {
        try {
            const authSession = await authService.getSession();
            if (!authSession?.session) {
                await retryGuestBootstrap();
                return;
            }

            setState(toAuthState(authSession.session));
        } catch (error) {
            const message = toErrorMessage(error, 'Sitzung konnte nicht aktualisiert werden.');
            setState(prev => ({ ...prev, error: message }));
        }
    }, [retryGuestBootstrap]);

    const upgradeFromGuest = useCallback(async () => {
        await refreshSession();
    }, [refreshSession]);

    const value: AuthContextValue = {
        ...state,
        signIn,
        signUp,
        signOut,
        refreshSession,
        upgradeFromGuest,
        retryGuestBootstrap,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
