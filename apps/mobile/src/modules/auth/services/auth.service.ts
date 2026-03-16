import { supabase } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';
import { login, signup } from '../api';
import { PublicLoginInput, PublicSignupInput } from '@starter/types';

export type AuthSession = {
    user: User;
    session: Session;
};

class AuthService {
    async signIn(input: PublicLoginInput): Promise<AuthSession> {
        const result = await login(input);
        if (!result.ok) {
            throw new Error(result.error.message ?? 'Login failed');
        }

        const sessionData = result.data.session;
        const { data, error } = await supabase.auth.setSession({
            access_token: sessionData.access_token,
            refresh_token: sessionData.refresh_token,
        });

        if (error) {
            throw new Error(error.message);
        }

        if (!data.session || !data.user) {
            throw new Error('Login failed - no session returned');
        }

        return {
            user: data.user,
            session: data.session,
        };
    }

    async signUp(input: PublicSignupInput): Promise<AuthSession> {
        const result = await signup(input);
        if (!result.ok) {
            throw new Error(result.error.message ?? 'Signup failed');
        }

        const sessionData = result.data.session;
        const { data, error } = await supabase.auth.setSession({
            access_token: sessionData.access_token,
            refresh_token: sessionData.refresh_token,
        });

        if (error) {
            throw new Error(error.message);
        }

        if (!data.session || !data.user) {
            throw new Error('Signup failed - no session returned');
        }

        return {
            user: data.user,
            session: data.session,
        };
    }

    async signInAnonymously(): Promise<AuthSession> {
        const { data, error } = await supabase.auth.signInAnonymously();

        if (error) {
            throw new Error(error.message);
        }

        if (!data.session || !data.user) {
            throw new Error('Anonymous sign-in failed - no session returned');
        }

        return {
            user: data.user,
            session: data.session,
        };
    }

    /**
     * Sign out the current user
     */
    async signOut(): Promise<void> {
        const { error } = await supabase.auth.signOut();
        if (error) {
            throw new Error(error.message);
        }
    }

    /**
     * Get the current session (if any)
     */
    async getSession(): Promise<AuthSession | null> {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
            console.warn('Error getting session:', error.message);
            return null;
        }

        if (!session) {
            return null;
        }

        return {
            user: session.user,
            session,
        };
    }

    /**
     * Get the current user (if authenticated)
     */
    async getUser(): Promise<User | null> {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
            console.warn('Error getting user:', error.message);
            return null;
        }
        return user;
    }

    /**
     * Subscribe to auth state changes
     */
    onAuthStateChange(callback: (session: Session | null) => void) {
        return supabase.auth.onAuthStateChange((_event, session) => {
            callback(session);
        });
    }
}

export const authService = new AuthService();
