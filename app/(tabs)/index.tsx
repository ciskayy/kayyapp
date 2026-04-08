import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, FlatList, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { auth } from '@/lib/firebase';

type Todo = {
  id: string;
  text: string;
  done: boolean;
};

export default function HomeScreen() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);

  const [todo, setTodo] = useState('');
  const [todos, setTodos] = useState<Todo[]>([]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        router.replace('/login');
        return;
      }
      setEmail(user.email ?? user.uid);
    });
    return unsubscribe;
  }, [router]);

  const onLogout = async () => {
    await signOut(auth);
    router.replace('/login');
  };

  // CREATE
  const addTodo = () => {
    if (!todo.trim()) return;

    const newTodo: Todo = {
      id: Date.now().toString(),
      text: todo,
      done: false,
    };

    setTodos([...todos, newTodo]);
    setTodo('');
  };

  // UPDATE
  const toggleTodo = (id: string) => {
    setTodos(
      todos.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  // DELETE
  const deleteTodo = (id: string) => {
    setTodos(todos.filter((item) => item.id !== id));
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Home</ThemedText>
      <ThemedText type="subtitle">Nama user login</ThemedText>
      <ThemedText type="defaultSemiBold">{email ?? '-'}</ThemedText>

      {/* INPUT TODO */}
      <TextInput
        placeholder="Tulis todo..."
        value={todo}
        onChangeText={setTodo}
        style={styles.input}
      />

      <Pressable style={styles.addButton} onPress={addTodo}>
        <ThemedText style={{ color: '#fff' }}>Tambah</ThemedText>
      </Pressable>

      {/* LIST TODO */}
      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.todoItem}>
            <Pressable onPress={() => toggleTodo(item.id)}>
              <ThemedText
                style={{
                  textDecorationLine: item.done ? 'line-through' : 'none',
                }}
              >
                {item.text}
              </ThemedText>
            </Pressable>

            <Pressable onPress={() => deleteTodo(item.id)}>
              <ThemedText style={{ color: 'red' }}>❌</ThemedText>
            </Pressable>
          </View>
        )}
      />

      <Pressable style={styles.logoutButton} onPress={onLogout}>
        <ThemedText type="defaultSemiBold" style={styles.logoutButtonText}>
          Logout
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
  },
  addButton: {
    backgroundColor: '#22c55e',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  todoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  logoutButton: {
    marginTop: 10,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ffffff',
  },
});