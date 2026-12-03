import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { GiftCard } from '../components/GiftCard';
import { OccasionCard } from '../components/OccasionCard';
import { useAuth } from '../context/AuthContext';
import { listGifts } from '../services/giftService';
import { listOccasions } from '../services/occasionService';
import { getBudget } from '../services/budgetService';
import { summarizeBudget, categorySummary } from '../lib/budget';
import { formatMoney } from '../lib/format';
import { recentGifts, sortOccasions } from '../lib/selectors';
import { colors } from '../theme/theme';
import type { Gift, Occasion, BudgetSummary, CategorySummary } from '../types';
import type { MainTabParamList } from '../navigation/types';

export function DashboardScreen() {
  const { session, profile } = useAuth();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!session?.user.id) return;
    setLoading(true);
    setError(null);
    const [gRes, oRes, bRes] = await Promise.all([
      listGifts(session.user.id),
      listOccasions(session.user.id),
      getBudget(session.user.id),
    ]);
    const err = gRes.error || oRes.error || bRes.error;
    if (err) setError(err);
    const g = gRes.data;
    const o = oRes.data;
    const budget = bRes.data?.total_budget ?? 0;
    setGifts(g);
    setOccasions(o);
    setSummary(summarizeBudget(budget, g));
    setCategories(categorySummary(g));
    setLoading(false);
  }, [session]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const upcoming = sortOccasions(occasions).upcoming.slice(0, 3);
  const recent = recentGifts(gifts, 3);
  const name = profile?.full_name?.split(' ')[0] || 'Friend';

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.pink} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Welcome, {name}</Text>
          <Text style={styles.sub}>Here is your gift planning overview.</Text>
        </View>
        <View style={styles.iconBadge}>
          <Ionicons name="gift" size={24} color={colors.pink} />
        </View>
      </View>

      {error ? <Banner tone="error" message={error} /> : null}

      <Card style={styles.budgetCard}>
        <Text style={styles.sectionTitle}>Budget Overview</Text>
        <View style={styles.budgetGrid}>
          <BudgetStat label="Total Budget" value={formatMoney(summary?.totalBudget ?? 0)} />
          <BudgetStat label="Estimated Spend" value={formatMoney(summary?.estimatedSpending ?? 0)} />
          <BudgetStat label="Remaining" value={formatMoney(summary?.remaining ?? 0)} highlight={(summary?.remaining ?? 0) < 0} />
        </View>
        <View style={styles.budgetMeta}>
          <Text style={styles.metaText}>Planned: {summary?.plannedCount ?? 0}</Text>
          <Text style={styles.metaText}>Purchased: {summary?.purchasedCount ?? 0}</Text>
        </View>
      </Card>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming Occasions</Text>
        <Button title="View all" variant="ghost" onPress={() => navigation.navigate('Occasions')} style={styles.linkBtn} />
      </View>
      {upcoming.length === 0 ? (
        <Card><EmptyState icon="calendar-outline" title="No upcoming occasions" message="Add birthdays and celebrations to get reminders." actionLabel="Add occasion" onAction={() => navigation.navigate('Occasions')} /></Card>
      ) : (
        upcoming.map((o) => <OccasionCard key={o.id} occasion={o} onPress={() => navigation.navigate('Occasions')} />)
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Gift Ideas</Text>
        <Button title="View all" variant="ghost" onPress={() => navigation.navigate('GiftIdeas')} style={styles.linkBtn} />
      </View>
      {recent.length === 0 ? (
        <Card><EmptyState icon="gift-outline" title="No gift ideas yet" message="Save gift ideas and track purchases." actionLabel="Add gift" onAction={() => navigation.navigate('GiftIdeas')} /></Card>
      ) : (
        recent.map((g) => <GiftCard key={g.id} gift={g} onTogglePurchased={() => navigation.navigate('GiftIdeas')} onEdit={() => navigation.navigate('GiftIdeas')} onDelete={() => navigation.navigate('GiftIdeas')} />)
      )}

      <Card>
        <Text style={styles.sectionTitle}>Gift Categories</Text>
        {categories.length === 0 ? (
          <Text style={styles.emptyText}>Categories will appear as you add gifts.</Text>
        ) : (
          <View style={styles.catList}>
            {categories.slice(0, 5).map((c) => (
              <View key={c.category} style={styles.catRow}>
                <View style={styles.catLeft}>
                  <View style={styles.catDot} />
                  <Text style={styles.catName}>{c.category}</Text>
                  <Text style={styles.catCount}>{c.count}</Text>
                </View>
                <Text style={styles.catTotal}>{formatMoney(c.total)}</Text>
              </View>
            ))}
          </View>
        )}
      </Card>
    </Screen>
  );
}

function BudgetStat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, highlight && styles.statNegative]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  welcome: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted, marginTop: 2 },
  iconBadge: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.pinkSoft, alignItems: 'center', justifyContent: 'center' },
  budgetCard: { gap: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  budgetGrid: { gap: 10 },
  stat: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statLabel: { fontSize: 14, color: colors.muted },
  statValue: { fontSize: 16, fontWeight: '700', color: colors.text },
  statNegative: { color: colors.danger },
  budgetMeta: { flexDirection: 'row', gap: 16, paddingTop: 4, borderTopWidth: 1, borderTopColor: colors.border },
  metaText: { fontSize: 13, color: colors.purpleDeep, fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkBtn: { minHeight: 36, paddingHorizontal: 0 },
  emptyText: { fontSize: 14, color: colors.muted, marginTop: 8 },
  catList: { marginTop: 10, gap: 10 },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.purple },
  catName: { fontSize: 14, color: colors.text, fontWeight: '500' },
  catCount: { fontSize: 12, color: colors.muted, backgroundColor: colors.purpleSoft, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8, overflow: 'hidden' },
  catTotal: { fontSize: 14, fontWeight: '600', color: colors.pinkDeep },
});

