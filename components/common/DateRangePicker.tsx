import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
} from "react-native";
import { Calendar } from "react-native-calendars";
import dayjs from "dayjs";
import Toast from "react-native-toast-message";
import { Colors } from "../../theme";
import { fs } from "@/utils/scale";

const PRESETS = [
  "Today",
  "Yesterday",
  "Last 7 Days",
  "Last 30 Days",
  "This Month",
  "Last Month",
  "Last 3 Months",
  "This Year",
  "Custom",
];

type Props = {
  onApply?: (data: {
    startDate: string;
    endDate: string;
    preset: string;
  }) => void;
};

const DateRangePicker = ({ onApply }: Props) => {
  const today = dayjs();
  const [preset, setPreset] = useState("Last 7 Days");
  const [startDate, setStartDate] = useState(
    today.subtract(6, "day").format("YYYY-MM-DD"),
  );
  const [endDate, setEndDate] = useState(today.format("YYYY-MM-DD"));
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectingField, setSelectingField] = useState<"start" | "end">(
    "start",
  );
  const maxDate = today.format("YYYY-MM-DD");
  const minDate = today.subtract(1, "year").format("YYYY-MM-DD");

  const getPresetRange = (selectedPreset: string) => {
    switch (selectedPreset) {
      case "Today":
        return {
          startDate: today.format("YYYY-MM-DD"),
          endDate: today.format("YYYY-MM-DD"),
        };

      case "Yesterday":
        return {
          startDate: today.subtract(1, "day").format("YYYY-MM-DD"),
          endDate: today.subtract(1, "day").format("YYYY-MM-DD"),
        };

      case "Last 7 Days":
        return {
          startDate: today.subtract(6, "day").format("YYYY-MM-DD"),
          endDate: today.format("YYYY-MM-DD"),
        };

      case "Last 30 Days":
        return {
          startDate: today.subtract(29, "day").format("YYYY-MM-DD"),
          endDate: today.format("YYYY-MM-DD"),
        };

      case "This Month":
        return {
          startDate: today.startOf("month").format("YYYY-MM-DD"),
          endDate: today.format("YYYY-MM-DD"),
        };

      case "Last Month":
        return {
          startDate: today
            .subtract(1, "month")
            .startOf("month")
            .format("YYYY-MM-DD"),
          endDate: today
            .subtract(1, "month")
            .endOf("month")
            .format("YYYY-MM-DD"),
        };

      case "Last 3 Months":
        return {
          startDate: today
            .subtract(3, "month")
            .startOf("month")
            .format("YYYY-MM-DD"),
          endDate: today.format("YYYY-MM-DD"),
        };

      case "This Year":
        return {
          startDate: today.startOf("year").format("YYYY-MM-DD"),
          endDate: today.format("YYYY-MM-DD"),
        };

      default:
        return null;
    }
  };

  const handlePresetSelect = (value: string) => {
    setPreset(value);

    if (value === "Custom") {
      return;
    }

    const range = getPresetRange(value);

    if (!range) return;

    setStartDate(range.startDate);
    setEndDate(range.endDate);
  };

  const openCalendar = (field: "start" | "end") => {
    setSelectingField(field);
    setShowCalendar(true);
  };

  const handleDateSelect = (selectedDate: string) => {
    if (selectingField === "start") {
      setStartDate(selectedDate);

      if (dayjs(selectedDate).isAfter(endDate)) {
        setEndDate(selectedDate);
      }
    } else {
      if (dayjs(selectedDate).isBefore(startDate)) {
        Toast.show({
          type: "error",
          text1: "End date cannot be before start date",
        });
        return;
      }

      setEndDate(selectedDate);
    }

    setShowCalendar(false);
  };

  const handleApply = () => {
    if (dayjs(endDate).isBefore(startDate)) {
      Toast.show({
        type: "error",
        text1: "Invalid date range",
      });
      return;
    }

    onApply?.({
      startDate,
      endDate,
      preset,
    });
  };

  const markedDates = {
    [startDate]: {
      selected: true,
      selectedColor: Colors.primary,
    },
    [endDate]: {
      selected: true,
      selectedColor: Colors.primary,
    },
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.presetContainer}
      >
        {PRESETS.map((item) => {
          const active = preset === item;

          return (
            <TouchableOpacity
              key={item}
              style={[styles.chip, active && styles.activeChip]}
              onPress={() => handlePresetSelect(item)}
            >
              <Text style={[styles.chipText, active && styles.activeChipText]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {preset === "Custom" && (
        <View style={styles.dateRow}>
          <TouchableOpacity
            style={styles.dateBox}
            onPress={() => openCalendar("start")}
          >
            <Text style={styles.label}>Start Date</Text>

            <Text style={styles.value}>
              {dayjs(startDate).format("DD MMM YYYY")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dateBox}
            onPress={() => openCalendar("end")}
          >
            <Text style={styles.label}>End Date</Text>

            <Text style={styles.value}>
              {dayjs(endDate).format("DD MMM YYYY")}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.summaryBox}>
        <Text style={styles.summaryText}>
          {dayjs(startDate).format("DD MMM YYYY")} →{" "}
          {dayjs(endDate).format("DD MMM YYYY")}
        </Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.clearBtn}
          onPress={() => {
            setPreset("Custom");
            setStartDate(today.subtract(6, "day").format("YYYY-MM-DD"));
            setEndDate(today.format("YYYY-MM-DD"));
          }}
        >
          <Text style={styles.clearText}>Reset</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
          <Text style={styles.applyText}>Apply</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showCalendar}
        transparent
        animationType="slide"
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <View style={styles.calendarContainer}>
            <Calendar
              minDate={minDate}
              maxDate={maxDate}
              markedDates={markedDates}
              onDayPress={(day) => handleDateSelect(day.dateString)}
              theme={{
                todayTextColor: Colors.primary,
                arrowColor: Colors.primary,
                selectedDayBackgroundColor: Colors.primary,
              }}
            />

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setShowCalendar(false)}
            >
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default DateRangePicker;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingTop: 16,
  },

  title: {
    fontSize: fs(18),
    fontWeight: "700",
    paddingHorizontal: 16,
    marginBottom: 12,
  },

  presetContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  chip: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#F4F4F4",
    marginRight: 8,
  },

  activeChip: {
    backgroundColor: Colors.primary,
  },

  chipText: {
    color: Colors.textDark,
    fontSize: fs(12),
    fontWeight: "500",
  },

  activeChipText: {
    color: "#fff",
  },

  dateRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },

  dateBox: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 14,
  },

  label: {
    fontSize: fs(12),
    color: "#666",
    marginBottom: 4,
  },

  value: {
    fontSize: fs(14),
    fontWeight: "600",
  },

  summaryBox: {
    marginHorizontal: 16,
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },

  summaryText: {
    textAlign: "center",
    fontWeight: "600",
  },

  footer: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    paddingBottom: 80,
  },

  clearBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DDD",
    justifyContent: "center",
    alignItems: "center",
  },

  clearText: {
    fontWeight: "600",
  },

  applyBtn: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  applyText: {
    color: "#fff",
    fontWeight: "700",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  calendarContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },

  closeBtn: {
    marginTop: 16,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
  },

  closeText: {
    color: "#fff",
    fontWeight: "700",
  },
});
