import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';
import { ensureUserProfile } from '@/services/profileService';

export default function Onboarding() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(true);
  const router = useRouter();

  // Check for existing session and listen for auth state changes
  useEffect(() => {
    const checkExistingSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        console.log('Onboarding - Found existing session, redirecting...');
        await handleAuthSuccess(session.user);
      }
    };

    const handleAuthSuccess = async (user: any) => {
      try {
        // Ensure user profile exists
        const profile = await ensureUserProfile(user.id);
        if (!profile) {
          console.error('Failed to create or load user profile');
          return;
        }

        console.log('Profile loaded:', { 
          life_audit_completed: profile.life_audit_completed,
          onboarding_completed: profile.onboarding_completed 
        });
        
        // Check onboarding flow
        if (!profile.life_audit_completed && !profile.onboarding_completed) {
          // Brand new user - show choice screen
          console.log('Redirecting to onboarding choice');
          router.replace('/onboarding-choice');
        } else if (!profile.life_audit_completed) {
          // User created goal but hasn't done life audit
          console.log('Redirecting to life audit');
          router.replace('/life-audit');
        } else if (!profile.onboarding_completed) {
          // Life audit done but onboarding not marked complete - go to main app
          console.log('Redirecting to main app (life audit complete)');
          router.replace('/(tabs)');
        } else {
          // Full onboarding complete
          console.log('Redirecting to main app (full onboarding complete)');
          router.replace('/(tabs)');
        }
      } catch (error) {
        console.error('Error handling auth success:', error);
      }
    };

    // Check existing session
    checkExistingSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Onboarding - Auth state change:', event, session ? 'Session exists' : 'No session');
      
      if (event === 'SIGNED_IN' && session?.user) {
        console.log('User signed in, checking profile and redirecting...');
        await handleAuthSuccess(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        // Sign up
        console.log('Attempting sign up with:', email);
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        console.log('Sign up response:', { 
          user: data.user ? 'User created' : 'No user', 
          session: data.session ? 'Session exists' : 'No session',
          error: error?.message || 'No error'
        });

        if (error) {
          console.log('Sign up error:', error);
          Alert.alert('Sign Up Error', error.message);
          return;
        }

        if (data.user) {
          // Check if email confirmation is disabled (user is immediately confirmed)
          if (data.session) {
            // User is immediately signed in, no email verification needed
            console.log('User signed up with session - auth state change will handle navigation');
            Alert.alert('Success', 'Account created successfully!');
          } else {
            // Email verification is required
            console.log('User signed up without session - email verification needed');
            Alert.alert('Success', 'Account created! Please check your email to verify your account.');
          }
        }
      } else {
        // Sign in
        console.log('Attempting sign in with:', email);
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        console.log('Sign in response:', { 
          user: data.user ? 'User found' : 'No user', 
          session: data.session ? 'Session exists' : 'No session',
          error: error?.message || 'No error'
        });

        if (error) {
          console.log('Sign in error:', error);
          Alert.alert('Sign In Error', error.message);
          return;
        }

        console.log('Sign in successful - auth state change will handle navigation');
      }
    } catch (error) {
      console.error('Auth error:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome to Goaly</Text>
          <Text style={styles.subtitle}>
            Your AI-powered life companion that helps you turn inspiration into action
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>
            {isSignUp ? 'Create Account' : 'Sign In'}
          </Text>

          {isSignUp && (
            <TextInput
              style={styles.input}
              placeholder="Display Name (optional)"
              value={displayName}
              onChangeText={setDisplayName}
              autoCapitalize="words"
            />
          )}

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleAuth}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Loading...' : (isSignUp ? 'Create Account' : 'Sign In')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => setIsSignUp(!isSignUp)}
          >
            <Text style={styles.switchButtonText}>
              {isSignUp 
                ? 'Already have an account? Sign In' 
                : "Don't have an account? Sign Up"
              }
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  form: {
    width: '100%',
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#f9f9f9',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  switchButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  switchButtonText: {
    color: '#007AFF',
    fontSize: 16,
  },
});

