import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function OnboardingChoice() {
  const router = useRouter();

  const handleLifeAuditFirst = () => {
    router.push('/life-audit');
  };

  const handleGoalFirst = () => {
    router.push('/create-goal');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome to Goaly!</Text>
        <Text style={styles.subtitle}>
          Your AI-powered life companion that helps you turn inspiration into action
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.choiceTitle}>How would you like to start?</Text>
        <Text style={styles.choiceSubtitle}>
          Both paths lead to the same place - we just want to meet you where you are
        </Text>

        <View style={styles.optionsContainer}>
          {/* Life Audit First Option */}
          <TouchableOpacity 
            style={styles.optionCard}
            onPress={handleLifeAuditFirst}
          >
            <View style={[styles.optionIcon, { backgroundColor: '#007AFF' }]}>
              <Ionicons name="analytics" size={32} color="#fff" />
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Start with Life Audit</Text>
              <Text style={styles.optionDescription}>
                "I want to understand where I am first, then figure out what to work on"
              </Text>
              <View style={styles.optionBenefits}>
                <Text style={styles.benefitText}>• Get clarity on your foundation</Text>
                <Text style={styles.benefitText}>• Discover your strongest areas</Text>
                <Text style={styles.benefitText}>• Set realistic, achievable goals</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#007AFF" />
          </TouchableOpacity>

          {/* Goal First Option */}
          <TouchableOpacity 
            style={styles.optionCard}
            onPress={handleGoalFirst}
          >
            <View style={[styles.optionIcon, { backgroundColor: '#34C759' }]}>
              <Ionicons name="flag" size={32} color="#fff" />
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Start with a Goal</Text>
              <Text style={styles.optionDescription}>
                "I know what I want to achieve - let's get started!"
              </Text>
              <View style={styles.optionBenefits}>
                <Text style={styles.benefitText}>• Jump right into action</Text>
                <Text style={styles.benefitText}>• Create your first goal</Text>
                <Text style={styles.benefitText}>• Get personalized recommendations</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#34C759" />
          </TouchableOpacity>
        </View>

        <View style={styles.reassurance}>
          <Ionicons name="information-circle" size={20} color="#666" />
          <Text style={styles.reassuranceText}>
            Don't worry - you'll complete both steps. We just want to start where you're most excited!
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#fff',
    padding: 32,
    paddingTop: 60,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  content: {
    padding: 24,
  },
  choiceTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  choiceSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  optionsContainer: {
    gap: 20,
    marginBottom: 32,
  },
  optionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  optionContent: {
    flex: 1,
    marginRight: 12,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 12,
    lineHeight: 20,
  },
  optionBenefits: {
    gap: 4,
  },
  benefitText: {
    fontSize: 13,
    color: '#333',
    lineHeight: 18,
  },
  reassurance: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  reassuranceText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
