import { View, Text, StyleSheet } from "react-native";
import React, { useState } from "react";
import BottomDrawer from "@/components/ui/BottomDrawer";
import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle, Typography } from "@/theme";
import { UnderLinedTabBar } from "@/components/ui/UnderLinedTabBar";
import {
  ChipFilledTabBar,
  ChipLinedTabBar,
} from "@/components/ui/ChipLinedTabBar";
import { SelectionItem, SliderInput } from "@/components/common/selections";

const PriceDiscountPage = () => {
  const [activeTab, setActiveTab] = useState("home");

  return (
    <GradientScreen>
      {/* Header */}
      <CommonHeader title="Pricing & Discount" />

      {/* Tabs */}
      {/* <UnderLinedTabBar
        tabs={[
          { key: "restaurant", title: "Restaurant" },
          { key: "cantering", title: "Cantering" },
          { key: "tiffin", title: "Tiffin" },
          { key: "homechefs", title: "Home Chefs" },
        ]}
        onTabChange={setActiveTab}
      />
      <ChipFilledTabBar
        tabs={[
          { key: "restaurant", title: "Restaurant" },
          { key: "cantering", title: "Cantering" },
          { key: "tiffin", title: "Tiffin" },
          { key: "homechefs", title: "Home Chefs" },
        ]}
        onTabChange={setActiveTab}
      /> */}
      {/* Bottom Drawer */}
      <BottomDrawer
        heightPercent={0.8}
        headerTitle="Add discounts or promotional prices."
      >
        <View style={styles.drawerContent}>
          <Text style={styles.title}>Quickly Mark</Text>
{/* <SliderInput
label="Add discount"
min={1}
max={100}
value={}
onChange={ }
/> */}
{/* <SelectionItem
label="Add discount for"
type="radio"

/> */}
          
        </View>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default PriceDiscountPage;

const renderTabContent = (activeTab: string) => {
  switch (activeTab) {
    case "home":
      return <Text style={styles.contentText}>🏠 Home Pricing Content</Text>;

    case "profile":
      return <Text style={styles.contentText}>👤 Profile Discount Rules</Text>;

    case "settings":
      return (
        <Text style={styles.contentText}>⚙️ Settings & Configurations</Text>
      );

    default:
      return null;
  }
};

const styles = StyleSheet.create({
  drawerContent: {
    padding: 16,
  },
  title: {
    color: Colors.textDark,
    fontSize: Typography.h2,
    fontFamily: fontStyle.bold,
    marginTop: 20,
    marginBottom: 12,
  },
  contentText: {
    fontSize: Typography.body,
    color: Colors.textDark,
    marginTop: 8,
  },
});
