import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
  Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";

import { BarChart, LineChart } from "react-native-chart-kit";
import { Colors } from "@/theme";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";

/* ------------------ CONSTANTS ------------------ */

const FILTERS = ["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"];

const METRICS = [
  "Sale Overview",
  "No. of Orders",
  "Revenue / Order Value",
  "Bad Orders",
];

/* ------------------ SCREEN ------------------ */

export default function InsightsScreen() {
  const [activeMetric, setActiveMetric] = useState(METRICS[0]);
  const [activeFilter, setActiveFilter] = useState("Weekly");
  const [showFilter, setShowFilter] = useState(false);
  const [cardWidth, setCardWidth] = useState(0);

  /* ------------------ LABELS ------------------ */

  const labels = useMemo(() => {
    switch (activeFilter) {
      case "Daily":
        return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

      case "Weekly":
        return ["Wk1", "Wk2", "Wk3", "Wk4", "Wk5", "Wk6"];

      case "Monthly":
        return ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

      case "Quarterly":
        return ["Q1", "Q2", "Q3", "Q4"];

      case "Yearly":
        return ["2020", "2021", "2022", "2023", "2024"];

      default:
        return [];
    }
  }, [activeFilter]);

  /* ------------------ REALISTIC DATA ------------------ */

  const generateData = (metric: string) => {
    if (metric === "Sale Overview") {
      return [220, 260, 300, 340, 380, 420].slice(0, labels.length);
    }

    if (metric === "No. of Orders") {
      return [120, 150, 180, 200, 220, 240].slice(0, labels.length);
    }

    if (metric === "Revenue / Order Value") {
      return [320, 410, 390, 520, 610, 720].slice(0, labels.length);
    }

    return [];
  };

  const chartData = useMemo(() => {
    if (activeMetric === "Bad Orders") {
      return {
        bad: [4, 6, 3, 7, 2, 5].slice(0, labels.length),
        delayed: [3, 2, 5, 4, 3, 4].slice(0, labels.length),
        poor: [1, 2, 1, 3, 2, 2].slice(0, labels.length),
        rejected: [2, 1, 3, 2, 1, 2].slice(0, labels.length),
      };
    }

    return generateData(activeMetric);
  }, [activeMetric, activeFilter]);

  /* ------------------ KPI SUMMARY ------------------ */

  const total = Array.isArray(chartData)
    ? chartData.reduce((a, b) => a + b, 0)
    : 0;

  /* ------------------ DOWNLOAD PDF ------------------ */

  const downloadPDF = async () => {
    try {
      const pdfUrl =
        "https://www.aeee.in/wp-content/uploads/2020/08/Sample-pdf.pdf";

      // Create destination file
      const file = new File(Paths.document, `insights-${Date.now()}.pdf`);

      // Download the file
      await File.downloadFileAsync(pdfUrl, file);

      // Share / open
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri);
      } else {
        alert("File saved to: " + file.uri);
      }
    } catch (error) {
      console.log("Download error:", error);
    }
  };
  /* ------------------ UI ------------------ */

  return (
    <GradientScreen>
      <CommonHeader title="Insights" />

      <ScrollView style={styles.container}>
        {/* -------- Metric Tabs -------- */}

        <View style={styles.metricGrid}>
          {METRICS.map((metric) => (
            <MetricChip
              key={metric}
              title={metric}
              active={activeMetric === metric}
              onPress={() => setActiveMetric(metric)}
            />
          ))}
        </View>

        <Text style={styles.helperText}>
          Comparison based on {activeFilter.toLowerCase()} data
        </Text>

        {/* -------- Chart Card -------- */}

        <View
          style={styles.card}
          onLayout={(event) => {
            const { width } = event.nativeEvent.layout;
            setCardWidth(width - 30);
          }}
        >
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>{activeMetric}</Text>
              <Text style={styles.cardSubtitle}>Filter: {activeFilter}</Text>
            </View>

            <TouchableOpacity onPress={() => setShowFilter(true)}>
              <Ionicons name="options-outline" size={22} />
            </TouchableOpacity>
          </View>

          {/* KPI */}

          {activeMetric !== "Bad Orders" && (
            <View style={styles.kpiRow}>
              <KPI title="Total" value={total} />
              <KPI title="Highest" value={Math.max(...chartData)} />
              <KPI title="Lowest" value={Math.min(...chartData)} />
            </View>
          )}

          {/* CHART */}

          {activeMetric !== "Bad Orders" ? (
            <BarChart
              data={{
                labels,
                datasets: [{ data: chartData }],
              }}
              width={cardWidth}
              height={260}
              fromZero
              chartConfig={chartConfig}
            />
          ) : (
            <LineChart
              data={{
                labels,
                datasets: [
                  { data: chartData.bad, color: () => "#5cb3ff" },
                  { data: chartData.delayed, color: () => "#37d63f" },
                  { data: chartData.poor, color: () => "#ffa334" },
                  { data: chartData.rejected, color: () => "#ff4e4b" },
                ],
                legend: ["Bad", "Delayed", "Poor", "Rejected"],
              }}
              width={cardWidth}
              height={280}
              chartConfig={chartConfig}
              bezier
            />
          )}
        </View>

        {/* DOWNLOAD */}

        <Text style={styles.downloadHint}>
          Download PDF for better understanding
        </Text>

        <TouchableOpacity style={styles.downloadBtn} onPress={downloadPDF}>
          <Text style={styles.downloadText}>Download PDF</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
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

/* ---------------- COMPONENTS ---------------- */

const MetricChip = ({ title, active, onPress }: any) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.metricChip, active && styles.metricChipActive]}
  >
    <Text style={[styles.metricText, active && styles.metricTextActive]}>
      {title}
    </Text>
  </TouchableOpacity>
);

const KPI = ({ title, value }: any) => (
  <View style={styles.kpiCard}>
    <Text style={styles.kpiValue}>{value}</Text>
    <Text style={styles.kpiTitle}>{title}</Text>
  </View>
);

/* ---------------- CHART CONFIG ---------------- */

const chartConfig = {
  backgroundColor: "#fff",
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",
  decimalPlaces: 0,
  color: () => "#2e7d32",
  labelColor: () => "#666",
};

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },

  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },

  metricChip: {
    flexBasis: "48%",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3c7d20",
  },

  metricChipActive: {
    backgroundColor: "#f2ffd5",
  },

  metricText: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: "#1d5200",
  },

  metricTextActive: {
    color: "#102A00",
  },

  helperText: {
    fontSize: 12,
    color: Colors.darkGreen,
    marginTop: 12,
  },

  card: {
    backgroundColor: "#fff",
    marginTop: 20,
    borderRadius: 18,
    padding: 14,
    elevation: 3,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
  },

  cardSubtitle: {
    fontSize: 12,
    color: "#777",
  },

  kpiRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 16,
  },

  kpiCard: {
    flex: 1,
    alignItems: "center",
  },

  kpiValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#106b15",
  },

  kpiTitle: {
    fontSize: 12,
    color: "#777",
  },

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
  },

  downloadText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },

  filterSheet: {
    backgroundColor: "#fff",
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
  },

  filterItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
  },

  filterItemActive: {
    backgroundColor: "#EAF6DB",
    borderRadius: 8,
  },

  filterText: {
    fontSize: 14,
  },

  filterTextActive: {
    fontWeight: "700",
    color: "#2E7D32",
  },
});
