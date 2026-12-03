import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { TextField } from '../components/TextField';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Logo } from '../components/Logo';
import { colors, text } from '../theme/theme';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { friendlyAuthError } from '../lib/errors';
import { validateLogin, validateSignUp } from '../lib/validation';

type Mode = 'signIn' | 'signUp';

export function LoginScreen() {
  const [mode, setMode] = useState<Mode>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setMessage(null);
    if (!isSupabaseConfigured) {
      setMessage('Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
      return;
    }

    const nextErrors =
      mode === 'signIn'
        ? validateLogin(email, password)
        : validateSignUp(name, email, password, confirm);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signIn') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setMessage(friendlyAuthError(error.message));
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (error) {
          setMessage(friendlyAuthError(error.message));
        } else if (!data.session) {
          Alert.alert('Account created', 'Check your email to confirm your account, then sign in.');
          setMode('signIn');
          setPassword('');
          setConfirm('');
        }
      }
    } catch (error) {
      setMessage(friendlyAuthError(error instanceof Error ? error.message : 'Unable to authenticate.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Logo size={92} />
        <Text style={styles.brand}>GIFTORA</Text>
        <Text style={styles.tagline}>Plan thoughtful gifts, remember every occasion.</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.title}>{mode === 'signIn' ? 'Welcome back' : 'Create your account'}</Text>
        <Text style={styles.subtitle}>
          {mode === 'signIn' ? 'Sign in to manage your gift plans.' : 'Start planning gifts and occasions.'}
        </Text>

        {!isSupabaseConfigured ? (
          <Banner tone="error" message="Supabase credentials missing. Configure .env before using authentication." />
        ) : null}
        {message ? <Banner tone="error" message={message} /> : null}

        {mode === 'signUp' ? (
          <TextField
            label="Full name"
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            autoCapitalize="words"
            autoComplete="name"
            error={errors.name}
          />
        ) : null}
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          secure
          autoCapitalize="none"
          autoComplete={mode === 'signIn' ? 'password' : 'password-new'}
          error={errors.password}
        />
        {mode === 'signUp' ? (
          <TextField
            label="Confirm password"
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Re-enter password"
            secure
            autoCapitalize="none"
            autoComplete="password-new"
            error={errors.confirm}
          />
        ) : null}

        <Button
          title={mode === 'signIn' ? 'Sign In' : 'Create Account'}
          onPress={onSubmit}
          loading={loading}
          disabled={!isSupabaseConfigured}
        />

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setMode((m) => (m === 'signIn' ? 'signUp' : 'signIn'));
            setErrors({});
            setMessage(null);
          }}
          style={styles.switchRow}
        >
          <Text style={styles.switchText}>
            {mode === 'signIn' ? "Don't have an account? " : 'Already have an account? '}
            <Text style={styles.switchAction}>{mode === 'signIn' ? 'Sign up' : 'Sign in'}</Text>
          </Text>
        </Pressable>
      </Card>

      <View style={styles.footerNote}>
        <Ionicons name="shield-checkmark-outline" size={16} color={colors.muted} />
        <Text style={styles.footerText}>Your data is secured with Supabase Auth and RLS.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: 20, gap: 8 },
  brand: { fontSize: 24, fontWeight: '800', color: colors.pinkDeep, letterSpacing: 1 },
  tagline: { ...text.body, color: colors.muted, textAlign: 'center' },
  card: { gap: 14 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, lineHeight: 20, color: colors.muted, marginTop: -6 },
  switchRow: { alignItems: 'center', paddingVertical: 4 },
  switchText: { fontSize: 14, color: colors.muted },
  switchAction: { color: colors.pinkDeep, fontWeight: '700' },
  footerNote: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 12, color: colors.muted },
});
