import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';
import { ensureUserProfile } from '@/services/profileService';
import type { Session } from '@supabase/supabase-js';

export default function Index() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state change:', event, session ? 'Session exists' : 'No session');
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    console.log('Session effect:', { loading, session: session ? 'exists' : 'null' });
    if (!loading) {
      if (session) {
        // User is logged in, check if onboarding is complete
        console.log('User is logged in, checking onboarding status');
        checkOnboardingStatus();
      } else {
        // User is not logged in, go to onboarding
        console.log('No session, going to onboarding');
        router.replace('/onboarding');
      }
    }
  }, [session, loading]);

  const checkOnboardingStatus = async () => {
    if (!session?.user) return;

    try {
      console.log('Checking onboarding status for:', session.user.id);
      
      const profile = await ensureUserProfile(session.user.id);
      if (!profile) {
        console.error('Failed to create or load user profile');
        router.replace('/onboarding');
        return;
      }

      console.log('Profile loaded, onboarding completed:', profile.onboarding_completed);
      console.log('Life audit completed:', profile.life_audit_completed);
      
      // Check onboarding flow
      if (!profile.life_audit_completed && !profile.onboarding_completed) {
        // Brand new user - show choice screen
        router.replace('/onboarding-choice');
      } else if (!profile.life_audit_completed) {
        // User created goal but hasn't done life audit
        router.replace('/life-audit');
      } else if (!profile.onboarding_completed) {
        // Life audit done but onboarding not marked complete - go to main app
        router.replace('/(tabs)');
      } else {
        // Full onboarding complete
        router.replace('/(tabs)');
      }
    } catch (error) {
      console.error('Error:', error);
      router.replace('/onboarding');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Goaly</Text>
      <Text style={styles.subtitle}>Your AI Life Companion</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  text: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});

