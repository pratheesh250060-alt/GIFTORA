import { useState } from "react";
import {
  Alert,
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
  background: "#FFF7FC",
  white: "#FFFFFF",
  text: "#29213D",
  muted: "#887C94",
  border: "#F0E4F1",
  danger: "#E05265",
};

export default function ProfileScreen() {
  const [notifications, setNotifications] = useState(true);
  const [reminders, setReminders] = useState(true);

  const confirmLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => {
          Alert.alert(
            "Not Connected",
            "Authentication and logout will be connected later.",
          );
        },
      },
    ]);
  };

  const showInfo = (title: string) => {
    Alert.alert(title, `${title} settings will be available soon.`);
  };

  const SettingRow = ({
    icon,
    title,
    subtitle,
    onPress,
    rightText,
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress: () => void;
    rightText?: string;
  }) => (
    <TouchableOpacity style={styles.settingRow} onPress={onPress}>
      <View style={styles.settingIcon}>
        <Text style={styles.settingEmoji}>{icon}</Text>
      </View>

      <View style={styles.settingDetails}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle ? (
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        ) : null}
      </View>

      <Text style={styles.settingRight}>{rightText || "›"}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.heading}>My Profile</Text>
          <Text style={styles.subtitle}>Manage your GIFTORA account</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>P</Text>
          </View>

          <Text style={styles.userName}>Pratheesh</Text>
          <Text style={styles.userEmail}>pratheesh@example.com</Text>

          <TouchableOpacity
            style={styles.editProfileButton}
            onPress={() => showInfo("Edit Profile")}
          >
            <Text style={styles.editProfileText}>✏️ Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Account */}
        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.settingsCard}>
          <SettingRow
            icon="👤"
            title="Personal Information"
            subtitle="Manage your personal details"
            onPress={() => showInfo("Personal Information")}
          />

          <View style={styles.separator} />

          <SettingRow
            icon="💰"
            title="Gift Budget"
            subtitle="Manage your gifting budget"
            onPress={() => showInfo("Gift Budget")}
          />

          <View style={styles.separator} />

          <SettingRow
            icon="🔒"
            title="Privacy & Security"
            subtitle="Manage account security"
            onPress={() => showInfo("Privacy & Security")}
          />
        </View>

        {/* Preferences */}
        <Text style={styles.sectionTitle}>Preferences</Text>

        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Text style={styles.settingEmoji}>🔔</Text>
            </View>

            <View style={styles.settingDetails}>
              <Text style={styles.settingTitle}>Notifications</Text>
              <Text style={styles.settingSubtitle}>
                Receive app notifications
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.toggle, notifications && styles.toggleActive]}
              onPress={() => setNotifications(!notifications)}
            >
              <View
                style={[
                  styles.toggleCircle,
                  notifications && styles.toggleCircleActive,
                ]}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.separator} />

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Text style={styles.settingEmoji}>📅</Text>
            </View>

            <View style={styles.settingDetails}>
              <Text style={styles.settingTitle}>Occasion Reminders</Text>
              <Text style={styles.settingSubtitle}>
                Get reminded about special days
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.toggle, reminders && styles.toggleActive]}
              onPress={() => setReminders(!reminders)}
            >
              <View
                style={[
                  styles.toggleCircle,
                  reminders && styles.toggleCircleActive,
                ]}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.separator} />

          <SettingRow
            icon="🌐"
            title="Language"
            subtitle="Choose your preferred language"
            rightText="English ›"
            onPress={() => showInfo("Language")}
          />
        </View>

        {/* Support */}
        <Text style={styles.sectionTitle}>Support</Text>

        <View style={styles.settingsCard}>
          <SettingRow
            icon="❓"
            title="Help & Support"
            onPress={() => showInfo("Help & Support")}
          />

          <View style={styles.separator} />

          <SettingRow
            icon="ℹ️"
            title="About GIFTORA"
            onPress={() => showInfo("About GIFTORA")}
          />

          <View style={styles.separator} />

          <SettingRow
            icon="📜"
            title="Terms & Privacy Policy"
            onPress={() => showInfo("Terms & Privacy Policy")}
          />
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
          <Text style={styles.logoutText}>↪ Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>GIFTORA v1.0.0</Text>

        <Text style={styles.footer}>Made with ❤️ for every special moment</Text>

        <View style={{ height: 30 }} />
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
    paddingVertical: 18,
  },

  heading: {
    fontSize: 25,
    fontWeight: "900",
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 5,
  },

  profileCard: {
    marginHorizontal: 20,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  avatar: {
    width: 85,
    height: 85,
    borderRadius: 45,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    fontSize: 36,
    fontWeight: "900",
    color: COLORS.white,
  },

  userName: {
    fontSize: 22,
    fontWeight: "900",
    color: COLORS.text,
    marginTop: 14,
  },

  userEmail: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 5,
  },

  editProfileButton: {
    backgroundColor: "#F3E6FA",
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 17,
  },

  editProfileText: {
    color: COLORS.primary,
    fontWeight: "800",
    fontSize: 13,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.text,
    marginHorizontal: 22,
    marginTop: 25,
    marginBottom: 12,
  },

  settingsCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    borderRadius: 17,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },

  settingIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#F9EAF8",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  settingEmoji: {
    fontSize: 20,
  },

  settingDetails: {
    flex: 1,
  },

  settingTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
  },

  settingSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  settingRight: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: "700",
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 54,
  },

  toggle: {
    width: 45,
    height: 25,
    borderRadius: 20,
    backgroundColor: "#DDD4E0",
    justifyContent: "center",
    paddingHorizontal: 3,
  },

  toggleActive: {
    backgroundColor: COLORS.primary,
  },

  toggleCircle: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: COLORS.white,
  },

  toggleCircleActive: {
    alignSelf: "flex-end",
  },

  logoutButton: {
    marginHorizontal: 20,
    marginTop: 25,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FDECEF",
    alignItems: "center",
  },

  logoutText: {
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: "900",
  },

  version: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 22,
  },

  footer: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 7,
  },
});
