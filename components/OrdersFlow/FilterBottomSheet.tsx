import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useEffect,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from "react-native";

import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";

import { Ionicons } from "@expo/vector-icons";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors, fontStyle } from "@/theme";
import { fs } from "@/utils/scale";

/* ===================================================== */
/* ======================= TYPES ======================= */
/* ===================================================== */

export type FilterBottomSheetRef = {
  open: () => void;
  close: () => void;
};

export interface FilterOption {
  label: string;
  value: string;
}

interface Props {
  title?: string;
  options: FilterOption[];
  type?: "single" | "multiple";
  selected?: string | string[];
  onSelect?: (value: string) => void;
  onApply?: (values: string[]) => void;
  snapPoints?: (string | number)[];
  enableDynamicSizing?: boolean;
  closeOnSelect?: boolean;
}

/* ===================================================== */
/* ==================== COMPONENT ====================== */
/* ===================================================== */

const FilterBottomSheet = forwardRef<FilterBottomSheetRef, Props>(
  (
    {
      title = "Filter",
      options,
      type = "single",
      selected,
      onSelect,
      onApply,
      snapPoints = ["50%"],
      enableDynamicSizing = true,
      closeOnSelect = true,
    },
    ref,
  ) => {
    const insets = useSafeAreaInsets();
    const sheetRef = useRef<BottomSheet>(null);

    /* ===================================================== */
    /* ==================== LOCAL STATE ==================== */
    /* ===================================================== */

    const [selectedValues, setSelectedValues] = useState<string[]>(
      Array.isArray(selected) ? selected : selected ? [selected] : [],
    );

    useEffect(() => {
      if (Array.isArray(selected)) {
        setSelectedValues(selected);
      } else if (selected) {
        setSelectedValues([selected]);
      } else {
        setSelectedValues([]);
      }
    }, [selected]);

    const memoSnapPoints = useMemo(() => snapPoints, [snapPoints]);

    /* ===================================================== */
    /* ================= EXPOSE METHODS ==================== */
    /* ===================================================== */

    useImperativeHandle(ref, () => ({
      open: () => {
        sheetRef.current?.snapToIndex(0);
      },
      close: () => {
        sheetRef.current?.close();
      },
    }));

    /* ===================================================== */
    /* ====================== ACTIONS ====================== */
    /* ===================================================== */

    const handleSelect = (value: string) => {
      if (type === "single") {
        setSelectedValues([value]);
        onSelect?.(value);

        if (closeOnSelect) {
          sheetRef.current?.close();
        }

        return;
      }

      setSelectedValues((prev) => {
        if (prev.includes(value)) {
          return prev.filter((item) => item !== value);
        }

        return [...prev, value];
      });
    };

    const applyFilters = () => {
      onApply?.(selectedValues);
      sheetRef.current?.close();
    };

    /* ===================================================== */
    /* ======================== UI ========================= */
    /* ===================================================== */

    return (
      <BottomSheet
        ref={sheetRef}
        index={-1}
        snapPoints={memoSnapPoints}
        enablePanDownToClose
        enableDynamicSizing={enableDynamicSizing}
        handleIndicatorStyle={styles.indicator}
        backgroundStyle={styles.sheetBg}
      >
        <BottomSheetView
          style={[
            styles.container,
            {
              paddingBottom: insets.bottom + 20,
            },
          ]}
        >
          <Text style={styles.title}>{title}</Text>

          <View style={styles.optionsWrap}>
            {options.map((item) => {
              const active = selectedValues.includes(item.value);

              return (
                <Pressable
                  key={item.value}
                  onPress={() => handleSelect(item.value)}
                  style={({ pressed }) => [
                    styles.row,
                    active && styles.activeRow,
                    pressed && styles.pressedRow,
                  ]}
                >
                  <Text style={[styles.rowText, active && styles.activeText]}>
                    {item.label}
                  </Text>

                  {type === "single" ? (
                    <Ionicons
                      name={active ? "radio-button-on" : "radio-button-off"}
                      size={22}
                      color={active ? Colors.darkGreen : "#A3A3A3"}
                    />
                  ) : active ? (
                    <View style={styles.checkedBox}>
                      <Ionicons name="checkmark" size={14} color="#fff" />
                    </View>
                  ) : (
                    <View style={styles.emptyBox} />
                  )}
                </Pressable>
              );
            })}
          </View>

          {type === "multiple" && (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.applyBtn}
              onPress={applyFilters}
            >
              <Text style={styles.applyText}>Apply Filters</Text>
            </TouchableOpacity>
          )}
        </BottomSheetView>
      </BottomSheet>
    );
  },
);

FilterBottomSheet.displayName = "FilterBottomSheet";

export default FilterBottomSheet;

/* ===================================================== */
/* ======================= STYLES ====================== */
/* ===================================================== */

const styles = StyleSheet.create({
  sheetBg: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  indicator: {
    backgroundColor: "#D1D5DB",
    width: 48,
    height: 4,
  },

  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },

  title: {
    fontSize: fs(18),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
    marginBottom: 18,
  },

  optionsWrap: {
    gap: 10,
  },

  row: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  activeRow: {
    borderColor: Colors.darkGreen,
    backgroundColor: "rgba(115,210,74,0.10)",
  },

  pressedRow: {
    opacity: 0.9,
  },

  rowText: {
    flex: 1,
    fontSize: fs(15),
    color: "#111827",
    fontFamily: fontStyle.medium,
    paddingRight: 12,
  },

  activeText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },

  emptyBox: {
    height: 22,
    width: 22,
    borderWidth: 1.5,
    borderColor: "#C7CDD4",
    borderRadius: 6,
    backgroundColor: "#fff",
  },

  checkedBox: {
    height: 22,
    width: 22,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  applyBtn: {
    marginTop: 22,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 10,
  },

  applyText: {
    color: "#FFFFFF",
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
  },
});
