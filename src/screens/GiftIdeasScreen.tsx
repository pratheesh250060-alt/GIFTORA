import { useCallback, useMemo, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Switch, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { EmptyState } from '../components/EmptyState';
import { Fab } from '../components/Fab';
import { GiftCard } from '../components/GiftCard';
import { ModalForm } from '../components/ModalForm';
import { TextField } from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import { listGifts, createGift, updateGift, deleteGift, setGiftPurchased } from '../services/giftService';
import { validateGift, isDuplicateGift } from '../lib/validation';
import { groupGifts, type GiftGroupMode } from '../lib/selectors';
import { GIFT_CATEGORIES } from '../constants/options';
import { colors } from '../theme/theme';
import type { Gift } from '../types';

const emptyForm = { name: '', recipientName: '', category: 'Birthday', occasionName: '', price: '', isPurchased: false };

export function GiftIdeasScreen() {
  const { session } = useAuth();
  const uid = session?.user.id;
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Gift | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [groupMode, setGroupMode] = useState<GiftGroupMode>('category');

  const load = useCallback(async () => {
    if (!uid) return;
    setLoading(true);
    const res = await listGifts(uid);
    setError(res.error);
    setGifts(res.data);
    setLoading(false);
  }, [uid]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const groups = useMemo(() => groupGifts(gifts, groupMode), [gifts, groupMode]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setFormErrors({}); setModalOpen(true); };
  const openEdit = (g: Gift) => {
    setEditing(g);
    setForm({ name: g.name, recipientName: g.recipient_name, category: g.category, occasionName: g.occasion_name, price: String(g.estimated_price), isPurchased: g.is_purchased });
    setFormErrors({});
    setModalOpen(true);
  };

  const onSave = async () => {
    if (!uid) return;
    const { errors, value } = validateGift(form);
    if (errors.form || Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    if (!value) return;
    if (isDuplicateGift(gifts, value, editing?.id)) {
      setFormErrors({ name: 'A similar gift idea already exists for this recipient and occasion.' });
      return;
    }
    setSaving(true);
    const res = editing ? await updateGift(editing.id, uid, value) : await createGift(uid, value);
    setSaving(false);
    if (res.error) { setFormErrors({ form: res.error }); return; }
    setModalOpen(false);
    load();
  };

  const onDelete = (g: Gift) => {
    Alert.alert('Delete gift', `Delete "${g.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        if (!uid) return;
        const res = await deleteGift(g.id, uid);
        if (res.error) setError(res.error); else load();
      }},
    ]);
  };

  const onToggle = async (g: Gift, purchased: boolean) => {
    if (!uid) return;
    setGifts((prev) => prev.map((x) => (x.id === g.id ? { ...x, is_purchased: purchased } : x)));
    const res = await setGiftPurchased(g.id, uid, purchased);
    if (res.error) { setError(res.error); load(); }
  };

  return (
    <Screen scroll refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.pink} />}>
      <View style={styles.header}>
        <Text style={styles.title}>Gift Ideas</Text>
        <Text style={styles.sub}>Save, organize, and track your gifts.</Text>
      </View>
      {error ? <Banner tone="error" message={error} /> : null}

      <View style={styles.groupRow}>
        {(['category', 'recipient', 'occasion'] as GiftGroupMode[]).map((m) => (
          <Chip key={m} label={m === 'category' ? 'By Category' : m === 'recipient' ? 'By Recipient' : 'By Occasion'} selected={groupMode === m} onPress={() => setGroupMode(m)} />
        ))}
      </View>

      {gifts.length === 0 && !loading ? (
        <Card><EmptyState icon="gift-outline" title="No gift ideas yet" message="Add your first gift idea to start planning." actionLabel="Add gift" onAction={openAdd} /></Card>
      ) : (
        groups.map((group) => (
          <View key={group.title} style={styles.group}>
            <Text style={styles.groupTitle}>{group.title} <Text style={styles.groupCount}>({group.data.length})</Text></Text>
            {group.data.map((g) => (
              <GiftCard key={g.id} gift={g} onTogglePurchased={onToggle} onEdit={openEdit} onDelete={onDelete} />
            ))}
          </View>
        ))
      )}

      <View style={{ height: 80 }} />
      <Fab onPress={openAdd} label="Add gift idea" />

      <ModalForm visible={modalOpen} title={editing ? 'Edit Gift Idea' : 'Add Gift Idea'} onClose={() => setModalOpen(false)}>
        {formErrors.form ? <Banner tone="error" message={formErrors.form} /> : null}
        <TextField label="Gift name" value={form.name} onChangeText={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="e.g. Scented candle set" error={formErrors.name} />
        <TextField label="Recipient name" value={form.recipientName} onChangeText={(v) => setForm((f) => ({ ...f, recipientName: v }))} placeholder="Who is this for?" autoCapitalize="words" error={formErrors.recipientName} />
        <Text style={styles.fieldLabel}>Category</Text>
        <View style={styles.chipsWrap}>
          {GIFT_CATEGORIES.map((c) => (
            <Chip key={c} label={c} selected={form.category === c} onPress={() => setForm((f) => ({ ...f, category: c }))} />
          ))}
        </View>
        {formErrors.category ? <Text style={styles.errText}>{formErrors.category}</Text> : null}
        <TextField label="Occasion (optional)" value={form.occasionName} onChangeText={(v) => setForm((f) => ({ ...f, occasionName: v }))} placeholder="e.g. Birthday, Anniversary" error={formErrors.occasionName} />
        <TextField label="Estimated price (₹)" value={form.price} onChangeText={(v) => setForm((f) => ({ ...f, price: v }))} placeholder="0.00" keyboardType="decimal-pad" error={formErrors.price} />
        <View style={styles.switchRow}>
          <Text style={styles.fieldLabel}>Mark as purchased</Text>
          <Switch value={form.isPurchased} onValueChange={(v) => setForm((f) => ({ ...f, isPurchased: v }))} trackColor={{ false: colors.border, true: colors.pink }} thumbColor={colors.white} />
        </View>
        <Button title={editing ? 'Save Changes' : 'Add Gift'} onPress={onSave} loading={saving} />
      </ModalForm>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 2 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted },
  groupRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  group: { gap: 10 },
  groupTitle: { fontSize: 16, fontWeight: '700', color: colors.purpleDeep },
  groupCount: { color: colors.muted, fontWeight: '600' },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  errText: { fontSize: 12, color: colors.danger },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
