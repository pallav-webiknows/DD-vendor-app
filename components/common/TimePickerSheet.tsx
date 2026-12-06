// TimeWheelField.tsx
import { Colors, fontStyle, Typography } from "@/theme";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Vibration,
  useWindowDimensions,
} from "react-native";
import { fs, lh } from "@/utils/scale";

type Period = "AM" | "PM";

type TimeWheelFieldProps = {
  label?: string;
  value?: string;
  placeholder?: string;
  onChange: (value: string) => void;
};

type WheelColumnProps<T extends string | number> = {
  label: string;
  data: T[];
  selectedValue: T;
  visible: boolean;
  itemHeight: number;
  pickerHeight: number;
  onChange: (value: T) => void;
  formatLabel?: (value: T) => string;
};

const PERIODS: Period[] = ["AM", "PM"];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

const pad = (n: number) => String(n).padStart(2, "0");

const parseTime = (value?: string) => {
  if (!value) {
    return { hour: 11, minute: 0, period: "AM" as Period };
  }

  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);

  if (!match) {
    return { hour: 11, minute: 0, period: "AM" as Period };
  }

  return {
    hour: Math.min(Math.max(Number(match[1]), 1), 12),
    minute: Math.min(Math.max(Number(match[2]), 0), 59),
    period: match[3].toUpperCase() as Period,
  };
};

const triggerHaptic = () => {
  if (Platform.OS === "android") {
    Vibration.vibrate(8);
  } else {
    Vibration.vibrate();
  }
};

function WheelColumn<T extends string | number>({
  label,
  data,
  selectedValue,
  visible,
  itemHeight,
  pickerHeight,
  onChange,
  formatLabel = (v) => String(v),
}: WheelColumnProps<T>) {
  const listRef = useRef<FlatList<T>>(null);
  const lastHapticValue = useRef<T | null>(null);

  const centerIndex = 2;
  const verticalPadding = (pickerHeight - itemHeight) / 2;

  const selectedIndex = Math.max(
    data.findIndex((item) => item === selectedValue),
    0,
  );

  useEffect(() => {
    if (!visible) return;

    const id = setTimeout(() => {
      listRef.current?.scrollToOffset({
        offset: selectedIndex * itemHeight,
        animated: false,
      });
      lastHapticValue.current = selectedValue;
    }, 40);

    return () => clearTimeout(id);
  }, [visible, selectedIndex, selectedValue, itemHeight]);

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    const rawIndex = Math.round(offsetY / itemHeight);
    const safeIndex = Math.max(0, Math.min(rawIndex, data.length - 1));
    const newValue = data[safeIndex];

    listRef.current?.scrollToOffset({
      offset: safeIndex * itemHeight,
      animated: true,
    });

    if (newValue !== selectedValue) {
      onChange(newValue);

      if (lastHapticValue.current !== newValue) {
        triggerHaptic();
        lastHapticValue.current = newValue;
      }
    }
  };

  return (
    <View style={styles.wheelBlock}>
      <Text style={styles.wheelLabel}>{label}</Text>

      <View style={[styles.wheelContainer, { height: pickerHeight }]}>
        <FlatList
          ref={listRef}
          data={data}
          extraData={selectedValue}
          keyExtractor={(item, index) => `${String(item)}-${index}`}
          showsVerticalScrollIndicator={false}
          bounces={false}
          snapToInterval={itemHeight}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onMomentumScrollEnd={handleScrollEnd}
          getItemLayout={(_, index) => ({
            length: itemHeight,
            offset: itemHeight * index,
            index,
          })}
          contentContainerStyle={{
            paddingVertical: verticalPadding,
          }}
          renderItem={({ item }) => {
            const isSelected = item === selectedValue;

            return (
              <View style={[styles.row, { height: itemHeight }]}>
                <Text
                  style={[
                    styles.itemText,
                    isSelected
                      ? styles.itemTextSelected
                      : styles.itemTextUnselected,
                  ]}
                >
                  {formatLabel(item)}
                </Text>
              </View>
            );
          }}
        />

        <View
          pointerEvents="none"
          style={[
            styles.selectionBand,
            {
              top: centerIndex * itemHeight,
              height: itemHeight,
            },
          ]}
        />
      </View>
    </View>
  );
}

export default function TimeWheelField({
  label = "Opening Time",
  value,
  placeholder = "Select time",
  onChange,
}: TimeWheelFieldProps) {
  const { width, height } = useWindowDimensions();

  const parsed = useMemo(() => parseTime(value), [value]);

  const [visible, setVisible] = useState(false);
  const [hour, setHour] = useState(parsed.hour);
  const [minute, setMinute] = useState(parsed.minute);
  const [period, setPeriod] = useState<Period>(parsed.period);

  const sheetWidth = Math.min(width - 16, 460);
  const itemHeight = width < 360 ? 34 : 38;
  const pickerHeight = itemHeight * 5;
  const sheetBottomPadding = Platform.OS === "ios" ? 22 : 16;

  const openPicker = () => {
    const current = parseTime(value);
    setHour(current.hour);
    setMinute(current.minute);
    setPeriod(current.period);
    setVisible(true);
  };

  const closePicker = () => {
    setVisible(false);
  };

  const handleDone = () => {
    onChange(`${pad(hour)}:${pad(minute)} ${period}`);
    setVisible(false);
  };

  const liveValue = `${pad(hour)}:${pad(minute)} ${period}`;

  return (
    <>
      <View style={styles.fieldContainer}>
        {!!label && <Text style={styles.fieldTitle}>{label}</Text>}

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.inputBox}
          onPress={openPicker}
        >
          <Text style={[styles.inputText, !value && styles.placeholderText]}>
            {value || placeholder}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        statusBarTranslucent
        presentationStyle="overFullScreen"
        onRequestClose={closePicker}
      >
        <View style={styles.modalRoot}>
          <Pressable style={styles.backdrop} onPress={closePicker} />

          <View style={styles.sheetWrapper}>
            <View
              style={[
                styles.sheet,
                {
                  width: sheetWidth,
                  maxHeight: height * 0.72,
                  paddingBottom: sheetBottomPadding,
                },
              ]}
            >
              <View style={styles.handle} />

              <Text style={styles.sheetTitle}>Select Time</Text>
              <Text style={styles.liveValue}>{liveValue}</Text>

              <View style={styles.wheelsRow}>
                <WheelColumn
                  label="Period"
                  data={PERIODS}
                  selectedValue={period}
                  visible={visible}
                  itemHeight={itemHeight}
                  pickerHeight={pickerHeight}
                  onChange={setPeriod}
                />

                <WheelColumn
                  label="Hour"
                  data={HOURS}
                  selectedValue={hour}
                  visible={visible}
                  itemHeight={itemHeight}
                  pickerHeight={pickerHeight}
                  onChange={setHour}
                  formatLabel={(v) => pad(Number(v))}
                />

                <WheelColumn
                  label="Minute"
                  data={MINUTES}
                  selectedValue={minute}
                  visible={visible}
                  itemHeight={itemHeight}
                  pickerHeight={pickerHeight}
                  onChange={setMinute}
                  formatLabel={(v) => pad(Number(v))}
                />
              </View>

              <View style={styles.footer}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={[styles.actionButton, styles.cancelButton]}
                  onPress={closePicker}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  style={[styles.actionButton, styles.doneButton]}
                  onPress={handleDone}
                >
                  <Text style={styles.doneText}>Done</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fieldContainer: {
    width: "100%",
  },
  fieldTitle: {
    fontSize: fs(16),
    fontWeight: "600",
    color: Colors.gray600,
    marginBottom: 8,
    fontFamily: fontStyle.regular,
  },
  inputBox: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#DADADA",
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  inputText: {
    fontSize: fs(18),
    color: "#1E1E1E",
    fontWeight: "500",
  },
  placeholderText: {
    color: "#9E9E9E",
    fontWeight: "400",
  },

  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.28)",
  },
  sheetWrapper: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  sheet: {
    backgroundColor: "#F6F4EF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  handle: {
    width: 46,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#D3D3D3",
    alignSelf: "center",
    marginBottom: 14,
  },
  sheetTitle: {
    textAlign: "center",
    fontSize: fs(16),
    fontWeight: "600",
    color: "#2B2B2B",
  },
  liveValue: {
    textAlign: "center",
    fontSize: fs(26),
    lineHeight: lh(32),
    fontWeight: "700",
    color: "#4C8A34",
    marginTop: 8,
    marginBottom: 18,
  },

  wheelsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  wheelBlock: {
    flex: 1,
  },
  wheelLabel: {
    textAlign: "center",
    fontSize: fs(12),
    fontWeight: "600",
    color: "#424242",
    marginBottom: 8,
  },
  wheelContainer: {
    borderRadius: 18,
    backgroundColor: "#ECE9E1",
    overflow: "hidden",
    position: "relative",
  },
  row: {
    alignItems: "center",
    justifyContent: "center",
  },
  itemText: {
    fontSize: fs(20),
    lineHeight: lh(24),
    letterSpacing: 0.2,
  },
  itemTextSelected: {
    color: "#4C8A34",
    fontWeight: "700",
  },
  itemTextUnselected: {
    color: "#747474",
    fontWeight: "500",
  },
  selectionBand: {
    position: "absolute",
    left: 8,
    right: 8,
    borderRadius: 12,
    backgroundColor: "#eef7e729",
    borderWidth: 1,
    borderColor: "#C9DDBA",
  },

  footer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
    marginBottom: 60,
  },
  actionButton: {
    flex: 1,
    minHeight: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#E8E8E8",
  },
  doneButton: {
    backgroundColor: "#DCE8D2",
  },
  cancelText: {
    fontSize: fs(15),
    fontWeight: "600",
    color: "#4A4A4A",
  },
  doneText: {
    fontSize: fs(15),
    fontWeight: "700",
    color: "#4C8A34",
  },
});
