import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import LogoutConfirmModal from "@/components/ui/LogoutConfirmModel";
import { useAuthStore } from "@/store/auth.store";
import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons, MaterialIcons, Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { useProfileManagementStore } from "@/store/profile.store";
import { clearBranch } from "@/utils/storage";
const ProfileScreen = () => {
  const [showLogout, setShowLogout] = useState(false);
  const logout = useAuthStore((state) => state.logout);
  const { getBusinessInfo, businessData } = useProfileManagementStore();

  useEffect(() => {
    getBusinessInfo();
  }, []);
  const formatAddress = (address: any) => {
    if (!address) return "";

    return [
      address.shop_num && `Shop ${address.shop_num}`,
      address.floor,
      address.building_complex_name,
      address.landmark,
      address.pincode,
    ]
      .filter(Boolean)
      .join(", ");
  };
  const handleLogout = async () => {
    setShowLogout(false);
    await clearBranch();
    useProfileManagementStore.getState().reset();
    await logout();
    router.replace("/(auth)");
  };

  return (
    <GradientScreen>
      <CommonHeader title="My Profile" />
      <View style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <Text style={styles.greeting}>
            Hello,{" "}
            {businessData?.data?.businessInfo?.owner_full_name || "DearDabba"}{" "}
            👋
          </Text>

          <TouchableOpacity activeOpacity={0.8}>
            <Feather name="edit-3" size={18} color="#16a34a" />
          </TouchableOpacity>
        </View>

        <View style={styles.locationRow}>
          <MaterialIcons name="pin-drop" size={24} color="#16a34a" />
          <Text style={styles.description} numberOfLines={3}>
            {formatAddress(businessData?.data.addressDetails) ||
              "Address not available"}
          </Text>
        </View>
      </View>

      {/* ---------------- Menu Grid ---------------- */}
      <View style={styles.grid}>
        <MenuItem
          icon={<Ionicons name="notifications-outline" size={24} />}
          label="Notification"
        />
        <MenuItem
          icon={<MaterialIcons name="payments" size={24} />}
          label="My Payment"
        />
        <MenuItem
          icon={<Ionicons name="swap-horizontal-outline" size={24} />}
          label="Transfer"
        />
        <MenuItem
          icon={<Ionicons name="settings-outline" size={24} />}
          label="Settings"
        />
        <MenuItem
          icon={<Ionicons name="school-outline" size={24} />}
          label="Learning"
        />
        <MenuItem
          icon={<Ionicons name="share-social-outline" size={24} />}
          label="Refer App"
        />
        <MenuItem
          icon={<Ionicons name="document-text-outline" size={24} />}
          label="Terms"
        />
        <MenuItem
          icon={<Ionicons name="help-circle-outline" size={24} />}
          label="Help"
        />
      </View>

      {/* ---------------- Logout ---------------- */}
      <TouchableOpacity
        onPress={() => setShowLogout(true)}
        style={styles.logout}
        activeOpacity={0.8}
      >
        <Ionicons name="log-out-outline" size={22} color="#ffffff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <ConfirmModal
        visible={showLogout}
        title="Are you sure you want to logout?"
        image={require("@/assets/png/logout.png")}
        confirmText="Logout"
        cancelText="Cancel"
        confirmColor="#ff4545"
        onConfirm={handleLogout}
        onCancel={() => setShowLogout(false)}
      />
    </GradientScreen>
  );
};

export default ProfileScreen;

/* ---------------------------------- */
/* Reusable Menu Item */
/* ---------------------------------- */

const MenuItem = ({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) => {
  return (
    <TouchableOpacity activeOpacity={0.85} style={styles.menuItem}>
      <View style={styles.iconWrapper}>{icon}</View>
      <Text style={styles.menuText} numberOfLines={2}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

/* ---------------------------------- */
/* Styles */
/* ---------------------------------- */

const styles = StyleSheet.create({
  profileCard: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  profileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  greeting: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
  },

  locationRow: {
    flexDirection: "row",
    marginTop: 10,
    alignItems: "flex-start",
    backgroundColor: Colors.lightBackground,
    padding: 10,
    borderRadius: 10,
    gap: 6,
  },

  description: {
    fontSize: Typography.small,
    color: Colors.gray600,
    flex: 1,
    fontFamily: fontStyle.regular,
    lineHeight: 18,
  },

  /* -------- Grid -------- */

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 10,
    marginTop: 8,
  },

  menuItem: {
    width: "30%", // 3 items per row
    aspectRatio: 1, // perfect square
    backgroundColor: Colors.lightBackground,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: "1.66%",
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },

  iconWrapper: {
    marginBottom: 6,
  },

  menuText: {
    fontSize: Typography.tiny,
    textAlign: "center",
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
    lineHeight: 16,
  },

  /* -------- Logout -------- */

  logout: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#ff4545",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignSelf: "center",
    marginLeft: 20,
    marginTop: 12,
  },

  logoutText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    color: "#f6f6f6",
  },
});
