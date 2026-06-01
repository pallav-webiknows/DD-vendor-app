import { View, Text, TouchableOpacity } from "react-native";
import { useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { Colors, fontStyle, Typography } from "@/theme";
import CommonHeader from "@/components/common/stackHeader";

export default function InventoryScreen() {
  const [trackInventory, setTrackInventory] = useState<"auto" | "manual">(
    "auto",
  );
  const [quickMark, setQuickMark] = useState<"auto" | "manual">("auto");

  const Radio = ({ selected }: { selected: boolean }) => (
    <View
      style={{
        height: 18,
        width: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: Colors.primary,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
      }}
    >
      {selected && (
        <View
          style={{
            height: 8,
            width: 8,
            borderRadius: 4,
            backgroundColor: Colors.primary,
          }}
        />
      )}
    </View>
  );

  const Option = ({
    label,
    selected,
    onPress,
  }: {
    label: string;
    selected: boolean;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{ flexDirection: "row", alignItems: "center", marginVertical: 10 }}
    >
      <Radio selected={selected} />
      <Text
        style={{
          color: Colors.gray600,
          fontSize: Typography.body,
          fontFamily: fontStyle.regular,
          flex: 1,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <GradientScreen>
      {/* Header */}
      <CommonHeader title="Track inventory" />
      <BottomDrawer heightPercent={0.8}>
        <View style={{ padding: 16 }}>
          {/* Section: Track Inventory */}
          <Text
            allowFontScaling={false}
            style={{
              color: Colors.textDark,
              fontSize: Typography.h2,
              fontFamily: fontStyle.bold,
              marginBottom: 10,
            }}
          >
            Track Inventory
          </Text>

          <Option
            label="Set automatic reminder notifications, when the last 30% items are in sale."
            selected={trackInventory === "auto"}
            onPress={() => setTrackInventory("auto")}
          />

          <Option
            label="I will check personally."
            selected={trackInventory === "manual"}
            onPress={() => setTrackInventory("manual")}
          />

          {/* Section: Quickly Mark */}
          <Text
            allowFontScaling={false}
            style={{
              color: Colors.textDark,
              fontSize: Typography.h2,
              fontFamily: fontStyle.bold,
              marginTop: 20,
              marginBottom: 10,
            }}
          >
            Quickly Mark
          </Text>

          <Option
            label="Quickly mark items as sold out, when the last 0.6% items are in sale."
            selected={quickMark === "auto"}
            onPress={() => setQuickMark("auto")}
          />

          <Option
            label="I will check personally."
            selected={quickMark === "manual"}
            onPress={() => setQuickMark("manual")}
          />
        </View>
      </BottomDrawer>
    </GradientScreen>
  );
}
