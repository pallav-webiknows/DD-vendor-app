import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { Colors, fontStyle, Radius, Spacing, Typography } from "@/theme";
import { PrimaryButton } from "@/components/common/primaryButton";
import { router } from "expo-router";
import { vendorApi } from "@/api";
import AppLoader from "@/components/common/AppLoader";
import AcceptTimerButton from "@/components/OrdersFlow/AcceptButton";
import FilterBottomSheet from "@/components/OrdersFlow/FilterBottomSheet";
import BottomSheet from "@gorhom/bottom-sheet";
import { Ionicons } from "@expo/vector-icons";
import FilterIcon from "@/assets/svg/setting_chart.svg";
/* ================= DUMMY FALLBACK ================= */

const dummyBranches = [
  { id: 1, name: "Main Branch", address: "123 Main St, City" },
];

/* ================= SCREEN ================= */

const Index = () => {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const sheetRef = useRef<BottomSheet>(null);
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await vendorApi.get_vendor_branches();

        const apiBranches = res?.data?.data ?? [];

        // normalize API data
        const formatted = apiBranches.map((b: any) => ({
          id: b.id,
          name: b.branch_name,
          address: b.address,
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

  /* ================= LOADING STATE ================= */

  if (loading) {
    return <AppLoader label="Branch's Loading..." />;
  }

  return (
    <GradientScreen>
      <View style={{ flex: 1 }}>
        <BottomDrawer heightPercent={0.8} headerTitle="Select Branch">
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
              title="Proceed"
              disabled={!selectedId}
              onPress={() => router.push("/home")}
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
    paddingTop: 20,
  },
  /* Card styles */
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.1,
    borderColor: Colors.gray300,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },

  cardActive: {
    backgroundColor: Colors.lightBackground,
    borderColor: Colors.primary,
  },

  name: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  address: {
    fontSize: Typography.small,
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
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
    fontSize: 24,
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
      <Text style={[styles.address, selected && styles.textActive]}>
        {item.address}
      </Text>
    </Pressable>
  );
};
