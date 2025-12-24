import { StyleSheet, Text, View, Pressable, ScrollView } from "react-native";
import React, { useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { Colors, fontStyle, Typography } from "@/theme";
import { PrimaryButton } from "@/components/common/primaryButton";
import { router } from "expo-router";

const branchData = [
  { id: 1, name: "Branch 1", address: "123 Main St, City" },
  { id: 2, name: "Branch 2", address: "456 Market St, City" },
  { id: 3, name: "Branch 3", address: "789 Broadway, City" },
  { id: 4, name: "Branch 4", address: "101 First Ave, City" },
  { id: 5, name: "Branch 5", address: "202 Second St, City" },
  // { id: 6, name: "Branch 6", address: "303 Third Blvd, City" },
  // { id: 7, name: "Branch 7", address: "404 Fourth Rd, City" },
  // { id: 8, name: "Branch 8", address: "505 Fifth Ln, City" },
  // { id: 9, name: "Branch 9", address: "606 Sixth Pl, City" },
  // { id: 10, name: "Branch 10", address: "707 Seventh Ct, City" },
  // ...
  // add n number of branches — button stays fixed
];

const Index = () => {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <GradientScreen>
      <View style={{ flex: 1 }}>
        {/* Bottom Drawer */}
        <BottomDrawer heightPercent={0.75} headerTitle="Select Branch">
          <View style={{ flex: 1, position: "relative" }}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {branchData.map((item) => (
                <BranchCard
                  key={item.id}
                  item={item}
                  selected={item.id === selectedId}
                  onPress={() => setSelectedId(item.id)}
                />
              ))}
            </ScrollView>

            {/* Fixed bottom button */}
          </View>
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
    padding: 16,
    zIndex: 1,
    backgroundColor: Colors.textLight,
  },

  scrollContent: {
    paddingBottom: 80, // To ensure content is not hidden behind the button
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
    fontFamily: fontStyle.semiBold,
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
