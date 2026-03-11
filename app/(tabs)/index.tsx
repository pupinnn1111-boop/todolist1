import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  useColorScheme,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/auth-context';
import { Colors } from '@/constants/theme';
import { getTodos, createTodo, updateTodo, deleteTodo, toggleTodo, Todo } from '@/lib/todos';
import TodoItem from '@/components/todo-item';
import AddTodoModal from '@/components/add-todo-modal';

type FilterType = 'all' | 'pending' | 'done';

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { user, logout } = useAuth();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Load todos on focus
  useFocusEffect(
    useCallback(() => {
      loadTodos();
    }, [user])
  );

  async function loadTodos() {
    if (!user) return;
    try {
      const data = await getTodos(user.id);
      setTodos(data);
    } catch (err) {
      console.error('Failed to load todos:', err);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    await loadTodos();
    setRefreshing(false);
  }

  async function handleSaveTodo(title: string, description: string) {
    if (!user) return;

    if (editingTodo) {
      await updateTodo(editingTodo.id, user.id, { title, description });
    } else {
      await createTodo(user.id, title, description);
    }
    setEditingTodo(null);
    await loadTodos();
  }

  async function handleToggle(id: string) {
    if (!user) return;
    await toggleTodo(id, user.id);
    await loadTodos();
  }

  function handleEdit(todo: Todo) {
    setEditingTodo(todo);
    setModalVisible(true);
  }

  function handleDelete(id: string) {
    Alert.alert(
      'Hapus Tugas?',
      'Tugas ini akan dihapus secara permanen.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            await deleteTodo(id, user.id);
            await loadTodos();
          },
        },
      ]
    );
  }

  function handleLogout() {
    Alert.alert('Logout', 'Yakin mau keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout },
    ]);
  }

  // Filter
  const filteredTodos = todos.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'done') return !!t.completed;
    return true;
  });

  const total = todos.length;
  const done = todos.filter((t) => t.completed).length;
  const pending = total - done;

  // Date display
  const dateStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'Semua' },
    { key: 'pending', label: 'Belum' },
    { key: 'done', label: 'Selesai' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.text }]}>
            Halo, {user?.username}! 👋
          </Text>
          <Text style={[styles.date, { color: colors.textSecondary }]}>{dateStr}</Text>
        </View>
        <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: colors.inputBg, borderColor: colors.border }]} onPress={handleLogout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { label: 'Total', value: total },
          { label: 'Selesai', value: done },
          { label: 'Belum', value: pending },
        ].map((stat) => (
          <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Text style={styles.statNumber}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterTab, filter === f.key && styles.filterTabActive]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.7}
          >
            {filter === f.key ? (
              <LinearGradient
                colors={['#6C63FF', '#A855F7']}
                style={styles.filterGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.filterTextActive}>{f.label}</Text>
              </LinearGradient>
            ) : (
              <Text style={[styles.filterText, { color: colors.textSecondary }]}>{f.label}</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Todo List */}
      {filteredTodos.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="checkmark-done-circle-outline" size={72} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Belum ada tugas</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            Tap tombol + untuk menambah tugas baru
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTodos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TodoItem
              todo={item}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setEditingTodo(null);
          setModalVisible(true);
        }}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={['#6C63FF', '#A855F7']}
          style={styles.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="add" size={30} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Modal */}
      <AddTodoModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditingTodo(null);
        }}
        onSave={handleSaveTodo}
        editTodo={editingTodo}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  date: {
    fontSize: 13,
    marginTop: 2,
  },
  logoutBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: '#6C63FF',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  filterTab: {
    borderRadius: 50,
    overflow: 'hidden',
  },
  filterTabActive: {},
  filterGradient: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 50,
  },
  filterText: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    marginTop: 6,
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    borderRadius: 18,
    elevation: 8,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  fabGradient: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
