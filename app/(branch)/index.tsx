import { StyleSheet, Text, View, Pressable, ScrollView } from "react-native";
import React, { useEffect, useRef, useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { Colors, fontStyle, Radius, Spacing, Typography } from "@/theme";
import { PrimaryButton } from "@/components/common/primaryButton";
import { router } from "expo-router";
import { vendorApi } from "@/api";
import AppLoader from "@/components/common/AppLoader";
import { saveBranch } from "@/utils/storage";
import { useTranslation } from "react-i18next";
import fcmTokenStorage from "@/utils/fcmTokenStorage";
import { notificationApi } from "@/api/notificationApi";
import { getInstallationId } from "@/utils/deviceId";
import { fs } from "@/utils/scale";

/* ================= DUMMY FALLBACK ================= */

const dummyBranches = [
  { id: 1, name: "Main Branch", address: "123 Main St, City" },
];

/* ================= SCREEN ================= */

const Index = () => {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const { t } = useTranslation();
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await vendorApi.get_vendor_branches();

        const apiBranches = res?.data?.data ?? [];

        const formatted = apiBranches.map((b: any) => ({
          id: b.id,
          name: b.branch_name,
          address: b.address,
          isOnline: b.is_online,
          vendorId: b.vendor_id,
        }));

        setBranches(formatted.length ? formatted : dummyBranches);
      } catch (e) {
        setBranches(dummyBranches);
      } finally {
        setLoading(false);
      }
    };

    fetchBranches();
  }, []);

  useEffect(() => {
    const loadToken = async () => {
      const savedToken = await fcmTokenStorage.getToken();
      setToken(savedToken);
    };
    loadToken();
  }, []);

  const handleTokenUpdate = async () => {
    const installationId = await getInstallationId();
    if (!token || !selectedId) return;
    console.log("Updating FCM token for branch:", {
      fcm_token: token,
      device_id: installationId,
      branch_id: selectedId,
    });
    await notificationApi.updateFcmTokenBranch({
      fcm_token: token,
      device_id: installationId,
      branch_id: selectedId,
    });
  };

  if (loading) {
    return <AppLoader label={t("branch_loading")} />;
  }
  return (
    <GradientScreen>
      <View style={{ flex: 1 }}>
        <BottomDrawer heightPercent={0.86} headerTitle={t("select_branch")}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {branches?.map((item) => (
              <BranchCard
                key={item.id}
                item={item}
                selected={item.id === selectedId}
                onPress={() => setSelectedId(item.id)}
              />
            ))}
          </ScrollView>
          <View style={styles.fixedButton}>
            <PrimaryButton
              fullWidth
              title={t("proceed")}
              disabled={!selectedId}
              onPress={async () => {
                const selectedBranch = branches.find(
                  (b) => b.id === selectedId,
                );
                if (!selectedBranch) return;
                await saveBranch(selectedBranch);
                await handleTokenUpdate();
                router.push("/home");
              }}
            />
          </View>
        </BottomDrawer>
      </View>
    </GradientScreen>
  );
};

export default Index;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  fixedButton: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    zIndex: 1,
    backgroundColor: Colors.textLight,
  },

  scrollContent: {
    paddingBottom: 80,
  },
  /* Card styles */
  card: {
    backgroundColor: Colors.textLight,
    borderWidth: 1,
    borderColor: Colors.gray300,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  cardActive: {
    backgroundColor: Colors.green50,
    borderColor: Colors.green500,
  },

  name: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    includeFontPadding: false,
  },

  address: {
    fontSize: Typography.tiny,
    color: Colors.gray500,
    fontFamily: fontStyle.regular,
    includeFontPadding: false,
  },

  textActive: {
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },
  filterUI: {
    borderWidth: 1,
    borderColor: Colors.darkGreen,
    alignSelf: "flex-start",
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.sm,
    backgroundColor: Colors.green100,
    flexDirection: "row",
    fontSize: fs(24),
    alignItems: "center",
    gap: 8,
  },
  filterText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
  },
});

/* ================= CARD ================= */

const BranchCard = ({
  item,
  selected,
  onPress,
}: {
  item: { id: number; name: string; address: string };
  selected: boolean;
  onPress: () => void;
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, selected && styles.cardActive]}
    >
      <Text style={[styles.name, selected && styles.textActive]}>
        {item.name}
      </Text>
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[styles.address, selected && styles.textActive]}
      >
        {item.address}
      </Text>
    </Pressable>
  );
};
