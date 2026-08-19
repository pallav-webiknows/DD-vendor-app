import { profileFlow } from "@/api/profile";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle, Typography } from "@/theme";
import {
  FontAwesome6,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { router } from "expo-router";
import CommonHeader from "@/components/common/stackHeader";
import { clearBranch, getBranch } from "@/utils/storage";
import { useTranslation } from "react-i18next";
import { vendorCards } from "@/constants/vendorHomeCards";
import { useOnboardingStore } from "@/store/onboarding.store";
import { connectVendorSocket, joinBranch } from "@/service/socket";
import PremiumVendorDashboard from "@/components/common/HomeAnalytic";
import { useProfileManagementStore } from "@/store/profile.store";

const CARD_RADIUS = 20;
const H_PADDING = 20 * 2;
const GAP = 14;

type BranchData = {
  address?: string;
  id?: number;
  isOnline?: number | boolean;
  name?: string;
  vendorId?: number;
};

type VendorType = "restaurant" | "catering" | "tiffin" | "homeChef";

const modeToVendorType: Record<number, VendorType> = {
  1: "restaurant",
  2: "catering",
  3: "tiffin",
  4: "homeChef",
};

export default function MenuInsightsScreen() {
  const { width } = useWindowDimensions();
  const { activeModeId, getSelectedWorkingMode } = useOnboardingStore();
  const { t } = useTranslation();

  const [branch, setBranch] = useState<BranchData | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const { businessData, loading, getBusinessInfo } = useProfileManagementStore(
    useShallow((state) => ({
      businessData: state.businessData,
      loading: state.loading,
      getBusinessInfo: state.getBusinessInfo,
    })),
  );

  const menuItems = useMemo(
    () => [
      {
        label: t("track_inventory"),
        icon: "cube-outline",
        onPress: () => router.push("/(stack)/inventory"),
      },
      {
        label: t("pricing_discount"),
        icon: "pricetag-outline",
        onPress: () => router.push("/(stack)/price"),
      },
    ],
    [t],
  );

  const vendorTypeId = activeModeId;
  const vendorType = modeToVendorType[vendorTypeId as number] ?? "restaurant";
  const businessName =
    businessData?.data?.businessInfo?.restaurant_name || "My Business";

  const loadBranchData = useCallback(async () => {
    const saved = await getBranch();
    setBranch(saved || null);

    if (saved?.id) {
      joinBranch(saved.id);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    await Promise.all([getBusinessInfo(), loadBranchData()]);
  }, [getBusinessInfo, loadBranchData]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadInitialData();
    } finally {
      setRefreshing(false);
    }
  }, [loadInitialData]);

  useEffect(() => {
    getSelectedWorkingMode();
  }, [getSelectedWorkingMode]);

  useEffect(() => {
    connectVendorSocket();
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const ICON_LIBS = {
    Ionicons,
    MaterialIcons,
    MaterialCommunityIcons,
    FontAwesome6,
  };

  const cardWidth = (width - H_PADDING - GAP - 6) / 2;

  const filteredCards = useMemo(
    () => vendorCards.filter((item) => item.vendorType === vendorTypeId),
    [vendorTypeId],
  );

  return (
    <GradientScreen>
      <View style={styles.screen}>
        <CommonHeader
          onBackPress={() => {
            clearBranch();

            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/home");
            }
          }}
          menuItems={menuItems as any}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing || loading}
              onRefresh={onRefresh}
            />
          }
        >
          <PremiumVendorDashboard
            vendorType={vendorType}
            restaurantName={businessName}
            branchId={branch?.id}
            branchName={branch?.name}
            isOpen={Boolean(branch?.isOnline)}
            address={branch?.address}
            onPress={() => router.push("/(tabs)/home")}
            onPressLiveOrders={() => router.push("/(tabs)/orders")}
            onPressSales={() => router.push("/(profile)/payment-screen")}
            onPressReviews={() => router.push("/(tabs)/reviews")}
            onPressMenuItems={() => router.push("/(stack)/edit-item")}
            onRefresh={onRefresh}
          />

          <View style={styles.content}>
            <View style={styles.actionGrid}>
              {filteredCards.map((item, index) => {
                const IconComponent = ICON_LIBS[item.icon.lib];

                return (
                  <ActionCard
                    key={index}
                    style={{ width: cardWidth }}
                    icon={
                      <IconComponent
                        name={item.icon.name as any}
                        size={24}
                        color={Colors.primary}
                      />
                    }
                    label={t(item.label)}
                    onPressButton={() => router.push(item.route)}
                  />
                );
              })}
            </View>
          </View>
        </ScrollView>
      </View>
    </GradientScreen>
  );
}

function ActionCard({
  icon,
  label,
  onPressButton = () => {},
  style,
}: {
  icon: React.ReactNode;
  label: string;
  onPressButton?: () => void;
  style?: any;
}) {
  return (
    <Pressable
      onPress={onPressButton}
      style={({ pressed }) => [
        styles.actionCard,
        style,
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.iconWrap}>{icon}</View>
      <Text style={styles.actionTitle}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },

  scrollContent: {
    paddingBottom: 24,
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },

  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  actionCard: {
    backgroundColor: Colors.textLight,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: GAP,
    borderWidth: 1,
    borderColor: Colors.gray300 + "40",
    shadowColor: "#202020",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.lightBackground,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  actionTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.tiny,
    color: Colors.textDark,
    textAlign: "center",
  },
});
