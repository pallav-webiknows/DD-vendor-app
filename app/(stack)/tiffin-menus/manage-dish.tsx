import React, { useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Text,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import SearchBar from "@/components/common/SearchBar";
import { UnderLinedTabBar } from "@/components/ui/UnderLinedTabBar";

import { Colors, fontStyle, Typography } from "@/theme";
import { useFocusEffect } from "expo-router";
import FoodCard from "@/components/common/FoodCard";
import ConfirmModal from "@/components/ui/ConfirmModel";
import Toast from "react-native-toast-message";
import { useTiffinStore } from "@/store/tiffinStore";
import { useAuthStore } from "@/store/auth.store";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

/* ================= BASE URL ================= */
const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

/* ================= SCREEN ================= */

const ManageDishScreen = () => {
  const { fetchTiffins, tiffins, loading, deleteTiffin } = useTiffinStore();
  const { user } = useAuthStore();
  const [searchText, setSearchText] = useState("");
  const [mealType, setMealType] = useState("all");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const mealTabs = [
    { key: "all", title: "All" },
    { key: "lunch", title: "Lunch" },
    { key: "dinner", title: "Dinner" },
  ];

  useFocusEffect(
    React.useCallback(() => {
      if (user?.id) {
        fetchTiffins(user.id);
      }
    }, [user?.id]),
  );

  const filteredData = useMemo(() => {
    let data = tiffins;
    if (mealType !== "all") {
      data = data.filter((item: any) => item.type?.toLowerCase() === mealType);
    }
    if (searchText.trim()) {
      data = data.filter((item: any) =>
        item?.tiffin_name?.toLowerCase().includes(searchText.toLowerCase()),
      );
    }
    return data;
  }, [tiffins, searchText, mealType]);

  const getImageUrl = (path: string) => {
    if (!path) return undefined;
    return BASE_URL + path.replace(/\\/g, "/");
  };

  /* ================= DELETE ================= */

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteTiffin(deleteId);
      Toast.show({
        type: "success",
        text1: "Tiffin Plan Deleted",
      });
      fetchTiffins(user?.id);
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Delete failed",
        text2: err?.message,
      });
    } finally {
      setDeleteId(null);
    }
  };

  /* ================= UI ================= */

  return (
    <GradientScreen>
      <CommonHeader title="Manege Tiffin Plan" />
      <View style={styles.container}>
        <SearchBar
          showMicIcon={false}
          placeholder="Search by name"
          value={searchText}
          onChangeText={setSearchText}
        />
        <UnderLinedTabBar
          tabs={mealTabs}
          activeKey={mealType}
          onTabChange={setMealType}
        />

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredData}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => {
              const isVeg = Number(item.is_veg) === 1;

              return (
                <FoodCard
                  image={
                    item.image_url
                      ? { uri: getImageUrl(item.image_url) }
                      : undefined
                  }
                  title={item?.tiffin_name}
                  titleIcon={
                    <MaterialCommunityIcons
                      name="square-circle"
                      size={16}
                      color={isVeg ? "#16A34A" : "#DC2626"}
                    />
                  }
                  description={item.type}
                  price={Number(item.price)}
                  rating={Number(item.rating || 0)}
                  primaryActionText="Edit"
                  secondaryActionText="Delete"
                  onPrimaryPress={() =>
                    router.push({
                      pathname: "/(stack)/tiffin-menus/edit-dish",
                      params: {
                        item: JSON.stringify(item),
                      },
                    })
                  }
                  onSecondaryPress={() => setDeleteId(item.id)}
                />
              );
            }}
          />
        )}

        {/* 🔥 DELETE MODAL */}
        <ConfirmModal
          visible={deleteId !== null}
          title="Delete Plan?"
          description="This action cannot be undone"
          confirmText="Delete"
          cancelText="Cancel"
          confirmColor="#dc2626"
          onCancel={() => setDeleteId(null)}
          onConfirm={handleDelete}
        />
      </View>
    </GradientScreen>
  );
};

export default ManageDishScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },

  list: {
    paddingVertical: 10,
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },

  loadingText: {
    fontFamily: fontStyle.medium,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  foodIndicator: {
    width: 16,
    height: 16,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  vegIndicator: { borderColor: "#15803d" },
  nonVegIndicator: { borderColor: "#dc2626" },
  foodDot: { width: 7, height: 7, borderRadius: 4 },
  vegDot: { backgroundColor: "#15803d" },
  nonVegDot: { backgroundColor: "#dc2626" },
  foodTitle: {
    flex: 1,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },
});
