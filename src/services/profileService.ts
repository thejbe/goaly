import { supabase } from './supabase';
import type { Database } from './supabase';

type User = Database['public']['Tables']['users']['Row'];

// Cache to prevent multiple simultaneous profile creation attempts
const profileCreationCache = new Map<string, Promise<User | null>>();

export const ensureUserProfile = async (userId: string): Promise<User | null> => {
  // Check if we're already creating a profile for this user
  if (profileCreationCache.has(userId)) {
    console.log('Profile creation already in progress for user:', userId);
    return await profileCreationCache.get(userId)!;
  }

  // Create a promise for this profile creation
  const profilePromise = createUserProfileInternal(userId);
  profileCreationCache.set(userId, profilePromise);

  try {
    const result = await profilePromise;
    return result;
  } finally {
    // Clean up the cache after completion
    profileCreationCache.delete(userId);
  }
};

const createUserProfileInternal = async (userId: string): Promise<User | null> => {
  try {
    console.log('Ensuring profile exists for user:', userId);

    // First, try to get the existing profile
    const { data: existingProfile, error: selectError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (!selectError && existingProfile) {
      console.log('Profile already exists:', existingProfile);
      return existingProfile;
    }

    if (selectError && selectError.code !== 'PGRST116') {
      console.error('Error checking for existing profile:', selectError);
      return null;
    }

    // Profile doesn't exist, create it
    console.log('Creating new profile for user:', userId);
    
    // Get user metadata from auth
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    const { data: newProfile, error: insertError } = await supabase
      .from('users')
      .insert({
        id: userId,
        display_name: authUser?.user_metadata?.display_name || authUser?.email?.split('@')[0] || null,
        onboarding_completed: false,
      })
      .select()
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        // Duplicate key - profile was created by another process
        console.log('Profile was created by another process, fetching it...');
        
        // Try to fetch the profile that was created
        const { data: fetchedProfile, error: fetchError } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .single();

        if (fetchError) {
          console.error('Error fetching profile after duplicate key error:', fetchError);
          return null;
        }

        console.log('Successfully fetched profile created by another process:', fetchedProfile);
        return fetchedProfile;
      } else {
        console.error('Error creating profile:', insertError);
        return null;
      }
    }

    console.log('Profile created successfully:', newProfile);
    return newProfile;
  } catch (error) {
    console.error('Unexpected error in profile creation:', error);
    return null;
  }
};
