import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useState } from "react";
import { Picker } from "@react-native-picker/picker";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import Toast from "react-native-toast-message";

/* ---------------- CONSTANTS ---------------- */

const TAG_OPTIONS = [
  { label: "Daily Special", value: "daily_special" },
  { label: "Chef Special", value: "chef_special" },
  { label: "Best Seller", value: "best_seller" },
  { label: "Trending", value: "trending" },
];

/* ---------------- HELPERS ---------------- */

const formatDate = (date: string) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString();
};

/* ---------------- CARD COMPONENT ---------------- */

const HighlightCard = ({ item, onClear }: any) => {
  const [tag, setTag] = useState(item.tag);

  return (
    <View style={styles.card}>
      {/* Item Name */}
      <Text style={styles.title}>{item.menu_item_name}</Text>

      {/* Tag Dropdown */}
      <View style={styles.row}>
        <Text style={styles.label}>Tag</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={tag}
            onValueChange={(value) => {
              setTag(value);
              // 🔜 later: call update highlight API
            }}
          >
            {TAG_OPTIONS.map((t) => (
              <Picker.Item key={t.value} label={t.label} value={t.value} />
            ))}
          </Picker>
        </View>
      </View>

      {/* Date Range */}
      <Text style={styles.date}>
        {formatDate(item.start_date)} → {formatDate(item.end_date)}
      </Text>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.timingBtn}
          onPress={() => {
            // 🔜 navigate to timing form screen later
            console.log("Add timing for:", item.menu_item_id);
          }}
        >
          <Text style={styles.btnText}>Add timing</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearBtn}
          onPress={() => onClear(item.id)}
        >
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

/* ---------------- MAIN SCREEN ---------------- */

const HighLightItems = () => {
  const { fetchHighlightItems, clearHighlightItem, highlightItems, loading } =
    useMenuFlowStore();

  useEffect(() => {
    fetchHighlightItems();
  }, []);

  const handleClear = async (id: number) => {
    try {
      await clearHighlightItem(id);
    } catch (err) {
      Toast.show({
        type: "error",
        text1: `${err?.message}`,
      });
    }
  };

  return (
    <GradientScreen>
      <CommonHeader title="Highlight items" />

      <View style={styles.container}>
        <FlatList
          data={highlightItems}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <HighlightCard item={item} onClear={handleClear} />
          )}
          ListEmptyComponent={
            !loading ? (
              <Text style={styles.emptyText}>No highlight items found</Text>
            ) : null
          }
        />
      </View>
    </GradientScreen>
  );
};

export default HighLightItems;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
  },
  list: {
    paddingBottom: 40,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#666",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  row: {
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    overflow: "hidden",
  },
  date: {
    fontSize: 12,
    color: "#555",
    marginTop: 6,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  timingBtn: {
    backgroundColor: "#4f46e5",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  btnText: {
    color: "#fff",
    fontSize: 13,
  },
  clearBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ef4444",
  },
  clearText: {
    color: "#ef4444",
    fontSize: 13,
  },
});
