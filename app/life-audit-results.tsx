import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/services/supabase';
import type { Database } from '@/services/supabase';

type LifeAudit = Database['public']['Tables']['life_audits']['Row'];

const LIFE_AREAS = [
  { id: 'health', name: 'Health & Wellness', icon: 'fitness' as const, color: '#34C759' },
  { id: 'relationships', name: 'Relationships', icon: 'heart' as const, color: '#FF3B30' },
  { id: 'career', name: 'Career & Work', icon: 'briefcase' as const, color: '#007AFF' },
  { id: 'financial', name: 'Financial', icon: 'card' as const, color: '#FF9500' },
  { id: 'personal', name: 'Personal Growth', icon: 'person' as const, color: '#AF52DE' },
];

export default function LifeAuditResults() {
  const [audit, setAudit] = useState<LifeAudit | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadAuditResults();
  }, []);

  const loadAuditResults = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'You must be logged in to view your results');
        router.back();
        return;
      }

      const { data, error } = await supabase
        .from('life_audits')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error loading audit results:', error);
        Alert.alert('Error', 'Failed to load your audit results');
        router.back();
        return;
      }

      setAudit(data);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Something went wrong');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return '#34C759'; // Green
    if (score >= 3) return '#FF9500'; // Orange
    return '#FF3B30'; // Red
  };

  const getScoreLabel = (score: number) => {
    if (score >= 4) return 'Strong';
    if (score >= 3) return 'Moderate';
    return 'Needs Attention';
  };

  const getFoundationMessage = () => {
    if (!audit) return '';
    
    const stability = audit.foundation_stability || 0;
    const capacity = audit.change_capacity || 0;
    
    if (stability >= 3.5 && capacity >= 3.5) {
      return "You have a solid foundation! You're well-positioned to take on ambitious goals and make meaningful changes.";
    } else if (stability >= 2.5) {
      return "You have a decent foundation with some areas to strengthen. Consider focusing on 1-2 key goals while building stability.";
    } else {
      return "Let's focus on building a stronger foundation first. Small, consistent improvements in your weaker areas will set you up for bigger wins later.";
    }
  };

  const getPersonalizedInsights = () => {
    if (!audit) return [];
    
    const scores = [
      { area: 'health', score: audit.health_score || 0 },
      { area: 'relationships', score: audit.relationships_score || 0 },
      { area: 'career', score: audit.career_score || 0 },
      { area: 'financial', score: audit.finances_score || 0 },
      { area: 'personal', score: audit.personal_growth_score || 0 },
    ];

    const sortedScores = scores.sort((a, b) => b.score - a.score);
    const strongest = sortedScores[0];
    const weakest = sortedScores[sortedScores.length - 1];

    const insights = [];

    // Strength insight
    const strongestArea = LIFE_AREAS.find(area => area.id === strongest.area);
    if (strongestArea && strongest.score >= 3) {
      insights.push({
        type: 'strength',
        title: `${strongestArea.name} is your strength`,
        message: `Your ${strongestArea.name.toLowerCase()} foundation is solid. This can be a source of energy and confidence as you work on other areas.`,
        icon: strongestArea.icon,
        color: strongestArea.color,
      });
    }

    // Growth opportunity insight
    const weakestArea = LIFE_AREAS.find(area => area.id === weakest.area);
    if (weakestArea && weakest.score < 3) {
      insights.push({
        type: 'opportunity',
        title: `${weakestArea.name} has room for growth`,
        message: `Improving your ${weakestArea.name.toLowerCase()} could have a positive ripple effect on other areas of your life.`,
        icon: weakestArea.icon,
        color: weakestArea.color,
      });
    }

    // Foundation insight
    if (audit.foundation_stability && audit.foundation_stability < 2.5) {
      insights.push({
        type: 'foundation',
        title: 'Focus on building stability first',
        message: 'Before setting big goals, consider strengthening your daily routines and addressing any major stressors.',
        icon: 'shield-checkmark' as const,
        color: '#007AFF',
      });
    }

    return insights;
  };

  const handleContinue = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check if user has any goals
      const { data: goals } = await supabase
        .from('goals')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);

      if (goals && goals.length > 0) {
        // User has goals, mark onboarding complete and go to main app
        await supabase
          .from('users')
          .update({ onboarding_completed: true })
          .eq('id', user.id);
        
        router.replace('/(tabs)');
      } else {
        // User needs to create goals
        router.replace('/create-goal');
      }
    } catch (error) {
      console.error('Error:', error);
      // Fallback to goal creation
      router.replace('/create-goal');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Analyzing your results...</Text>
        </View>
      </View>
    );
  }

  if (!audit) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No audit results found</Text>
      </View>
    );
  }

  const insights = getPersonalizedInsights();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Life Audit Results</Text>
        <Text style={styles.headerSubtitle}>
          Here's what we learned about your current foundation
        </Text>
      </View>

      {/* Foundation Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Foundation Overview</Text>
        <View style={styles.foundationCard}>
          <View style={styles.foundationScore}>
            <Text style={styles.foundationScoreNumber}>
              {Math.round((audit.foundation_stability || 0) * 10) / 10}
            </Text>
            <Text style={styles.foundationScoreLabel}>out of 5</Text>
          </View>
          <Text style={styles.foundationMessage}>
            {getFoundationMessage()}
          </Text>
        </View>
      </View>

      {/* Life Areas Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Life Areas Breakdown</Text>
        <View style={styles.areasContainer}>
          {LIFE_AREAS.map((area) => {
            const scoreKey = `${area.id === 'financial' ? 'finances' : area.id}_score` as keyof LifeAudit;
            const score = (audit[scoreKey] as number) || 0;
            
            return (
              <View key={area.id} style={styles.areaCard}>
                <View style={styles.areaHeader}>
                  <View style={[styles.areaIcon, { backgroundColor: area.color }]}>
                    <Ionicons name={area.icon} size={20} color="#fff" />
                  </View>
                  <View style={styles.areaInfo}>
                    <Text style={styles.areaName}>{area.name}</Text>
                    <Text style={[styles.areaScore, { color: getScoreColor(score) }]}>
                      {getScoreLabel(score)} ({score}/5)
                    </Text>
                  </View>
                </View>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { 
                        width: `${(score / 5) * 100}%`,
                        backgroundColor: getScoreColor(score)
                      }
                    ]} 
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Personalized Insights */}
      {insights.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personalized Insights</Text>
          <View style={styles.insightsContainer}>
            {insights.map((insight, index) => (
              <View key={index} style={styles.insightCard}>
                <View style={[styles.insightIcon, { backgroundColor: insight.color }]}>
                  <Ionicons name={insight.icon} size={20} color="#fff" />
                </View>
                <View style={styles.insightContent}>
                  <Text style={styles.insightTitle}>{insight.title}</Text>
                  <Text style={styles.insightMessage}>{insight.message}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Next Steps */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What's Next?</Text>
        <View style={styles.nextStepsCard}>
          <Text style={styles.nextStepsText}>
            Based on your audit, we'll help you create goals that fit your current foundation and build momentum in the right areas.
          </Text>
          <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
            <Text style={styles.continueButtonText}>Continue</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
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
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 50,
  },
  header: {
    backgroundColor: '#fff',
    padding: 24,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  foundationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  foundationScore: {
    alignItems: 'center',
    marginBottom: 16,
  },
  foundationScoreNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  foundationScoreLabel: {
    fontSize: 16,
    color: '#666',
  },
  foundationMessage: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    lineHeight: 24,
  },
  areasContainer: {
    gap: 12,
  },
  areaCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  areaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  areaIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  areaInfo: {
    flex: 1,
  },
  areaName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  areaScore: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  insightsContainer: {
    gap: 16,
  },
  insightCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  insightIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  insightMessage: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  nextStepsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
  },
  nextStepsText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 20,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  bottomSpacer: {
    height: 40,
  },
});
