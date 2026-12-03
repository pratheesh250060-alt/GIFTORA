import { useCallback, useState } from 'react';
import { Alert, Platform, RefreshControl, StyleSheet, Switch, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { EmptyState } from '../components/EmptyState';
import { Fab } from '../components/Fab';
import { ModalForm } from '../components/ModalForm';
import { OccasionCard } from '../components/OccasionCard';
import { TextField } from '../components/TextField';
import { useAuth } from '../context/AuthContext';
import { listOccasions, createOccasion, updateOccasion, deleteOccasion } from '../services/occasionService';
import { validateOccasion, isDuplicateOccasion } from '../lib/validation';
import { sortOccasions } from '../lib/selectors';
import { syncOccasionReminder, cancelOccasionReminder, configureNotifications } from '../lib/notifications';
import { toDateKey, fromDateKey } from '../lib/dates';
import { formatDisplayDate } from '../lib/format';
import { REMINDER_OPTIONS } from '../constants/options';
import { colors } from '../theme/theme';
import type { Occasion } from '../types';

const today = () => toDateKey(new Date());
const emptyForm = () => ({ name: '', recipientName: '', occasionDate: today(), description: '', reminderEnabled: false, reminderDaysBefore: 1 });

export function OccasionsScreen() {
  const { session } = useAuth();
  const uid = session?.user.id;
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Occasion | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const load = useCallback(async () => {
    if (!uid) return;
    setLoading(true);
    const res = await listOccasions(uid);
    setError(res.error);
    setOccasions(res.data);
    setLoading(false);
  }, [uid]);

  useFocusEffect(useCallback(() => { configureNotifications(); load(); }, [load]));

  const { upcoming, earlier } = sortOccasions(occasions);

  const openAdd = () => { setEditing(null); setForm(emptyForm()); setFormErrors({}); setModalOpen(true); };
  const openEdit = (o: Occasion) => {
    setEditing(o);
    setForm({ name: o.name, recipientName: o.recipient_name, occasionDate: o.occasion_date, description: o.description, reminderEnabled: o.reminder_enabled, reminderDaysBefore: o.reminder_days_before });
    setFormErrors({});
    setModalOpen(true);
  };

  const onDateChange = (_: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selected) setForm((f) => ({ ...f, occasionDate: toDateKey(selected) }));
  };

  const onSave = async () => {
    if (!uid) return;
    const { errors, value } = validateOccasion(form);
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    if (!value) return;
    if (isDuplicateOccasion(occasions, value, editing?.id)) {
      setFormErrors({ name: 'A similar occasion already exists for this recipient and date.' });
      return;
    }
    setSaving(true);
    const res = editing ? await updateOccasion(editing.id, uid, value) : await createOccasion(uid, value);
    setSaving(false);
    if (res.error || !res.data) { setFormErrors({ form: res.error ?? 'Unable to save occasion.' }); return; }
    const warn = await syncOccasionReminder(res.data);
    setModalOpen(false);
    if (warn) Alert.alert('Reminder', warn);
    load();
  };

  const onDelete = (o: Occasion) => {
    Alert.alert('Delete occasion', `Delete "${o.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        if (!uid) return;
        await cancelOccasionReminder(o.id);
        const res = await deleteOccasion(o.id, uid);
        if (res.error) setError(res.error); else load();
      }},
    ]);
  };

  return (
    <Screen scroll refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.pink} />}>
      <View style={styles.header}>
        <Text style={styles.title}>Occasions</Text>
        <Text style={styles.sub}>Never miss a celebration.</Text>
      </View>
      {error ? <Banner tone="error" message={error} /> : null}

      {occasions.length === 0 && !loading ? (
        <Card><EmptyState icon="calendar-outline" title="No occasions yet" message="Add birthdays and special occasions to get reminders." actionLabel="Add occasion" onAction={openAdd} /></Card>
      ) : (
        <>
          {upcoming.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Upcoming</Text>
              {upcoming.map((o) => <OccasionCard key={o.id} occasion={o} onEdit={openEdit} onDelete={onDelete} />)}
            </View>
          ) : null}
          {earlier.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Past</Text>
              {earlier.map((o) => <OccasionCard key={o.id} occasion={o} onEdit={openEdit} onDelete={onDelete} />)}
            </View>
          ) : null}
        </>
      )}

      <View style={{ height: 80 }} />
      <Fab onPress={openAdd} label="Add occasion" />

      <ModalForm visible={modalOpen} title={editing ? 'Edit Occasion' : 'Add Occasion'} onClose={() => setModalOpen(false)}>
        {formErrors.form ? <Banner tone="error" message={formErrors.form} /> : null}
        <TextField label="Occasion name" value={form.name} onChangeText={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="e.g. Mom's Birthday" error={formErrors.name} />
        <TextField label="Recipient name" value={form.recipientName} onChangeText={(v) => setForm((f) => ({ ...f, recipientName: v }))} placeholder="Who is this for?" autoCapitalize="words" error={formErrors.recipientName} />
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Occasion date</Text>
          <Button title={formatDisplayDate(form.occasionDate)} variant="secondary" onPress={() => setShowDatePicker(true)} />
          {formErrors.occasionDate ? <Text style={styles.errText}>{formErrors.occasionDate}</Text> : null}
        </View>
        {showDatePicker ? (
          <DateTimePicker value={fromDateKey(form.occasionDate)} mode="date" display={Platform.OS === 'ios' ? 'inline' : 'default'} onChange={onDateChange} />
        ) : null}
        <TextField label="Description (optional)" value={form.description} onChangeText={(v) => setForm((f) => ({ ...f, description: v }))} placeholder="Gift ideas, notes..." multiline error={formErrors.description} />
        <View style={styles.switchRow}>
          <Text style={styles.fieldLabel}>Enable reminder</Text>
          <Switch value={form.reminderEnabled} onValueChange={(v) => setForm((f) => ({ ...f, reminderEnabled: v }))} trackColor={{ false: colors.border, true: colors.pink }} thumbColor={colors.white} />
        </View>
        {form.reminderEnabled ? (
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Remind me</Text>
            <View style={styles.chipsWrap}>
              {REMINDER_OPTIONS.map((opt) => (
                <Chip key={opt.days} label={opt.label} selected={form.reminderDaysBefore === opt.days} onPress={() => setForm((f) => ({ ...f, reminderDaysBefore: opt.days }))} />
              ))}
            </View>
          </View>
        ) : null}
        <Button title={editing ? 'Save Changes' : 'Add Occasion'} onPress={onSave} loading={saving} />
      </ModalForm>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 2 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted },
  section: { gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.purpleDeep },
  field: { gap: 6 },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  errText: { fontSize: 12, color: colors.danger },
});
