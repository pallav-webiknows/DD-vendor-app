import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
} from "react-native";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { homeChefApi } from "@/api/homeChef.api";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import SearchBar from "@/components/common/SearchBar";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { Colors, fontStyle, Typography } from "@/theme";
import { router } from "expo-router";
import { fs, lh } from "@/utils/scale";

const ManageMenuScreen = () => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [menuList, setMenuList] = useState<any[]>([]);
  const [filteredList, setFilteredList] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [screenLoading, setScreenLoading] = useState(true);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    handleSearch(search);
  }, [search, menuList]);

  const fetchData = async () => {
    try {
      setScreenLoading(true);
      setErrorText("");

      const res = await homeChefApi.getMenuList();
      const list = Array.isArray(res?.data?.data) ? res.data.data : [];

      setMenuList(list);
      setFilteredList(list);
    } catch (e) {
      console.log(e);
      setMenuList([]);
      setFilteredList([]);
      setErrorText("Unable to load menu items right now.");
    } finally {
      setScreenLoading(false);
    }
  };

  const handleSearch = useCallback(
    (text: string) => {
      setSearch(text);

      const normalized = text?.trim()?.toLowerCase();

      if (!normalized) {
        setFilteredList(menuList);
        return;
      }

      const filtered = menuList.filter((item: any) =>
        `${item?.title || ""}`.toLowerCase().includes(normalized),
      );

      setFilteredList(filtered);
    },
    [menuList],
  );

  const handleDeletePress = (item: any) => {
    setSelectedItem(item);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      if (!selectedItem?.id) return;

      setLoading(true);

      await homeChefApi.deleteItem(selectedItem.id);

      setMenuList((prev) =>
        prev.filter((item: any) => item.id !== selectedItem.id),
      );
      setFilteredList((prev) =>
        prev.filter((item: any) => item.id !== selectedItem.id),
      );
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setSelectedItem(null);
    }
  };

  const getAvailabilityStyles = (isAvailable: boolean) => {
    if (isAvailable) {
      return {
        bg: "#ECFDF3",
        border: "#CDEFD8",
        text: "#166534",
        label: "Available",
      };
    }

    return {
      bg: "#FEF2F2",
      border: "#FDD5D5",
      text: "#B91C1C",
      label: "Unavailable",
    };
  };

  const renderItem = ({ item }: any) => {
    const availability = getAvailabilityStyles(!!item?.is_available);

    return (
      <View style={[styles.card, isTablet && styles.cardTablet]}>
        <View style={styles.topRow}>
          <View style={styles.titleWrap}>
            <Text style={styles.title} numberOfLines={1}>
              {item?.title || "Untitled Item"}
            </Text>

            {!!item?.description && (
              <Text style={styles.description} numberOfLines={2}>
                {item.description}
              </Text>
            )}
          </View>

          <View
            style={[
              styles.badge,
              {
                backgroundColor: availability.bg,
                borderColor: availability.border,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                {
                  color: availability.text,
                },
              ]}
            >
              {availability.label}
            </Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Text style={styles.metaLabel}>Type</Text>
            <Text style={styles.metaValue} numberOfLines={1}>
              {item?.menu_type || "N/A"}
            </Text>
          </View>

          <View style={styles.metaChip}>
            <Text style={styles.metaLabel}>Section</Text>
            <Text style={styles.metaValue} numberOfLines={1}>
              {item?.menu_section || "N/A"}
            </Text>
          </View>
        </View>

        <View style={styles.bottomRow}>
          <View>
            <Text style={styles.priceLabel}>Price</Text>
            <Text style={styles.price}>₹{item?.price ?? 0}</Text>
          </View>

          <View style={styles.actions}>
            {/* <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
              <Feather name="edit-2" size={17} color={Colors.darkGreen} />
            </TouchableOpacity> */}

            <TouchableOpacity
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={() => handleDeletePress(item)}
              disabled={loading}
              activeOpacity={0.8}
            >
              <MaterialIcons name="delete-outline" size={20} color="#DC2626" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const listEmptyComponent = useMemo(() => {
    if (screenLoading) return null;

    return (
      <View style={styles.emptyWrap}>
        <View style={styles.emptyIconBox}>
          <MaterialIcons
            name="restaurant-menu"
            size={26}
            color={Colors.darkGreen}
          />
        </View>

        <Text style={styles.emptyTitle}>
          {search?.trim() ? "No matching dishes found" : "No menu items yet"}
        </Text>

        <Text style={styles.emptySubtitle}>
          {search?.trim()
            ? "Try searching with a different dish name."
            : "Your created home chef menu items will appear here."}
        </Text>
      </View>
    );
  }, [screenLoading, search]);

  return (
    <GradientScreen>
      <CommonHeader
        title="Manage Menu"
        onBackPress={() => router.replace("/home")}
      />

      <View
        style={[styles.searchSection, isTablet && styles.searchSectionTablet]}
      >
        <SearchBar
          showMicIcon={false}
          value={search}
          onChangeText={handleSearch}
          placeholder="Search dishes..."
        />
      </View>

      {screenLoading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={Colors.darkGreen} />
          <Text style={styles.loaderText}>Loading menu items...</Text>
        </View>
      ) : errorText ? (
        <View style={styles.stateWrap}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorSubtitle}>{errorText}</Text>

          <TouchableOpacity
            style={styles.retryBtn}
            activeOpacity={0.85}
            onPress={fetchData}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={(item, index) =>
            String(item?.id ?? `${item?.title || "item"}-${index}`)
          }
          renderItem={renderItem}
          contentContainerStyle={[
            styles.listContainer,
            filteredList.length === 0 && styles.listContainerEmpty,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={listEmptyComponent}
        />
      )}

      <ConfirmModal
        visible={showDeleteModal}
        title="Delete Item?"
        description={`Are you sure you want to delete "${selectedItem?.title || "this item"}"?`}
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
  searchSection: {
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
  },

  searchSectionTablet: {
    paddingHorizontal: 24,
  },

  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 28,
  },

  listContainerEmpty: {
    flexGrow: 1,
    justifyContent: "center",
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#EAF0EB",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOpacity: 0.06,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 6 },
      },
      android: {
        elevation: 3,
      },
    }),
  },

  cardTablet: {
    padding: 18,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },

  titleWrap: {
    flex: 1,
    paddingRight: 4,
  },

  title: {
    fontSize: fs(17),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  description: {
    marginTop: 7,
    fontSize: fs(13),
    color: "#6B7280",
    lineHeight: lh(19),
    fontFamily: fontStyle.medium,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
  },

  badgeText: {
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
  },

  metaRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },

  metaChip: {
    flex: 1,
    backgroundColor: "#F8FAF8",
    borderWidth: 1,
    borderColor: "#E6ECE8",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },

  metaLabel: {
    fontSize: fs(11),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    marginBottom: 4,
  },

  metaValue: {
    fontSize: fs(13),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    textTransform: "capitalize",
  },

  bottomRow: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#EEF2F7",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  priceLabel: {
    fontSize: fs(11),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    marginBottom: 4,
  },

  price: {
    fontSize: fs(20),
    color: "#111827",
    fontFamily: fontStyle.bold,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
  },

  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F8FAF8",
    borderWidth: 1,
    borderColor: "#E7ECE9",
    alignItems: "center",
    justifyContent: "center",
  },

  deleteBtn: {
    backgroundColor: "#FFF5F5",
    borderColor: "#FAD9D9",
  },

  loaderWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  loaderText: {
    marginTop: 12,
    fontSize: fs(14),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  stateWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },

  errorTitle: {
    fontSize: fs(18),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
  },

  errorSubtitle: {
    marginTop: 8,
    fontSize: fs(14),
    color: "#6B7280",
    lineHeight: lh(20),
    textAlign: "center",
    fontFamily: fontStyle.medium,
  },

  retryBtn: {
    marginTop: 16,
    backgroundColor: Colors.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },

  retryText: {
    color: "#FFFFFF",
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
  },

  emptyWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },

  emptyIconBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: "#ECFDF3",
    borderWidth: 1,
    borderColor: "#D7F2E0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: fs(18),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
  },

  emptySubtitle: {
    marginTop: 6,
    fontSize: fs(13),
    lineHeight: lh(20),
    color: "#6B7280",
    textAlign: "center",
    fontFamily: fontStyle.medium,
  },
});
