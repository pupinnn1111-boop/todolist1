import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import type { Todo } from '@/lib/todos';

interface TodoItemProps {
    todo: Todo;
    onToggle: (id: string) => void;
    onEdit: (todo: Todo) => void;
    onDelete: (id: string) => void;
}

export default function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
    const colorScheme = useColorScheme() ?? 'dark';
    const colors = Colors[colorScheme];
    const isCompleted = !!todo.completed;

    function formatDate(dateStr: string) {
        try {
            const date = new Date(dateStr);
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            const diffMin = Math.floor(diffMs / 60000);
            const diffHour = Math.floor(diffMs / 3600000);
            const diffDay = Math.floor(diffMs / 86400000);

            if (diffMin < 1) return 'Baru saja';
            if (diffMin < 60) return `${diffMin} menit lalu`;
            if (diffHour < 24) return `${diffHour} jam lalu`;
            if (diffDay < 7) return `${diffDay} hari lalu`;

            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            });
        } catch {
            return '';
        }
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            {/* Checkbox */}
            <TouchableOpacity
                style={[
                    styles.checkbox,
                    isCompleted && styles.checkboxChecked,
                    !isCompleted && { borderColor: colors.textMuted },
                ]}
                onPress={() => onToggle(todo.id)}
                activeOpacity={0.7}
            >
                {isCompleted && (
                    <Ionicons name="checkmark" size={14} color="#fff" />
                )}
            </TouchableOpacity>

            {/* Content */}
            <View style={styles.content}>
                <Text
                    style={[
                        styles.title,
                        { color: colors.text },
                        isCompleted && { textDecorationLine: 'line-through', color: colors.textMuted },
                    ]}
                    numberOfLines={2}
                >
                    {todo.title}
                </Text>
                {todo.description ? (
                    <Text
                        style={[
                            styles.description,
                            { color: colors.textSecondary },
                            isCompleted && { textDecorationLine: 'line-through', opacity: 0.5 },
                        ]}
                        numberOfLines={2}
                    >
                        {todo.description}
                    </Text>
                ) : null}
                <Text style={[styles.time, { color: colors.textMuted }]}>
                    {formatDate(todo.created_at)}
                </Text>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => onEdit(todo)}
                    activeOpacity={0.6}
                >
                    <Ionicons name="pencil-outline" size={18} color={colors.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => onDelete(todo.id)}
                    activeOpacity={0.6}
                >
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        marginBottom: 10,
        gap: 14,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 7,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 2,
    },
    checkboxChecked: {
        backgroundColor: '#6C63FF',
        borderColor: '#6C63FF',
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
    },
    description: {
        fontSize: 13,
        marginTop: 4,
        lineHeight: 19,
    },
    time: {
        fontSize: 11,
        marginTop: 6,
    },
    actions: {
        flexDirection: 'row',
        gap: 4,
    },
    actionBtn: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
    },
});
