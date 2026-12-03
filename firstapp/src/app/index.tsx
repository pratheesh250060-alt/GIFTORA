import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const COLORS = {
  primary: "#9B59B6",
  secondary: "#E879C5",
  background: "#FFF7FC",
  white: "#FFFFFF",
  text: "#29213D",
  muted: "#887C94",
  border: "#F0E4F1",
};

export default function HomeScreen() {
  const budget = 10000;
  const spent = 3500;
  const remaining = budget - spent;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>GIFTORA 🎁</Text>
            <Text style={styles.subtitle}>Make every moment special</Text>
          </View>

          <TouchableOpacity style={styles.profileButton}>
            <Text style={styles.profileIcon}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Welcome */}
        <View style={styles.welcome}>
          <Text style={styles.welcomeTitle}>Hello, Pratheesh! 👋</Text>
          <Text style={styles.welcomeSubtitle}>
            Ready to make someone smile today?
          </Text>
        </View>

        {/* Budget Card */}
        <View style={styles.budgetCard}>
          <Text style={styles.cardLabel}>Your Gift Budget</Text>

          <Text style={styles.budgetAmount}>
            ₹{budget.toLocaleString("en-IN")}
          </Text>

          <View style={styles.budgetRow}>
            <Text style={styles.budgetInfo}>
              Spent: ₹{spent.toLocaleString("en-IN")}
            </Text>

            <Text style={styles.budgetInfo}>
              Remaining: ₹{remaining.toLocaleString("en-IN")}
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${(spent / budget) * 100}%` },
              ]}
            />
          </View>
        </View>

        {/* Quick Stats */}
        <Text style={styles.sectionTitle}>Your Gift Overview</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>🎁</Text>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Gift Ideas</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>❤️</Text>
            <Text style={styles.statNumber}>5</Text>
            <Text style={styles.statLabel}>Purchased</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>🎉</Text>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
        </View>

        {/* Upcoming Occasions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Occasions</Text>

          <Text style={styles.viewAll}>View All</Text>
        </View>

        <View style={styles.occasionCard}>
          <View style={styles.occasionIcon}>
            <Text style={styles.occasionEmoji}>🎂</Text>
          </View>

          <View style={styles.occasionDetails}>
            <Text style={styles.occasionName}>Birthday</Text>
            <Text style={styles.occasionDate}>Your friend's special day</Text>
          </View>

          <Text style={styles.daysLeft}>5 days</Text>
        </View>

        <View style={styles.occasionCard}>
          <View style={styles.occasionIcon}>
            <Text style={styles.occasionEmoji}>💍</Text>
          </View>

          <View style={styles.occasionDetails}>
            <Text style={styles.occasionName}>Anniversary</Text>
            <Text style={styles.occasionDate}>Special celebration</Text>
          </View>

          <Text style={styles.daysLeft}>12 days</Text>
        </View>

        {/* Gift Inspiration */}
        <Text style={styles.sectionTitle}>Gift Inspiration ✨</Text>

        <View style={styles.inspirationCard}>
          <Text style={styles.inspirationEmoji}>💝</Text>

          <View style={styles.inspirationDetails}>
            <Text style={styles.inspirationTitle}>Find the Perfect Gift</Text>

            <Text style={styles.inspirationSubtitle}>
              Discover thoughtful gifts for every occasion.
            </Text>
          </View>
        </View>

        <View style={{ height: 25 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    paddingHorizontal: 22,
    paddingVertical: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  logo: {
    fontSize: 25,
    fontWeight: "900",
    color: COLORS.primary,
    letterSpacing: 1,
  },

  subtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },

  profileButton: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: "#F0DDF5",
    alignItems: "center",
    justifyContent: "center",
  },

  profileIcon: {
    fontSize: 22,
  },

  welcome: {
    paddingHorizontal: 22,
    marginTop: 18,
    marginBottom: 22,
  },

  welcomeTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.text,
  },

  welcomeSubtitle: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 7,
  },

  budgetCard: {
    marginHorizontal: 20,
    backgroundColor: COLORS.primary,
    padding: 22,
    borderRadius: 22,
  },

  cardLabel: {
    fontSize: 14,
    color: "#F4E7FA",
  },

  budgetAmount: {
    fontSize: 34,
    fontWeight: "900",
    color: COLORS.white,
    marginVertical: 12,
  },

  budgetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  budgetInfo: {
    fontSize: 12,
    color: COLORS.white,
  },

  progressBackground: {
    height: 9,
    backgroundColor: "#D5B9E4",
    borderRadius: 10,
    marginTop: 18,
    overflow: "hidden",
  },

  progressFill: {
    height: 9,
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
    marginHorizontal: 22,
    marginTop: 27,
    marginBottom: 15,
  },

  statsContainer: {
    flexDirection: "row",
    marginHorizontal: 16,
    gap: 10,
  },

  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statIcon: {
    fontSize: 23,
  },

  statNumber: {
    fontSize: 23,
    fontWeight: "900",
    color: COLORS.primary,
    marginTop: 8,
  },

  statLabel: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginRight: 22,
  },

  viewAll: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 12,
  },

  occasionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  occasionIcon: {
    width: 48,
    height: 48,
    backgroundColor: "#F9EAF8",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  occasionEmoji: {
    fontSize: 25,
  },

  occasionDetails: {
    flex: 1,
  },

  occasionName: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },

  occasionDate: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 5,
  },

  daysLeft: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
  },

  inspirationCard: {
    marginHorizontal: 20,
    backgroundColor: "#F3E6FA",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  inspirationEmoji: {
    fontSize: 38,
  },

  inspirationDetails: {
    flex: 1,
  },

  inspirationTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },

  inspirationSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 5,
    lineHeight: 18,
  },
});
