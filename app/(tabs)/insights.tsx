import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";

/* ------------------ CONSTANTS ------------------ */
const FILTERS = [
  "Daily",
  "Weekly",
  "Monthly",
  "Quarterly",
  "6 Months",
  "Yearly",
];

const METRICS = [
  "Sale Overview",
  "No. of Orders",
  "Revenue / Order Value",
  "Bad Orders",
];

export default function InsightsScreen() {
  const [activeMetric, setActiveMetric] = useState(METRICS[0]);
  const [activeFilter, setActiveFilter] = useState(FILTERS[1]);
  const [showFilter, setShowFilter] = useState(false);

  return (
    <GradientScreen>
      <CommonHeader title="Insights" />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* HEADER */}

        {/* METRIC CHIPS */}
        <View style={styles.chipsRow}>
          <Chip
            title={METRICS[0]}
            active={activeMetric === METRICS[0]}
            onPress={() => setActiveMetric(METRICS[0])}
          />
          <Chip
            title={METRICS[1]}
            active={activeMetric === METRICS[1]}
            onPress={() => setActiveMetric(METRICS[1])}
          />
        </View>

        <View style={styles.chipsRow}>
          <Chip
            title={METRICS[2]}
            active={activeMetric === METRICS[2]}
            onPress={() => setActiveMetric(METRICS[2])}
          />
          <Chip
            title={METRICS[3]}
            active={activeMetric === METRICS[3]}
            onPress={() => setActiveMetric(METRICS[3])}
          />
        </View>

        <Text style={styles.helperText}>
          Showing {activeFilter.toLowerCase()} comparison for {activeMetric}.
        </Text>

        {/* SALES OVERVIEW CARD */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>{activeMetric}</Text>
              <Text style={styles.cardSubtitle}>Filter: {activeFilter}</Text>
            </View>

            <TouchableOpacity onPress={() => setShowFilter(true)}>
              <Ionicons name="options-outline" size={20} color="#444" />
            </TouchableOpacity>
          </View>

          {/* CHART PLACEHOLDER */}
          <View style={styles.chartPlaceholder}>
            <Text style={styles.chartText}>
              📊 {activeMetric} ({activeFilter})
            </Text>
          </View>
        </View>

        {/* DOWNLOAD SECTION */}
        <Text style={styles.downloadHint}>
          Download PDF for better and easy understanding
        </Text>

        <TouchableOpacity
          style={styles.downloadBtn}
          onPress={() =>
            Alert.alert(
              "Download Started",
              "Dummy PDF download triggered successfully ✅"
            )
          }
        >
          <Text style={styles.downloadText}>Download PDF</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* FILTER MODAL */}
      <Modal visible={showFilter} transparent animationType="fade">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowFilter(false)}
        >
          <View style={styles.filterSheet}>
            <Text style={styles.filterTitle}>Select Time Range</Text>

            {FILTERS.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.filterItem,
                  activeFilter === item && styles.filterItemActive,
                ]}
                onPress={() => {
                  setActiveFilter(item);
                  setShowFilter(false);
                }}
              >
                <Text
                  style={[
                    styles.filterText,
                    activeFilter === item && styles.filterTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </GradientScreen>
  );
}

/* ------------------ CHIP ------------------ */
function Chip({
  title,
  active,
  onPress,
}: {
  title: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

/* ------------------ STYLES ------------------ */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },

  /* ---------------- CHIPS ---------------- */
  chipsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },

  chip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#5FAE2E",
    backgroundColor: "rgba(255,255,255,0.35)",
  },

  chipActive: {
    backgroundColor: "#C9F36A",
    borderColor: "#C9F36A",
  },

  chipText: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: "#1B3A0A",
  },

  chipTextActive: {
    color: "#102A00",
  },

  helperText: {
    fontSize: 12,
    color: "#EAF6DB",
    marginTop: 16,
    lineHeight: 16,
  },

  /* ---------------- CARD ---------------- */
  card: {
    backgroundColor: "#FFFFFF",
    marginTop: 20,
    borderRadius: 18,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1C1C1C",
  },

  cardSubtitle: {
    fontSize: 12,
    color: "#6B6B6B",
    marginTop: 2,
  },

  /* ---------------- CHART ---------------- */
  chartPlaceholder: {
    height: 220,
    borderRadius: 14,
    backgroundColor: "#F1F8E9",
    borderWidth: 1,
    borderColor: "#E0F0D1",
    alignItems: "center",
    justifyContent: "center",
  },

  chartText: {
    fontSize: 14,
    color: "#5E9F2D",
    fontWeight: "600",
  },

  /* ---------------- DOWNLOAD ---------------- */
  downloadHint: {
    textAlign: "center",
    fontSize: 12,
    color: "#8E8E8E",
    marginTop: 24,
  },

  downloadBtn: {
    marginTop: 12,
    backgroundColor: "#63BE3B",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    shadowColor: "#63BE3B",
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 2,
  },

  downloadText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  /* ---------------- MODAL ---------------- */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },

  filterSheet: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  filterTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
    color: "#1C1C1C",
  },

  filterItem: {
    paddingVertical: 14,
  },

  filterItemActive: {
    backgroundColor: "#EAF6DB",
    borderRadius: 12,
    paddingHorizontal: 12,
  },

  filterText: {
    fontSize: 14,
    color: "#333",
  },

  filterTextActive: {
    fontWeight: "700",
    color: "#2E7D32",
  },
});
