import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    KeyboardAvoidingView,
    Platform,
    useColorScheme,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import type { Todo } from '@/lib/todos';

interface AddTodoModalProps {
    visible: boolean;
    onClose: () => void;
    onSave: (title: string, description: string) => Promise<void>;
    editTodo?: Todo | null;
}

export default function AddTodoModal({ visible, onClose, onSave, editTodo }: AddTodoModalProps) {
    const colorScheme = useColorScheme() ?? 'dark';
    const colors = Colors[colorScheme];

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (editTodo) {
            setTitle(editTodo.title);
            setDescription(editTodo.description || '');
        } else {
            setTitle('');
            setDescription('');
        }
        setError('');
    }, [editTodo, visible]);

    async function handleSave() {
        if (!title.trim()) {
            setError('Judul wajib diisi!');
            return;
        }

        setLoading(true);
        setError('');
        try {
            await onSave(title.trim(), description.trim());
            setTitle('');
            setDescription('');
            onClose();
        } catch (err: any) {
            setError(err.message || 'Gagal menyimpan');
        } finally {
            setLoading(false);
        }
    }

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                style={styles.overlay}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <TouchableOpacity style={styles.overlayBg} onPress={onClose} activeOpacity={1} />

                <View style={[styles.modal, { backgroundColor: colorScheme === 'dark' ? '#12122A' : '#fff' }]}>
                    {/* Header */}
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>
                            {editTodo ? 'Edit Tugas' : 'Tambah Tugas'}
                        </Text>
                        <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
                            <Ionicons name="close" size={24} color={colors.textMuted} />
                        </TouchableOpacity>
                    </View>

                    {/* Error */}
                    {error ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>⚠ {error}</Text>
                        </View>
                    ) : null}

                    {/* Form */}
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Judul</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                        placeholder="Apa yang perlu dikerjakan?"
                        placeholderTextColor={colors.textMuted}
                        value={title}
                        onChangeText={setTitle}
                        autoFocus
                    />

                    <Text style={[styles.label, { color: colors.textSecondary }]}>
                        Deskripsi <Text style={{ color: colors.textMuted, fontWeight: '400' }}>(opsional)</Text>
                    </Text>
                    <TextInput
                        style={[styles.input, styles.textArea, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                        placeholder="Tambahkan detail..."
                        placeholderTextColor={colors.textMuted}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                    />

                    {/* Actions */}
                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={[styles.cancelBtn, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
                            onPress={onClose}
                            activeOpacity={0.7}
                        >
                            <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Batal</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.saveBtn, loading && { opacity: 0.6 }]}
                            onPress={handleSave}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={['#6C63FF', '#A855F7']}
                                style={styles.saveGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" size="small" />
                                ) : (
                                    <Text style={styles.saveText}>Simpan</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    overlayBg: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modal: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 36,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    errorBox: {
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderRadius: 10,
        padding: 10,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.2)',
    },
    errorText: {
        color: '#EF4444',
        fontSize: 13,
        fontWeight: '500',
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 8,
        marginTop: 8,
        letterSpacing: 0.3,
    },
    input: {
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 12,
        fontSize: 15,
        borderWidth: 1,
    },
    textArea: {
        minHeight: 80,
        paddingTop: 14,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 24,
        justifyContent: 'flex-end',
    },
    cancelBtn: {
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
    },
    cancelText: {
        fontSize: 14,
        fontWeight: '500',
    },
    saveBtn: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    saveGradient: {
        paddingHorizontal: 28,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },
});
