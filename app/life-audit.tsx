import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/services/supabase';
import { ensureUserProfile } from '@/services/profileService';

// Life audit questions organized by category
const LIFE_AREAS = [
  {
    id: 'health',
    name: 'Health & Wellness',
    icon: 'fitness' as const,
    color: '#34C759',
    questions: [
      {
        id: 'sleep',
        text: 'How would you rate your sleep quality and consistency?',
        type: 'scale' as const,
      },
      {
        id: 'exercise',
        text: 'How regularly do you engage in physical activity?',
        type: 'scale' as const,
      },
      {
        id: 'nutrition',
        text: 'How satisfied are you with your eating habits?',
        type: 'scale' as const,
      },
      {
        id: 'stress',
        text: 'How well do you manage stress and mental health?',
        type: 'scale' as const,
      },
    ],
  },
  {
    id: 'relationships',
    name: 'Relationships',
    icon: 'heart' as const,
    color: '#FF3B30',
    questions: [
      {
        id: 'family',
        text: 'How fulfilling are your family relationships?',
        type: 'scale' as const,
      },
      {
        id: 'friends',
        text: 'How satisfied are you with your friendships?',
        type: 'scale' as const,
      },
      {
        id: 'romantic',
        text: 'How content are you with your romantic life?',
        type: 'scale' as const,
      },
      {
        id: 'social',
        text: 'How connected do you feel to your community?',
        type: 'scale' as const,
      },
    ],
  },
  {
    id: 'career',
    name: 'Career & Work',
    icon: 'briefcase' as const,
    color: '#007AFF',
    questions: [
      {
        id: 'satisfaction',
        text: 'How satisfied are you with your current work?',
        type: 'scale' as const,
      },
      {
        id: 'growth',
        text: 'How much are you growing professionally?',
        type: 'scale' as const,
      },
      {
        id: 'balance',
        text: 'How well do you balance work and personal life?',
        type: 'scale' as const,
      },
      {
        id: 'purpose',
        text: 'How meaningful does your work feel to you?',
        type: 'scale' as const,
      },
    ],
  },
  {
    id: 'financial',
    name: 'Financial',
    icon: 'card' as const,
    color: '#FF9500',
    questions: [
      {
        id: 'security',
        text: 'How secure do you feel about your financial situation?',
        type: 'scale' as const,
      },
      {
        id: 'planning',
        text: 'How well do you manage and plan your finances?',
        type: 'scale' as const,
      },
      {
        id: 'goals',
        text: 'How on track are you with your financial goals?',
        type: 'scale' as const,
      },
      {
        id: 'stress',
        text: 'How much financial stress do you experience?',
        type: 'scale' as const,
        reverse: true, // Lower stress = higher score
      },
    ],
  },
  {
    id: 'personal',
    name: 'Personal Growth',
    icon: 'person' as const,
    color: '#AF52DE',
    questions: [
      {
        id: 'learning',
        text: 'How actively are you learning and growing?',
        type: 'scale' as const,
      },
      {
        id: 'creativity',
        text: 'How much creative expression do you have in your life?',
        type: 'scale' as const,
      },
      {
        id: 'values',
        text: 'How aligned are your actions with your values?',
        type: 'scale' as const,
      },
      {
        id: 'fulfillment',
        text: 'How fulfilled do you feel overall?',
        type: 'scale' as const,
      },
    ],
  },
];

// Initial branching questions
const INITIAL_QUESTIONS = [
  {
    id: 'clarity',
    text: 'How clear are you about what you want to achieve in life?',
    type: 'choice' as const,
    options: [
      { value: 'very_clear', label: 'Very clear - I have specific goals in mind' },
      { value: 'somewhat_clear', label: 'Somewhat clear - I have general directions' },
      { value: 'unclear', label: 'Unclear - I feel lost about my direction' },
      { value: 'overwhelmed', label: 'Overwhelmed - I have too many ideas' },
    ],
  },
  {
    id: 'motivation',
    text: 'What best describes your current motivation level?',
    type: 'choice' as const,
    options: [
      { value: 'high', label: 'High - Ready to take action' },
      { value: 'moderate', label: 'Moderate - Interested but need structure' },
      { value: 'low', label: 'Low - Struggling to get started' },
      { value: 'stuck', label: 'Stuck - Know what to do but can\'t follow through' },
    ],
  },
];

interface LifeAuditResponse {
  questionId: string;
  areaId?: string;
  value: number | string;
}

export default function LifeAudit() {
  const [currentStep, setCurrentStep] = useState(0);
  const [currentAreaIndex, setCurrentAreaIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<LifeAuditResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState<'lost' | 'goal_setter' | null>(null);
  const router = useRouter();

  // Determine user type based on initial responses
  useEffect(() => {
    const clarityResponse = responses.find(r => r.questionId === 'clarity');
    const motivationResponse = responses.find(r => r.questionId === 'motivation');
    
    if (clarityResponse && motivationResponse) {
      const clarity = clarityResponse.value as string;
      const motivation = motivationResponse.value as string;
      
      if (clarity === 'unclear' || motivation === 'low') {
        setUserType('lost');
      } else {
        setUserType('goal_setter');
      }
    }
  }, [responses]);

  const handleInitialResponse = (questionId: string, value: string) => {
    const newResponse: LifeAuditResponse = { questionId, value };
    setResponses(prev => [...prev.filter(r => r.questionId !== questionId), newResponse]);
    
    // Auto-advance to next question after a short delay
    setTimeout(() => {
      if (currentStep < INITIAL_QUESTIONS.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        // Move to life areas assessment
        setCurrentStep(INITIAL_QUESTIONS.length);
      }
    }, 300); // Small delay for visual feedback
  };

  const handleScaleResponse = (questionId: string, areaId: string, value: number) => {
    const newResponse: LifeAuditResponse = { questionId, areaId, value };
    setResponses(prev => [...prev.filter(r => r.questionId !== questionId), newResponse]);
    
    // Auto-advance to next question after a short delay
    setTimeout(() => {
      nextQuestion();
    }, 300); // Small delay for visual feedback
  };

  const nextQuestion = () => {
    const currentArea = LIFE_AREAS[currentAreaIndex];
    if (currentQuestionIndex < currentArea.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else if (currentAreaIndex < LIFE_AREAS.length - 1) {
      setCurrentAreaIndex(currentAreaIndex + 1);
      setCurrentQuestionIndex(0);
    } else {
      // All questions completed, save results
      saveAuditResults();
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    } else if (currentAreaIndex > 0) {
      setCurrentAreaIndex(currentAreaIndex - 1);
      setCurrentQuestionIndex(LIFE_AREAS[currentAreaIndex - 1].questions.length - 1);
    } else if (currentStep >= INITIAL_QUESTIONS.length) {
      setCurrentStep(INITIAL_QUESTIONS.length - 1);
      setCurrentAreaIndex(0);
      setCurrentQuestionIndex(0);
    } else if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const saveAuditResults = async () => {
    setLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'You must be logged in to save your audit results');
        return;
      }

      // Calculate scores for each life area
      const scores: Record<string, number> = {};
      LIFE_AREAS.forEach(area => {
        const areaResponses = responses.filter(r => r.areaId === area.id);
        if (areaResponses.length > 0) {
          const total = areaResponses.reduce((sum, response) => {
            const question = area.questions.find(q => q.id === response.questionId);
            let value = response.value as number;
            if (question?.reverse) {
              value = 6 - value; // Reverse scale (1-5 becomes 5-1)
            }
            return sum + value;
          }, 0);
          scores[area.id] = Math.round((total / areaResponses.length) * 100) / 100;
        }
      });

      // Calculate overall foundation stability
      const foundationStability = Object.values(scores).reduce((sum, score) => sum + score, 0) / Object.values(scores).length;
      
      // Calculate change capacity based on user type and scores
      const changeCapacity = userType === 'lost' ? foundationStability * 0.7 : foundationStability * 0.9;

      // Create context summary
      const clarityResponse = responses.find(r => r.questionId === 'clarity')?.value as string;
      const motivationResponse = responses.find(r => r.questionId === 'motivation')?.value as string;
      
      const contextSummary = `User type: ${userType}, Clarity: ${clarityResponse}, Motivation: ${motivationResponse}. Strongest areas: ${
        Object.entries(scores)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 2)
          .map(([area]) => area)
          .join(', ')
      }`;

      // Save to database
      const auditData = {
        user_id: user.id,
        responses: responses,
        health_score: Math.round(scores.health || 0),
        relationships_score: Math.round(scores.relationships || 0),
        career_score: Math.round(scores.career || 0),
        finances_score: Math.round(scores.financial || 0),
        personal_growth_score: Math.round(scores.personal || 0),
        mental_health_score: Math.round((scores.health || 0)), // Using health as proxy for now
        foundation_stability: foundationStability,
        change_capacity: changeCapacity,
        context_summary: contextSummary,
      };

      const { error } = await supabase
        .from('life_audits')
        .upsert(auditData);

      if (error) {
        console.error('Error saving audit:', error);
        Alert.alert('Error', 'Failed to save your audit results. Please try again.');
        return;
      }

      // Update user profile to mark audit as completed
      await supabase
        .from('users')
        .update({ life_audit_completed: true })
        .eq('id', user.id);

      console.log('Life audit completed successfully');
      
      // Navigate to results
      router.push('/life-audit-results');
      
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderInitialQuestion = () => {
    const question = INITIAL_QUESTIONS[currentStep];
    
    return (
      <View style={styles.questionContainer}>
        <Text style={styles.questionNumber}>
          Question {currentStep + 1} of {INITIAL_QUESTIONS.length + LIFE_AREAS.length * 4}
        </Text>
        <Text style={styles.questionText}>{question.text}</Text>
        
        <View style={styles.optionsContainer}>
          {question.options.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={styles.optionButton}
              onPress={() => handleInitialResponse(question.id, option.value)}
            >
              <Text style={styles.optionText}>{option.label}</Text>
              <Ionicons name="chevron-forward" size={16} color="#666" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderLifeAreaQuestion = () => {
    const area = LIFE_AREAS[currentAreaIndex];
    const question = area.questions[currentQuestionIndex];
    const currentResponse = responses.find(r => r.questionId === question.id && r.areaId === area.id);
    
    const totalQuestions = INITIAL_QUESTIONS.length + LIFE_AREAS.reduce((sum, area) => sum + area.questions.length, 0);
    const currentQuestionNumber = INITIAL_QUESTIONS.length + 
      LIFE_AREAS.slice(0, currentAreaIndex).reduce((sum, area) => sum + area.questions.length, 0) + 
      currentQuestionIndex + 1;

    return (
      <View style={styles.questionContainer}>
        <View style={styles.areaHeader}>
          <View style={[styles.areaIcon, { backgroundColor: area.color }]}>
            <Ionicons name={area.icon} size={24} color="#fff" />
          </View>
          <Text style={styles.areaName}>{area.name}</Text>
        </View>
        
        <Text style={styles.questionNumber}>
          Question {currentQuestionNumber} of {totalQuestions}
        </Text>
        <Text style={styles.questionText}>{question.text}</Text>
        
        <View style={styles.scaleContainer}>
          <View style={styles.scaleLabels}>
            <Text style={styles.scaleLabel}>Poor</Text>
            <Text style={styles.scaleLabel}>Excellent</Text>
          </View>
          <View style={styles.scaleButtons}>
            {[1, 2, 3, 4, 5].map((value) => (
              <TouchableOpacity
                key={value}
                style={[
                  styles.scaleButton,
                  currentResponse?.value === value && styles.scaleButtonSelected,
                ]}
                onPress={() => handleScaleResponse(question.id, area.id, value)}
              >
                <Text style={[
                  styles.scaleButtonText,
                  currentResponse?.value === value && styles.scaleButtonTextSelected,
                ]}>
                  {value}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    );
  };

  const canProceed = () => {
    if (currentStep < INITIAL_QUESTIONS.length) {
      return responses.some(r => r.questionId === INITIAL_QUESTIONS[currentStep].id);
    } else {
      const area = LIFE_AREAS[currentAreaIndex];
      const question = area.questions[currentQuestionIndex];
      return responses.some(r => r.questionId === question.id && r.areaId === area.id);
    }
  };

  const isLastQuestion = () => {
    return currentStep >= INITIAL_QUESTIONS.length && 
           currentAreaIndex === LIFE_AREAS.length - 1 && 
           currentQuestionIndex === LIFE_AREAS[currentAreaIndex].questions.length - 1;
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.introSection}>
          <Text style={styles.introTitle}>Let's understand where you are</Text>
          <Text style={styles.introText}>
            This quick assessment will help us personalize your experience and create goals that fit your life.
          </Text>
        </View>

        {currentStep < INITIAL_QUESTIONS.length ? renderInitialQuestion() : renderLifeAreaQuestion()}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.navigationButtons}>
          {(currentStep > 0 || currentAreaIndex > 0 || currentQuestionIndex > 0) && (
            <TouchableOpacity
              style={styles.backNavButton}
              onPress={previousQuestion}
            >
              <Ionicons name="chevron-back" size={20} color="#666" />
              <Text style={styles.backNavButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={[
              styles.nextButton,
              !canProceed() && styles.nextButtonDisabled,
              loading && styles.nextButtonDisabled,
            ]}
            onPress={isLastQuestion() ? saveAuditResults : nextQuestion}
            disabled={!canProceed() || loading}
          >
            <Text style={styles.nextButtonText}>
              {loading ? 'Saving...' : isLastQuestion() ? 'Complete Audit' : 'Next'}
            </Text>
            {!loading && !isLastQuestion() && (
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 40,
  },
  introSection: {
    marginBottom: 32,
    alignItems: 'center',
  },
  introTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 12,
  },
  introText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  questionContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
  },
  areaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  areaIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  areaName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  questionNumber: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  questionText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
    lineHeight: 26,
    marginBottom: 24,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  scaleContainer: {
    alignItems: 'center',
  },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  scaleLabel: {
    fontSize: 14,
    color: '#666',
  },
  scaleButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  scaleButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  scaleButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  scaleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  scaleButtonTextSelected: {
    color: '#fff',
  },
  footer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    padding: 20,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backNavButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  backNavButtonText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 4,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  nextButtonDisabled: {
    backgroundColor: '#ccc',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
