import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/services/supabase';
import type { Database } from '@/services/supabase';

type DailyTodo = Database['public']['Tables']['daily_todos']['Row'];

export default function TodayScreen() {
  const [todos, setTodos] = useState<DailyTodo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTodaysTodos();
  }, []);

  const loadTodaysTodos = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('daily_todos')
        .select('*')
        .eq('user_id', user.id)
        .eq('scheduled_date', today)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error loading todos:', error);
        return;
      }

      setTodos(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const toggleTodo = async (todoId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    const completedAt = newStatus === 'completed' ? new Date().toISOString() : null;

    try {
      const { error } = await supabase
        .from('daily_todos')
        .update({ 
          status: newStatus,
          completed_at: completedAt
        })
        .eq('id', todoId);

      if (error) {
        console.error('Error updating todo:', error);
        return;
      }

      // Update local state
      setTodos(todos.map(todo => 
        todo.id === todoId 
          ? { ...todo, status: newStatus, completed_at: completedAt }
          : todo
      ));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTodaysTodos();
  };

  const completedCount = todos.filter(todo => todo.status === 'completed').length;
  const totalCount = todos.length;

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Today's Focus</Text>
        <Text style={styles.date}>
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            month: 'long', 
            day: 'numeric' 
          })}
        </Text>
        
        {totalCount > 0 && (
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              {completedCount} of {totalCount} completed
            </Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${(completedCount / totalCount) * 100}%` }
                ]} 
              />
            </View>
          </View>
        )}
      </View>

      <View style={styles.todosContainer}>
        {loading ? (
          <Text style={styles.emptyText}>Loading your tasks...</Text>
        ) : todos.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-circle-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No tasks for today</Text>
            <Text style={styles.emptySubtext}>
              Create some goals to get personalized daily tasks
            </Text>
          </View>
        ) : (
          todos.map((todo) => (
            <TouchableOpacity
              key={todo.id}
              style={[
                styles.todoItem,
                todo.status === 'completed' && styles.todoCompleted
              ]}
              onPress={() => toggleTodo(todo.id, todo.status)}
            >
              <View style={styles.todoLeft}>
                <Ionicons
                  name={todo.status === 'completed' ? 'checkmark-circle' : 'radio-button-off'}
                  size={24}
                  color={todo.status === 'completed' ? '#34C759' : '#007AFF'}
                />
                <View style={styles.todoContent}>
                  <Text style={[
                    styles.todoTitle,
                    todo.status === 'completed' && styles.todoTitleCompleted
                  ]}>
                    {todo.title}
                  </Text>
                  {todo.description && (
                    <Text style={styles.todoDescription}>
                      {todo.description}
                    </Text>
                  )}
                  {todo.motivation_note && (
                    <Text style={styles.motivationNote}>
                      💡 {todo.motivation_note}
                    </Text>
                  )}
                  {todo.estimated_duration_minutes && (
                    <Text style={styles.duration}>
                      ⏱️ {todo.estimated_duration_minutes} min
                    </Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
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
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  date: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e9ecef',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 3,
  },
  todosContainer: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  todoItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  todoCompleted: {
    opacity: 0.7,
  },
  todoLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  todoContent: {
    flex: 1,
    marginLeft: 12,
  },
  todoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  todoTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  todoDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  motivationNote: {
    fontSize: 13,
    color: '#007AFF',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  duration: {
    fontSize: 12,
    color: '#999',
  },
});

