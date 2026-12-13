
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { getMyProfile } from '../services/userServices';

interface UserProfile {
    id: string;
    auth_user_id: string;
    name: string;
    email: string;
    phone: string | null;
    status: string;
    created_at: string;
    updated_at: string;
    roles: string[];
}

interface AuthContextType {
    user: User | null;
    session: Session | null;
    profile: UserProfile | null;
    loading: boolean;
    profileLoading: boolean;
    isAuthenticated: boolean;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);

    const [loading, setLoading] = useState(true);
    const [profileLoading, setProfileLoading] = useState(false);

    // Listen for Supabase authentication changes
    useEffect(() => {
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    // Fetch PostgreSQL profile whenever the authenticated user changes
    useEffect(() => {
        if (!session?.user.id) {
            setProfile(null);
            setProfileLoading(false);
            return;
        }

        let isActive = true;

        const fetchProfile = async () => {
            try {
                setProfileLoading(true);

                const data = await getMyProfile();

                if (isActive) {
                    setProfile(data as UserProfile);
                }
            } catch (error) {
                console.error('Failed to fetch user profile:', error);

                if (isActive) {
                    setProfile(null);
                }
            } finally {
                if (isActive) {
                    setProfileLoading(false);
                }
            }
        };

        fetchProfile();

        return () => {
            isActive = false;
        };
    }, [session?.user.id]);

    const value: AuthContextType = {
        user,
        session,
        profile,
        loading,
        profileLoading,
        isAuthenticated: !!user,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider');
    }

    return context;
};

const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
        throw error;
    }
};
