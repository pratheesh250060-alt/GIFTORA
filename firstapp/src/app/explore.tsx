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

type Gift = {
  id: string;
  name: string;
  category: string;
  price: number;
  emoji: string;
};

const INITIAL_GIFTS: Gift[] = [
  {
    id: "1",
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1999,
    emoji: "🎧",
  },
  {
    id: "2",
    name: "Flower Bouquet",
    category: "Flowers",
    price: 799,
    emoji: "💐",
  },
  {
    id: "3",
    name: "Smart Watch",
    category: "Electronics",
    price: 2499,
    emoji: "⌚",
  },
  {
    id: "4",
    name: "Chocolate Box",
    category: "Food",
    price: 499,
    emoji: "🍫",
  },
  {
    id: "5",
    name: "Teddy Bear",
    category: "Toys",
    price: 899,
    emoji: "🧸",
  },
];

const CATEGORIES = [
  "Electronics",
  "Flowers",
  "Food",
  "Toys",
  "Fashion",
  "Accessories",
  "Other",
];

const CATEGORY_EMOJIS: Record<string, string> = {
  Electronics: "🎧",
  Flowers: "💐",
  Food: "🍫",
  Toys: "🧸",
  Fashion: "👗",
  Accessories: "💍",
  Other: "🎁",
};

export default function ExploreScreen() {
  const [gifts, setGifts] = useState<Gift[]>(INITIAL_GIFTS);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingGift, setEditingGift] = useState<Gift | null>(null);

  const [giftName, setGiftName] = useState("");
  const [giftPrice, setGiftPrice] = useState("");
  const [giftCategory, setGiftCategory] = useState("Electronics");

  const filteredGifts = useMemo(() => {
    return gifts.filter((gift) => {
      const matchesSearch = gift.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" || gift.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [gifts, search, selectedCategory]);

  const openAddModal = () => {
    setEditingGift(null);
    setGiftName("");
    setGiftPrice("");
    setGiftCategory("Electronics");
    setModalVisible(true);
  };

  const openEditModal = (gift: Gift) => {
    setEditingGift(gift);
    setGiftName(gift.name);
    setGiftPrice(String(gift.price));
    setGiftCategory(gift.category);
    setModalVisible(true);
  };

  const saveGift = () => {
    const name = giftName.trim();
    const price = Number(giftPrice);

    if (!name || !giftPrice.trim()) {
      Alert.alert("Missing details", "Please enter gift name and price.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      Alert.alert("Invalid price", "Enter a valid price greater than zero.");
      return;
    }

    if (editingGift) {
      setGifts((previous) =>
        previous.map((gift) =>
          gift.id === editingGift.id
            ? {
                ...gift,
                name,
                price,
                category: giftCategory,
                emoji: CATEGORY_EMOJIS[giftCategory],
              }
            : gift,
        ),
      );
    } else {
      const newGift: Gift = {
        id: Date.now().toString(),
        name,
        price,
        category: giftCategory,
        emoji: CATEGORY_EMOJIS[giftCategory],
      };

      setGifts((previous) => [newGift, ...previous]);
    }

    setModalVisible(false);
  };

  const deleteGift = (gift: Gift) => {
    Alert.alert(
      "Delete Gift",
      `Are you sure you want to delete ${gift.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            setGifts((previous) =>
              previous.filter((item) => item.id !== gift.id),
            ),
        },
      ],
    );
  };

  const renderGift = ({ item }: { item: Gift }) => (
    <View style={styles.giftCard}>
      <View style={styles.giftEmojiContainer}>
        <Text style={styles.giftEmoji}>{item.emoji}</Text>
      </View>

      <View style={styles.giftDetails}>
        <Text style={styles.giftName}>{item.name}</Text>
        <Text style={styles.giftCategory}>{item.category}</Text>
        <Text style={styles.giftPrice}>
          ₹{item.price.toLocaleString("en-IN")}
        </Text>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => openEditModal(item)}
        >
          <Text style={styles.actionText}>✏️</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteGift(item)}
        >
          <Text style={styles.actionText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Gift Ideas 🎁</Text>
          <Text style={styles.subtitle}>
            Find and manage your perfect gifts
          </Text>
        </View>

        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search your gifts..."
          placeholderTextColor={COLORS.muted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.summaryCard}>
        <View>
          <Text style={styles.summaryLabel}>Total Gift Ideas</Text>
          <Text style={styles.summaryNumber}>{gifts.length}</Text>
        </View>
        <Text style={styles.summaryEmoji}>🎀</Text>
      </View>

      <Text style={styles.sectionTitle}>Categories</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        {["All", ...CATEGORIES].map((category) => {
          const active = selectedCategory === category;

          return (
            <TouchableOpacity
              key={category}
              style={[styles.categoryButton, active && styles.activeCategory]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  active && styles.activeCategoryText,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Your Gift Collection</Text>
        <Text style={styles.countText}>{filteredGifts.length} items</Text>
      </View>

      <FlatList
        data={filteredGifts}
        keyExtractor={(item) => item.id}
        renderItem={renderGift}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.giftList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🎁</Text>
            <Text style={styles.emptyTitle}>No gifts found</Text>
            <Text style={styles.emptySubtitle}>
              Try another search or add a new gift.
            </Text>
          </View>
        }
      />

      {/* Add / Edit Gift Modal */}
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
                {editingGift ? "Edit Gift ✏️" : "Add New Gift 🎁"}
              </Text>

              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Gift Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter gift name"
              placeholderTextColor={COLORS.muted}
              value={giftName}
              onChangeText={setGiftName}
            />

            <Text style={styles.inputLabel}>Price (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter gift price"
              placeholderTextColor={COLORS.muted}
              keyboardType="decimal-pad"
              value={giftPrice}
              onChangeText={setGiftPrice}
            />

            <Text style={styles.inputLabel}>Category</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.modalCategories}
            >
              {CATEGORIES.map((category) => {
                const active = giftCategory === category;

                return (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.modalCategory,
                      active && styles.activeCategory,
                    ]}
                    onPress={() => setGiftCategory(category)}
                  >
                    <Text
                      style={[
                        styles.modalCategoryText,
                        active && styles.activeCategoryText,
                      ]}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity style={styles.saveButton} onPress={saveGift}>
              <Text style={styles.saveButtonText}>
                {editingGift ? "Update Gift" : "Save Gift"}
              </Text>
            </TouchableOpacity>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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

  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 13,
  },

  addButtonText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 14,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    paddingHorizontal: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 50,
  },

  searchIcon: {
    fontSize: 17,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
  },

  summaryCard: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  summaryLabel: {
    color: "#F4E7FA",
    fontSize: 14,
  },

  summaryNumber: {
    color: COLORS.white,
    fontSize: 32,
    fontWeight: "900",
    marginTop: 5,
  },

  summaryEmoji: {
    fontSize: 42,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginHorizontal: 22,
    marginTop: 23,
    marginBottom: 13,
  },

  categoryList: {
    paddingHorizontal: 20,
    gap: 9,
  },

  categoryButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  activeCategory: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  categoryText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
  },

  activeCategoryText: {
    color: COLORS.white,
  },

  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginRight: 22,
  },

  countText: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 10,
  },

  giftList: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },

  giftCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  giftEmojiContainer: {
    width: 55,
    height: 55,
    backgroundColor: "#F9EAF8",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  giftEmoji: {
    fontSize: 27,
  },

  giftDetails: {
    flex: 1,
  },

  giftName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },

  giftCategory: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },

  giftPrice: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "900",
    marginTop: 5,
  },

  actionButtons: {
    gap: 8,
  },

  editButton: {
    backgroundColor: "#F3E6FA",
    padding: 9,
    borderRadius: 10,
  },

  deleteButton: {
    backgroundColor: "#FDECEF",
    padding: 9,
    borderRadius: 10,
  },

  actionText: {
    fontSize: 15,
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
    color: COLORS.muted,
    fontSize: 12,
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
    paddingBottom: 35,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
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
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 13,
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 49,
    fontSize: 14,
    color: COLORS.text,
  },

  modalCategories: {
    maxHeight: 45,
  },

  modalCategory: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },

  modalCategoryText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "700",
  },

  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 25,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "900",
  },
});
