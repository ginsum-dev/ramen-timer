import { COLORS, COLORS_GRAY, SPACING } from "@/constants/theme";
import { RAMEN_LIST } from "@/data/ramenData";
import { formatTime } from "@/utils/timeFormatter";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const typeButtons = [
  { id: 1, type: "cup", label: "컵라면" },
  { id: 2, type: "pack", label: "봉지라면" },
];

export default function RamenListScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRamen = RAMEN_LIST.filter((ramen) =>
    ramen.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const TypeButtonComponent = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.typeButton}>
      <Text style={styles.typeButtonText}>{item.label}</Text>
    </TouchableOpacity>
  );

  const renderRamenCard = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: "/timer",
          params: { ramen: JSON.stringify(item) },
        })
      }
    >
      <View style={styles.timeContainer}>
        {/* <Text style={styles.emoji}>{item.emoji}</Text> */}
        <Text style={styles.typeBadge}>
          {item.type === "cup" ? "컵" : "봉지"}
        </Text>
        <Text style={styles.name}>{item.name}</Text>
      </View>

      <Text style={styles.time}>{formatTime(item.time)}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="라면 검색..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      <View style={styles.typeButtonContainer}>
        {typeButtons.map((item) => (
          <TypeButtonComponent key={item.id} item={item} />
        ))}
      </View>
      <FlatList
        data={filteredRamen}
        renderItem={renderRamenCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: SPACING["2xl"],
  },
  searchInput: {
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
    padding: SPACING.sm,
    backgroundColor: COLORS_GRAY[200],
    borderRadius: 8,
    fontSize: 16,
  },
  listContainer: {
    padding: SPACING.sm,
  },
  card: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 24,
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 2,
    borderBottomWidth: 1,
    borderColor: COLORS_GRAY[300],
  },
  emoji: {
    fontSize: 24,
    marginBottom: SPACING.sm,
  },
  name: {
    fontSize: 24,
    fontWeight: 400,
    textAlign: "center",
    marginBottom: 4,
    color: COLORS_GRAY[600],
  },
  brand: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: SPACING.sm,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    color: COLORS.text,
  },
  time: {
    fontSize: 48,
    color: COLORS_GRAY[800],
    fontWeight: 400,
  },
  typeBadge: {
    fontSize: 12,
    backgroundColor: COLORS_GRAY[200],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    color: COLORS.text,
  },
  typeButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 16,
    backgroundColor: COLORS_GRAY[100],
    borderWidth: 1,
    color: COLORS.text,
    borderColor: COLORS_GRAY[300],
  },
  typeButtonText: {
    fontSize: 16,
  },
  typeButtonContainer: {
    margin: SPACING.sm,
    flexDirection: "row",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
});
