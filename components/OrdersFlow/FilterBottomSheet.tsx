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

import BottomSheet, {
  BottomSheetView,
} from "@gorhom/bottom-sheet";

import { Ionicons } from "@expo/vector-icons";

import { useSafeAreaInsets } from "react-native-safe-area-context";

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

  selected?:
    | string
    | string[];

  onSelect?: (
    value: string
  ) => void;

  onApply?: (
    values: string[]
  ) => void;

  snapPoints?: (
    | string
    | number
  )[];

  enableDynamicSizing?: boolean;

  closeOnSelect?: boolean;
}

/* ===================================================== */
/* ==================== COMPONENT ====================== */
/* ===================================================== */

const FilterBottomSheet = forwardRef<
  FilterBottomSheetRef,
  Props
>(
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
    ref
  ) => {
    const insets =
      useSafeAreaInsets();

    const sheetRef =
      useRef<BottomSheet>(null);

    /* ===================================================== */
    /* ==================== LOCAL STATE ==================== */
    /* ===================================================== */

    const [selectedValues, setSelectedValues] =
      useState<string[]>(
        Array.isArray(selected)
          ? selected
          : selected
          ? [selected]
          : []
      );

    useEffect(() => {
      if (Array.isArray(selected)) {
        setSelectedValues(selected);
      } else if (selected) {
        setSelectedValues([selected]);
      }
    }, [selected]);

    /* ===================================================== */

    const memoSnapPoints =
      useMemo(
        () => snapPoints,
        [snapPoints]
      );

    /* ===================================================== */
    /* ================= EXPOSE METHODS ==================== */
    /* ===================================================== */

    useImperativeHandle(ref, () => ({
      open: () => {
        sheetRef.current?.snapToIndex(
          0
        );
      },

      close: () => {
        sheetRef.current?.close();
      },
    }));

    /* ===================================================== */
    /* ====================== ACTIONS ====================== */
    /* ===================================================== */

    const handleSelect = (
      value: string
    ) => {
      /* ---------------- SINGLE ---------------- */

      if (type === "single") {
        onSelect?.(value);

        setSelectedValues([value]);

        if (closeOnSelect) {
          sheetRef.current?.close();
        }

        return;
      }

      /* ---------------- MULTIPLE ---------------- */

      setSelectedValues((prev) => {
        if (prev.includes(value)) {
          return prev.filter(
            (item) => item !== value
          );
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
        enableDynamicSizing={
          enableDynamicSizing
        }
        handleIndicatorStyle={{
          backgroundColor: "#ccc",
        }}
        backgroundStyle={
          styles.sheetBg
        }
      >
        <BottomSheetView
          style={[
            styles.container,
            {
              paddingBottom:
                insets.bottom + 20,
            },
          ]}
        >
          {/* TITLE */}

          <Text style={styles.title}>
            {title}
          </Text>

          {/* OPTIONS */}

          {options.map((item) => {
            const active =
              selectedValues.includes(
                item.value
              );

            return (
              <Pressable
                key={item.value}
                style={styles.row}
                onPress={() =>
                  handleSelect(
                    item.value
                  )
                }
              >
                <Text
                  style={[
                    styles.rowText,

                    active &&
                      styles.activeText,
                  ]}
                >
                  {item.label}
                </Text>

                {active && (
                  <Ionicons
                    name={
                      type ===
                      "single"
                        ? "radio-button-on"
                        : "checkbox"
                    }
                    size={22}
                    color="#2F80ED"
                  />
                )}

                {!active &&
                  type ===
                    "single" && (
                    <Ionicons
                      name="radio-button-off"
                      size={22}
                      color="#999"
                    />
                  )}

                {!active &&
                  type ===
                    "multiple" && (
                    <View
                      style={
                        styles.emptyBox
                      }
                    />
                  )}
              </Pressable>
            );
          })}

          {/* MULTIPLE BUTTON */}

          {type === "multiple" && (
            <TouchableOpacity
              style={styles.applyBtn}
              onPress={applyFilters}
            >
              <Text
                style={
                  styles.applyText
                }
              >
                Apply Filters
              </Text>
            </TouchableOpacity>
          )}
        </BottomSheetView>
      </BottomSheet>
    );
  }
);

FilterBottomSheet.displayName =
  "FilterBottomSheet";

export default FilterBottomSheet;

/* ===================================================== */
/* ======================= STYLES ====================== */
/* ===================================================== */

const styles = StyleSheet.create({
  sheetBg: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
    textAlign: "center",
  },

  row: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    paddingVertical: 16,
  },

  rowText: {
    fontSize: 16,
  },

  activeText: {
    fontWeight: "600",
  },

  emptyBox: {
    height: 22,
    width: 22,
    borderWidth: 1.5,
    borderColor: "#bbb",
    borderRadius: 6,
  },

  applyBtn: {
    marginTop: 24,
    backgroundColor: "#2F80ED",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  applyText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});