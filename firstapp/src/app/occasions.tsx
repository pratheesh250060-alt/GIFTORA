import { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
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
  danger: "#E05265",
};

type Occasion = {
  id: string;
  name: string;
  person: string;
  date: string;
  type: string;
};

const TYPES = ["Birthday", "Anniversary", "Wedding", "Festival", "Other"];

const TYPE_EMOJIS: Record<string, string> = {
  Birthday: "🎂",
  Anniversary: "💍",
  Wedding: "💒",
  Festival: "🎉",
  Other: "🎁",
};

const INITIAL_OCCASIONS: Occasion[] = [
  {
    id: "1",
    name: "Birthday",
    person: "Friend",
    date: "2026-12-10",
    type: "Birthday",
  },
  {
    id: "2",
    name: "Anniversary",
    person: "Family",
    date: "2026-12-17",
    type: "Anniversary",
  },
];

function getDaysRemaining(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return null;

  const target = new Date(year, month - 1, day);
  if (
    target.getFullYear() !== year ||
    target.getMonth() !== month - 1 ||
    target.getDate() !== day
  ) {
    return null;
  }

  const today = new Date();
  const todayDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  target.setFullYear(today.getFullYear());

  if (target < todayDate) {
    target.setFullYear(today.getFullYear() + 1);
  }

  return Math.round((target.getTime() - todayDate.getTime()) / 86400000);
}

export default function OccasionsScreen() {
  const [occasions, setOccasions] = useState<Occasion[]>(INITIAL_OCCASIONS);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingOccasion, setEditingOccasion] = useState<Occasion | null>(null);

  const [name, setName] = useState("");
  const [person, setPerson] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState("Birthday");

  const sortedOccasions = useMemo(() => {
    return occasions
      .map((item) => ({
        ...item,
        daysLeft: getDaysRemaining(item.date),
      }))
      .sort((a, b) => {
        return (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity);
      });
  }, [occasions]);

  const openAddModal = () => {
    setEditingOccasion(null);
    setName("");
    setPerson("");
    setDate("");
    setType("Birthday");
    setModalVisible(true);
  };

  const openEditModal = (item: Occasion) => {
    setEditingOccasion(item);
    setName(item.name);
    setPerson(item.person);
    setDate(item.date);
    setType(item.type);
    setModalVisible(true);
  };

  const saveOccasion = () => {
    if (!name.trim() || !person.trim() || !date.trim()) {
      Alert.alert("Missing Details", "Please fill in all fields.");
      return;
    }

    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);
    const days = getDaysRemaining(date);

    if (!validDate || days === null) {
      Alert.alert("Invalid Date", "Enter a valid date in YYYY-MM-DD format.");
      return;
    }

    if (editingOccasion) {
      setOccasions((previous) =>
        previous.map((item) =>
          item.id === editingOccasion.id
            ? {
                ...item,
                name: name.trim(),
                person: person.trim(),
                date,
                type,
              }
            : item,
        ),
      );
    } else {
      const newOccasion: Occasion = {
        id: Date.now().toString(),
        name: name.trim(),
        person: person.trim(),
        date,
        type,
      };

      setOccasions((previous) => [...previous, newOccasion]);
    }

    setModalVisible(false);
  };

  const deleteOccasion = (item: Occasion) => {
    Alert.alert("Delete Occasion", `Delete ${item.name}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          setOccasions((previous) =>
            previous.filter((occasion) => occasion.id !== item.id),
          );
        },
      },
    ]);
  };

  const renderOccasion = ({
    item,
  }: {
    item: Occasion & {
      daysLeft: number | null;
    };
  }) => (
    <View style={styles.occasionCard}>
      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>{TYPE_EMOJIS[item.type] || "🎁"}</Text>
      </View>

      <View style={styles.occasionDetails}>
        <Text style={styles.occasionName}>{item.name}</Text>
        <Text style={styles.personName}>For: {item.person}</Text>
        <Text style={styles.dateText}>{item.date}</Text>
        <Text style={styles.daysText}>
          {item.daysLeft === null
            ? "Invalid date"
            : item.daysLeft === 0
              ? "Today! 🎉"
              : `${item.daysLeft} days remaining`}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => openEditModal(item)}
        >
          <Text>✏️</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteOccasion(item)}
        >
          <Text>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Occasions 🎉</Text>
          <Text style={styles.subtitle}>Never miss a special moment</Text>
        </View>

        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.banner}>
        <Text style={styles.bannerEmoji}>💝</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTitle}>Make every moment memorable</Text>
          <Text style={styles.bannerSubtitle}>
            Plan ahead and surprise your loved ones.
          </Text>
        </View>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>{occasions.length}</Text>
          <Text style={styles.summaryLabel}>Total Occasions</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>
            {
              occasions.filter((item) => getDaysRemaining(item.date) === 0)
                .length
            }
          </Text>
          <Text style={styles.summaryLabel}>Today</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Your Special Dates ❤️</Text>

      <FlatList
        data={sortedOccasions}
        keyExtractor={(item) => item.id}
        renderItem={renderOccasion}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📅</Text>
            <Text style={styles.emptyTitle}>No occasions yet</Text>
            <Text style={styles.emptySubtitle}>
              Add your first special occasion.
            </Text>
          </View>
        }
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingOccasion ? "Edit Occasion ✏️" : "New Occasion 🎉"}
              </Text>

              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.inputLabel}>Occasion Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Example: Birthday"
                placeholderTextColor={COLORS.muted}
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.inputLabel}>Person Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Who is this occasion for?"
                placeholderTextColor={COLORS.muted}
                value={person}
                onChangeText={setPerson}
              />

              <Text style={styles.inputLabel}>Occasion Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.muted}
                value={date}
                onChangeText={setDate}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />

              <Text style={styles.inputHint}>Example: 2026-12-25</Text>

              <Text style={styles.inputLabel}>Occasion Type</Text>

              <View style={styles.typeContainer}>
                {TYPES.map((item) => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.typeButton,
                      type === item && styles.activeType,
                    ]}
                    onPress={() => setType(item)}
                  >
                    <Text
                      style={[
                        styles.typeText,
                        type === item && styles.activeTypeText,
                      ]}
                    >
                      {TYPE_EMOJIS[item]} {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={saveOccasion}
              >
                <Text style={styles.saveButtonText}>
                  {editingOccasion ? "Update Occasion" : "Save Occasion"}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 13,
  },
  addButtonText: {
    color: COLORS.white,
    fontWeight: "800",
  },
  banner: {
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 18,
    backgroundColor: "#F3E6FA",
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  bannerEmoji: {
    fontSize: 36,
  },
  bannerTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },
  bannerSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  summaryRow: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginTop: 18,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 17,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryNumber: {
    fontSize: 25,
    fontWeight: "900",
    color: COLORS.primary,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginHorizontal: 22,
    marginTop: 25,
    marginBottom: 15,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },
  occasionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emojiContainer: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: "#F9EAF8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  emoji: {
    fontSize: 27,
  },
  occasionDetails: {
    flex: 1,
  },
  occasionName: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },
  personName: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },
  dateText: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },
  daysText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
    marginTop: 5,
  },
  actions: {
    gap: 8,
  },
  editButton: {
    backgroundColor: "#F3E6FA",
    padding: 9,
    borderRadius: 9,
  },
  deleteButton: {
    backgroundColor: "#FDECEF",
    padding: 9,
    borderRadius: 9,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 45,
  },
  emptyEmoji: {
    fontSize: 45,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 6,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 22,
    paddingBottom: 30,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: COLORS.text,
  },
  closeButton: {
    fontSize: 23,
    color: COLORS.muted,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
    marginTop: 14,
    marginBottom: 8,
  },
  input: {
    height: 49,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: COLORS.background,
    color: COLORS.text,
    fontSize: 14,
  },
  inputHint: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  typeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },
  typeButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  activeType: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typeText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  activeTypeText: {
    color: COLORS.white,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 25,
    marginBottom: 10,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "900",
  },
});
