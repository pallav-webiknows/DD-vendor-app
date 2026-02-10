import React, {
  forwardRef,
  useMemo,
  useState,
  useImperativeHandle,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Dimensions,
} from "react-native";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Shadows, Spacing } from "@/theme";

const { height } = Dimensions.get("window");

/* ---------------- types ---------------- */

export type FilterValues = {
  onTime: boolean;
  late: boolean;
  canceled: boolean;
  rejected: boolean;
};

interface Props {
  onApply?: (values: FilterValues) => void;
}

/* ---------------- component ---------------- */

const FilterBottomSheet = forwardRef<BottomSheet, Props>(({ onApply }, ref) => {
  const sheetRef = React.useRef<BottomSheet>(null);

  useImperativeHandle(ref, () => sheetRef.current!);

  // ⭐ bottom slide height
  const snapPoints = useMemo(() => [height * 0.56], []);

  const [selected, setSelected] = useState<FilterValues>({
    onTime: false,
    late: false,
    canceled: false,
    rejected: false,
  });

  /* ---------------- actions ---------------- */

  const toggle = (key: keyof FilterValues) =>
    setSelected((prev) => ({ ...prev, [key]: !prev[key] }));

  const clearAll = () =>
    setSelected({
      onTime: false,
      late: false,
      canceled: false,
      rejected: false,
    });

  const apply = () => {
    onApply?.(selected);
    sheetRef.current?.close();
  };

  /* ---------------- UI ---------------- */

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1} // hidden initially
      snapPoints={snapPoints}
      enablePanDownToClose
      handleIndicatorStyle={{ backgroundColor: "#d1d1d1" }}
      backgroundStyle={[styles.sheet]}
    >
      <BottomSheetView style={styles.container}>
        <Text style={styles.title}>Filter</Text>

        <CheckRow
          label="Delivered On Time"
          value={selected.onTime}
          onPress={() => toggle("onTime")}
        />

        <CheckRow
          label="Delivered Late"
          value={selected.late}
          onPress={() => toggle("late")}
        />

        <CheckRow
          label="Canceled"
          value={selected.canceled}
          onPress={() => toggle("canceled")}
        />

        <CheckRow
          label="Rejected"
          value={selected.rejected}
          onPress={() => toggle("rejected")}
        />

        <View style={styles.footer}>
          <TouchableOpacity style={styles.clearBtn} onPress={clearAll}>
            <Text>Clear All</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.doneBtn} onPress={apply}>
            <Text style={styles.doneText}>Done</Text>
          </TouchableOpacity>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
});

FilterBottomSheet.displayName = "FilterBottomSheet";

export default FilterBottomSheet;

/* ===================================================== */
/* ================ CHECK ROW (✓ icon) ================= */
/* ===================================================== */

function CheckRow({
  label,
  value,
  onPress,
}: {
  label: string;
  value: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <Text style={styles.rowText}>{label}</Text>

      <View style={styles.checkbox}>
        {value && (
          <Ionicons name="checkmark" size={16} color={Colors.green500} />
        )}
      </View>
    </Pressable>
  );
}

/* ===================================================== */
/* ===================== styles ======================== */
/* ===================================================== */

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  container: {
    flex: 1,
    padding: 20,
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 22,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
  },

  rowText: {
    fontSize: 15,
  },

  // ⭐ outline checkbox + tick
  checkbox: {
    height: 22,
    width: 22,
    borderWidth: 2,
    borderColor: Colors.green500,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },

  footer: {
    flexDirection: "row",
    marginTop: 30,
    gap: Spacing.xl,
  },

  clearBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: "#e8e8e8",
    alignItems: "center",
  },

  doneBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: Colors.green500,
    alignItems: "center",
  },

  doneText: {
    color: "#fff",
    fontWeight: "600",
  },
});
