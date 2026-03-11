import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    useColorScheme,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/context/auth-context';
import { Colors } from '@/constants/theme';

export default function LoginScreen() {
    const colorScheme = useColorScheme() ?? 'dark';
    const colors = Colors[colorScheme];
    const { login, register } = useAuth();

    const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit() {
        setError('');

        if (!username.trim() || !password) {
            setError('Isi semua field!');
            return;
        }

        if (activeTab === 'register') {
            if (username.trim().length < 3) {
                setError('Username minimal 3 karakter');
                return;
            }
            if (password.length < 6) {
                setError('Password minimal 6 karakter');
                return;
            }
            if (password !== confirmPassword) {
                setError('Password tidak cocok!');
                return;
            }
        }

        setLoading(true);
        try {
            if (activeTab === 'login') {
                await login(username.trim(), password);
            } else {
                await register(username.trim(), password);
            }
        } catch (err: any) {
            setError(err.message || 'Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    }

    function switchTab(tab: 'login' | 'register') {
        setActiveTab(tab);
        setError('');
        setUsername('');
        setPassword('');
        setConfirmPassword('');
    }

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Logo */}
                <View style={styles.logoContainer}>
                    <LinearGradient
                        colors={['#6C63FF', '#A855F7']}
                        style={styles.logoIcon}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Text style={styles.logoCheckmark}>✓</Text>
                    </LinearGradient>
                    <Text style={styles.logoText}>TodoList</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                        Kelola tugasmu dengan mudah
                    </Text>
                </View>

                {/* Tabs */}
                <View style={[styles.tabContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'login' && styles.tabActive]}
                        onPress={() => switchTab('login')}
                        activeOpacity={0.7}
                    >
                        <Text
                            style={[
                                styles.tabText,
                                { color: activeTab === 'login' ? colors.text : colors.textMuted },
                            ]}
                        >
                            Masuk
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'register' && styles.tabActive]}
                        onPress={() => switchTab('register')}
                        activeOpacity={0.7}
                    >
                        <Text
                            style={[
                                styles.tabText,
                                { color: activeTab === 'register' ? colors.text : colors.textMuted },
                            ]}
                        >
                            Daftar
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Error */}
                {error ? (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>⚠ {error}</Text>
                    </View>
                ) : null}

                {/* Form */}
                <View style={styles.formContainer}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Username</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                        placeholder={activeTab === 'register' ? 'Minimal 3 karakter' : 'Masukkan username'}
                        placeholderTextColor={colors.textMuted}
                        value={username}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text style={[styles.label, { color: colors.textSecondary }]}>Password</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                        placeholder={activeTab === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'}
                        placeholderTextColor={colors.textMuted}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    {activeTab === 'register' && (
                        <>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>Konfirmasi Password</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                placeholder="Ulangi password"
                                placeholderTextColor={colors.textMuted}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry
                            />
                        </>
                    )}

                    <TouchableOpacity
                        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                        onPress={handleSubmit}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={['#6C63FF', '#A855F7']}
                            style={styles.submitGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.submitText}>
                                    {activeTab === 'login' ? 'Masuk' : 'Daftar'}
                                </Text>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 36,
    },
    logoIcon: {
        width: 64,
        height: 64,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    logoCheckmark: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '700',
    },
    logoText: {
        fontSize: 32,
        fontWeight: '800',
        color: '#6C63FF',
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 15,
        marginTop: 6,
    },
    tabContainer: {
        flexDirection: 'row',
        borderRadius: 14,
        padding: 4,
        marginBottom: 24,
        borderWidth: 1,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 10,
    },
    tabActive: {
        backgroundColor: 'rgba(108, 99, 255, 0.15)',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
    },
    errorContainer: {
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.2)',
    },
    errorText: {
        color: '#EF4444',
        fontSize: 13,
        fontWeight: '500',
    },
    formContainer: {
        gap: 4,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 6,
        marginTop: 12,
        letterSpacing: 0.3,
    },
    input: {
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 12,
        fontSize: 15,
        borderWidth: 1,
    },
    submitButton: {
        marginTop: 24,
        borderRadius: 12,
        overflow: 'hidden',
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    submitGradient: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});
