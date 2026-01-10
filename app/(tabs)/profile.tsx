import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import LogoutConfirmModal from "@/components/ui/LogoutConfirmModel";
import { useAuthStore } from "@/store/auth.store";
import { Ionicons, MaterialIcons, Feather, Entypo } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
} from "react-native";

const { width } = Dimensions.get("window");
const CARD_SIZE = width / 5;

const ProfileScreen = () => {
  const [showLogout, setShowLogout] = useState(false);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    setShowLogout(false);
    await logout();
    router.replace("/");
  };
  return (
    <GradientScreen>
      <CommonHeader title="My Profile" />

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <Text style={styles.greeting}>Hello, DearDabba 👋</Text>

          <TouchableOpacity>
            <Feather name="edit-3" size={18} color="#46bc4aff" />
          </TouchableOpacity>
        </View>

        <View style={styles.locationRow}>
          <MaterialIcons name="pin-drop" size={28} color="#0e9a07ff" />
          <Text style={styles.description}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna...
          </Text>
        </View>
      </View>

      {/* Menu Grid */}
      <View style={styles.grid}>
        <MenuItem
          icon={<Ionicons name="notifications-outline" size={22} />}
          label="Notification"
        />
        <MenuItem
          icon={<MaterialIcons name="payments" size={22} />}
          label="My Payment"
        />
        <MenuItem
          icon={<Ionicons name="swap-horizontal-outline" size={22} />}
          label="Transfer Ownership"
        />
        <MenuItem
          icon={<Ionicons name="settings-outline" size={22} />}
          label="Settings"
        />

        <MenuItem
          icon={<Ionicons name="school-outline" size={22} />}
          label="Learning Center"
        />
        <MenuItem
          icon={<Ionicons name="share-social-outline" size={22} />}
          label="Refer App"
        />
        <MenuItem
          icon={<Ionicons name="document-text-outline" size={22} />}
          label="Terms & Conditions"
        />
        <MenuItem
          icon={<Ionicons name="help-circle-outline" size={22} />}
          label="Help & Support"
        />
      </View>

      {/* Logout */}
      <TouchableOpacity
        onPress={() => setShowLogout(true)}
        style={styles.logout}
      >
        <Ionicons name="log-out-outline" size={22} color="#374151" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
      <LogoutConfirmModal
        visible={showLogout}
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
    <TouchableOpacity style={styles.menuItem}>
      <View style={styles.iconWrapper}>{icon}</View>
      <Text style={styles.menuText}>{label}</Text>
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
    gap: 6,
  },
  description: {
    fontSize: 13,
    color: "#6B7280",
    flex: 1,
    lineHeight: 18,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: 10,
  },
  menuItem: {
    width: CARD_SIZE,
    backgroundColor: "#c2fdc4c3",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 14,
  },
  iconWrapper: {
    marginBottom: 6,
  },
  menuText: {
    fontSize: 12,
    textAlign: "center",
    color: "#111827",
  },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: 20,
    marginTop: 8,
  },
  logoutText: {
    fontSize: 14,
    color: "#374151",
  },
});
