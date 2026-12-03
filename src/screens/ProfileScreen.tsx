import { useCallback, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { ModalForm } from '../components/ModalForm';
import { TextField } from '../components/TextField';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { updateProfileName } from '../services/profileService';
import { getBudget, setBudget } from '../services/budgetService';
import { listGifts } from '../services/giftService';
import { summarizeBudget } from '../lib/budget';
import { formatMoney } from '../lib/format';
import { validateName, validateBudget } from '../lib/validation';
import { colors } from '../theme/theme';
import type { BudgetSummary } from '../types';

export function ProfileScreen() {
  const { session, profile, applyProfile, refreshProfile, signOut } = useAuth();
  const uid = session?.user.id;
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editNameOpen, setEditNameOpen] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);

  const [budgetOpen, setBudgetOpen] = useState(false);
  const [budgetValue, setBudgetValue] = useState('');
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [savingBudget, setSavingBudget] = useState(false);

  const load = useCallback(async () => {
    if (!uid) return;
    setLoading(true);
    setError(null);
    const [bRes, gRes] = await Promise.all([getBudget(uid), listGifts(uid)]);
    const err = bRes.error || gRes.error;
    if (err) setError(err);
    setSummary(summarizeBudget(bRes.data?.total_budget ?? 0, gRes.data));
    setLoading(false);
  }, [uid]);

  useFocusEffect(useCallback(() => { refreshProfile(); load(); }, [load, refreshProfile]));

  const openNameEdit = () => {
    setNameValue(profile?.full_name ?? '');
    setNameError(null);
    setEditNameOpen(true);
  };

  const saveName = async () => {
    if (!uid) return;
    const err = validateName(nameValue);
    if (err) { setNameError(err); return; }
    setSavingName(true);
    const res = await updateProfileName(uid, nameValue.trim());
    setSavingName(false);
    if (res.error) { setNameError(res.error); return; }
    if (res.data) applyProfile(res.data);
    setEditNameOpen(false);
  };

  const openBudgetEdit = () => {
    setBudgetValue(String(summary?.totalBudget ?? 0));
    setBudgetError(null);
    setBudgetOpen(true);
  };

  const saveBudget = async () => {
    if (!uid) return;
    const { error: err, amount } = validateBudget(budgetValue);
    if (err || amount === null) { setBudgetError(err); return; }
    setSavingBudget(true);
    const res = await setBudget(uid, amount);
    setSavingBudget(false);
    if (res.error) { setBudgetError(res.error); return; }
    setBudgetOpen(false);
    load();
  };

  const onLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: async () => {
        try { await signOut(); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to log out.'); }
      }},
    ]);
  };

  return (
    <Screen scroll refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.pink} />}>
      <View style={styles.header}>
        <Logo size={72} />
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.sub}>Manage your account and budget.</Text>
      </View>

      {error ? <Banner tone="error" message={error} /> : null}

      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={colors.pink} />
          </View>
          <View style={styles.info}>
            <Text style={styles.name}>{profile?.full_name || 'Friend'}</Text>
            <Text style={styles.email}>{profile?.email || session?.user.email || ''}</Text>
          </View>
        </View>
        <Button title="Edit Profile" variant="secondary" onPress={openNameEdit} />
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Gift Budget</Text>
        <View style={styles.budgetRow}>
          <Text style={styles.budgetLabel}>Total budget</Text>
          <Text style={styles.budgetValue}>{formatMoney(summary?.totalBudget ?? 0)}</Text>
        </View>
        <View style={styles.budgetRow}>
          <Text style={styles.budgetLabel}>Estimated spending</Text>
          <Text style={styles.budgetValue}>{formatMoney(summary?.estimatedSpending ?? 0)}</Text>
        </View>
        <View style={styles.budgetRow}>
          <Text style={styles.budgetLabel}>Remaining</Text>
          <Text style={[styles.budgetValue, (summary?.remaining ?? 0) < 0 && styles.negative]}>
            {formatMoney(summary?.remaining ?? 0)}
          </Text>
        </View>
        <View style={styles.budgetRow}>
          <Text style={styles.budgetLabel}>Planned / Purchased</Text>
          <Text style={styles.budgetValue}>{summary?.plannedCount ?? 0} / {summary?.purchasedCount ?? 0}</Text>
        </View>
        <Button title="Set Budget" variant="secondary" onPress={openBudgetEdit} />
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Account</Text>
        <Text style={styles.hint}>You are signed in securely with Supabase Auth.</Text>
        <Button title="Log Out" variant="danger" onPress={onLogout} />
      </Card>

      <ModalForm visible={editNameOpen} title="Edit Profile" onClose={() => setEditNameOpen(false)}>
        <TextField label="Full name" value={nameValue} onChangeText={setNameValue} placeholder="Your name" autoCapitalize="words" error={nameError ?? undefined} />
        <Button title="Save" onPress={saveName} loading={savingName} />
      </ModalForm>

      <ModalForm visible={budgetOpen} title="Set Gift Budget" onClose={() => setBudgetOpen(false)}>
        <TextField label="Total budget (₹)" value={budgetValue} onChangeText={setBudgetValue} placeholder="0.00" keyboardType="decimal-pad" error={budgetError ?? undefined} />
        <Text style={styles.hint}>Your remaining budget is calculated from all gift estimated prices.</Text>
        <Button title="Save Budget" onPress={saveBudget} loading={savingBudget} />
      </ModalForm>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: 6 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted },
  card: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.pinkSoft, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: '700', color: colors.text },
  email: { fontSize: 14, color: colors.muted },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  budgetLabel: { fontSize: 14, color: colors.muted },
  budgetValue: { fontSize: 15, fontWeight: '700', color: colors.text },
  negative: { color: colors.danger },
  hint: { fontSize: 13, color: colors.muted, lineHeight: 18 },
});
