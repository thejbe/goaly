import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/services/supabase';
import { ensureUserProfile } from '@/services/profileService';
import TimeInput from '@/components/TimeInput';
import type { Database } from '@/services/supabase';

type User = Database['public']['Tables']['users']['Row'];

const coachingStyles = [
  { value: 'supportive', label: 'Supportive', description: 'Encouraging and gentle' },
  { value: 'direct', label: 'Direct', description: 'Straightforward and honest' },
  { value: 'motivational', label: 'Motivational', description: 'High-energy and inspiring' },
  { value: 'analytical', label: 'Analytical', description: 'Data-driven and logical' },
];

const timezones = [
  'America/New_York',
  'America/Chicago', 
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export default function EditProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [coachingStyle, setCoachingStyle] = useState('supportive');
  const [timezone, setTimezone] = useState('America/New_York');
  const [checkInTime, setCheckInTime] = useState('09:00');
  const [reflectionTime, setReflectionTime] = useState('21:00');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        Alert.alert('Error', 'You must be logged in to edit your profile');
        router.back();
        return;
      }

      console.log('Loading profile for user:', authUser.id);

      const profile = await ensureUserProfile(authUser.id);
      if (!profile) {
        Alert.alert('Error', 'Failed to load user profile');
        router.back();
        return;
      }

      console.log('Profile loaded:', profile);
      setUser(profile);
      setDisplayName(profile.display_name || '');
      setCoachingStyle(profile.coaching_style || 'supportive');
      setTimezone(profile.timezone || 'America/New_York');
      // Convert time format from HH:MM:SS to HH:MM for input fields
      setCheckInTime(profile.preferred_check_in_time ? profile.preferred_check_in_time.substring(0, 5) : '09:00');
      setReflectionTime(profile.preferred_reflection_time ? profile.preferred_reflection_time.substring(0, 5) : '21:00');
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Something went wrong loading your profile');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);

    try {
      const { error } = await supabase
        .from('users')
        .update({
          display_name: displayName.trim() || null,
          coaching_style: coachingStyle,
          timezone: timezone,
          preferred_check_in_time: checkInTime,
          preferred_reflection_time: reflectionTime,
        })
        .eq('id', user.id);

      if (error) {
        console.error('Error updating profile:', error);
        Alert.alert('Error', 'Failed to update profile. Please try again.');
        return;
      }

      console.log('Profile updated successfully');
      Alert.alert('Success', 'Profile updated successfully!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your display name (e.g., John, Sarah)"
            value={displayName}
            onChangeText={setDisplayName}
            maxLength={50}
            autoCapitalize="words"
            autoCorrect={false}
          />
          <Text style={styles.hint}>This is how you'll be addressed in the app</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Coaching Style</Text>
          <Text style={styles.description}>
            How would you like your AI coach to communicate with you?
          </Text>
          <View style={styles.optionsContainer}>
            {coachingStyles.map((style) => (
              <TouchableOpacity
                key={style.value}
                style={[
                  styles.optionCard,
                  coachingStyle === style.value && styles.optionCardSelected,
                ]}
                onPress={() => setCoachingStyle(style.value)}
              >
                <View style={styles.optionHeader}>
                  <Text style={[
                    styles.optionTitle,
                    coachingStyle === style.value && styles.optionTitleSelected,
                  ]}>
                    {style.label}
                  </Text>
                  {coachingStyle === style.value && (
                    <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
                  )}
                </View>
                <Text style={styles.optionDescription}>{style.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Timezone</Text>
          <View style={styles.selectContainer}>
            {timezones.map((tz) => (
              <TouchableOpacity
                key={tz}
                style={[
                  styles.selectOption,
                  timezone === tz && styles.selectOptionSelected,
                ]}
                onPress={() => setTimezone(tz)}
              >
                <Text style={[
                  styles.selectOptionText,
                  timezone === tz && styles.selectOptionTextSelected,
                ]}>
                  {tz.replace('_', ' ')}
                </Text>
                {timezone === tz && (
                  <Ionicons name="checkmark" size={16} color="#007AFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Check-in Times</Text>
          <Text style={styles.description}>
            When would you like to receive your daily check-ins?
          </Text>
          
          <View style={styles.timeRow}>
            <TimeInput
              label="Morning Check-in"
              value={checkInTime}
              onTimeChange={setCheckInTime}
              style={styles.timeInput}
            />
            
            <TimeInput
              label="Evening Reflection"
              value={reflectionTime}
              onTimeChange={setReflectionTime}
              style={styles.timeInput}
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  optionTitleSelected: {
    color: '#007AFF',
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
  },
  selectContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
  },
  selectOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectOptionSelected: {
    backgroundColor: '#f0f8ff',
  },
  selectOptionText: {
    fontSize: 16,
    color: '#333',
  },
  selectOptionTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  timeRow: {
    flexDirection: 'row',
    gap: 16,
  },
  timeInput: {
    flex: 1,
  },
  footer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
