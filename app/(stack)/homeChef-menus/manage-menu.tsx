import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { homeChefApi } from "@/api/homeChef.api";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import SearchBar from "@/components/common/SearchBar";
import ConfirmModal from "@/components/ui/ConfirmModel";

const ManageMenuScreen = () => {
  const [menuList, setMenuList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [search, setSearch] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    handleSearch(search);
  }, [search, menuList]);

  const fetchData = async () => {
    try {
      const res = await homeChefApi.getMenuList();
      if (res?.data?.data) {
        setMenuList(res.data.data);
        setFilteredList(res.data.data);
      }
    } catch (e) {
      console.log(e);
    }
  };

  const handleSearch = (text) => {
    setSearch(text);

    if (!text) {
      setFilteredList(menuList);
      return;
    }

    const filtered = menuList.filter((item) =>
      item.title.toLowerCase().includes(text.toLowerCase()),
    );

    setFilteredList(filtered);
  };

  // 🗑️ Open modal
  const handleDeletePress = (item) => {
    setSelectedItem(item);
    setShowDeleteModal(true);
  };

  // ✅ Confirm delete
  const confirmDelete = async () => {
    try {
      if (!selectedItem) return;

      setLoading(true);

      await homeChefApi.deleteItem(selectedItem.id);

      // Optimistic update
      setMenuList((prev) => prev.filter((item) => item.id !== selectedItem.id));
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setSelectedItem(null);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {/* Top Row */}
      <View style={styles.topRow}>
        <Text style={styles.title}>{item.title}</Text>

        <View
          style={[
            styles.badge,
            { backgroundColor: item.is_available ? "#E8F5E9" : "#FFEBEE" },
          ]}
        >
          <Text
            style={{
              color: item.is_available ? "#2E7D32" : "#C62828",
              fontSize: 11,
              fontWeight: "600",
            }}
          >
            {item.is_available ? "Available" : "Unavailable"}
          </Text>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.description} numberOfLines={2}>
        {item.description}
      </Text>

      {/* Labels */}
      <View style={styles.labelRow}>
        <View style={styles.labelBox}>
          <Text style={styles.labelTitle}>Type</Text>
          <Text style={styles.labelValue}>{item.menu_type}</Text>
        </View>

        <View style={styles.labelBox}>
          <Text style={styles.labelTitle}>Section</Text>
          <Text style={styles.labelValue}>{item.menu_section}</Text>
        </View>
      </View>

      {/* Bottom Row */}
      <View style={styles.bottomRow}>
        <Text style={styles.price}>₹{item.price}</Text>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.iconBtn}>
            <Feather name="edit-2" size={18} color="#4CAF50" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => handleDeletePress(item)}
            disabled={loading}
          >
            <MaterialIcons name="delete-outline" size={20} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <GradientScreen>
      <CommonHeader title="Manage Menu" />

      {/* 🔍 Search */}
      <View style={{ paddingHorizontal: 15, marginTop: 10 }}>
        <SearchBar
          showMicIcon={false}
          value={search}
          onChangeText={handleSearch}
          placeholder="Search dishes..."
        />
      </View>

      {/* 📋 List */}
      <FlatList
        data={filteredList}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 15 }}
        showsVerticalScrollIndicator={false}
      />

      {/* 🧾 Confirm Modal */}
      <ConfirmModal
        visible={showDeleteModal}
        title="Delete Item?"
        description={`Are you sure you want to delete "${selectedItem?.title}"?`}
        confirmText={loading ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        confirmColor="#F44336"
        onCancel={() => {
          if (!loading) {
            setShowDeleteModal(false);
            setSelectedItem(null);
          }
        }}
        onConfirm={confirmDelete}
      />
    </GradientScreen>
  );
};

export default ManageMenuScreen;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 17,
    fontWeight: "700",
    flex: 1,
    color: "#111",
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  description: {
    marginTop: 8,
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },

  labelRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },

  labelBox: {
    backgroundColor: "#F5F5F5",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },

  labelTitle: {
    fontSize: 10,
    color: "#999",
  },

  labelValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    textTransform: "capitalize",
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },

  price: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },

  actions: {
    flexDirection: "row",
    gap: 10,
  },

  iconBtn: {
    backgroundColor: "#FAFAFA",
    padding: 8,
    borderRadius: 10,
  },
});
