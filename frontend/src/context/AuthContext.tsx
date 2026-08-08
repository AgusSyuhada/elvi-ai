import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  role: 'admin' | 'guru' | 'siswa' | 'guest';
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  isLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  signInAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fallback for guest mode since guest won't have a supabase session
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    // Check active session
    console.log('AuthContext: Initializing session check...');
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      console.log('AuthContext: getSession result', { session, error });
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        console.log('AuthContext: User found, fetching profile...', session.user.id);
        fetchProfile(session.user.id);
      } else {
        console.log('AuthContext: No user session found. Checking guest state.');
        checkGuestState();
      }
    });

    // Listen to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('AuthContext: onAuthStateChange event:', event, 'session:', session?.user?.id);
      setSession(session);
      setUser(session?.user ?? null);
      
      if (event === 'SIGNED_OUT') {
        setProfile(null);
        checkGuestState();
        return;
      }

      if (session?.user) {
        fetchProfile(session.user.id);
        setIsGuest(false);
        localStorage.removeItem('elvi_guest');
      } else {
        setProfile(null);
        checkGuestState();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkGuestState = () => {
    const guest = localStorage.getItem('elvi_guest');
    if (guest) {
      console.log('AuthContext: Guest mode active');
      setIsGuest(true);
      setProfile({
        id: 'guest',
        email: 'guest@smpsmuhammadiyahkarimun.sch.id',
        full_name: 'Tamu',
        avatar_url: '',
        role: 'guest'
      });
    }
    setIsLoading(false);
  };

  const fetchProfile = async (userId: string) => {
    try {
      console.log('AuthContext: fetchProfile started for', userId);
      let profileData = null;
      for (let i = 0; i < 3; i++) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();
          
        if (data) {
          console.log('AuthContext: Profile found in DB:', data);
          profileData = data;
          break;
        } else {
          console.log(`AuthContext: Attempt ${i+1} failed to fetch profile. Error:`, error);
        }
        await new Promise(res => setTimeout(res, 1000));
      }

      // Fallback: If profile doesn't exist
      if (!profileData) {
        console.log('AuthContext: Profile still null, attempting fallback insert...');
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const user = session.user;
          const email = user.email || '';
          
          let role = 'guest';
          if (email.endsWith('@admin.smp.belajar.id')) role = 'admin';
          else if (email.endsWith('@guru.smp.belajar.id')) role = 'guru';
          else if (email.endsWith('@smp.belajar.id')) role = 'siswa';

          const newProfile = {
            id: user.id,
            email: email,
            full_name: user.user_metadata?.full_name || email.split('@')[0],
            avatar_url: user.user_metadata?.avatar_url || '',
            role: role
          };

          console.log('AuthContext: Upserting fallback profile:', newProfile);
          const { data: insertedProfile, error: insertError } = await supabase
            .from('profiles')
            .upsert([newProfile])
            .select()
            .single();
            
          if (insertError) {
            console.error('AuthContext: Fallback insert failed!', insertError);
          } else {
            console.log('AuthContext: Fallback insert success!', insertedProfile);
            profileData = insertedProfile;
          }
        }
      }

      if (profileData) {
        console.log('AuthContext: Setting profile state.', profileData);
        setProfile(profileData as UserProfile);
      } else {
        console.warn('AuthContext: Final profileData is still null. User will be logged out or stuck in loading/login loop.');
      }
    } catch (error) {
      console.error('AuthContext: Unexpected error in fetchProfile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
  };

  const signOut = async () => {
    if (isGuest) {
      localStorage.removeItem('elvi_guest');
      setIsGuest(false);
      setProfile(null);
    } else {
      await supabase.auth.signOut();
    }
  };

  const signInAsGuest = () => {
    localStorage.setItem('elvi_guest', 'true');
    setIsGuest(true);
    setProfile({
      id: 'guest',
      email: 'guest@smpsmuhammadiyahkarimun.sch.id',
      full_name: 'Tamu',
      avatar_url: '',
      role: 'guest'
    });
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, isLoading, signInWithGoogle, signOut, signInAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
