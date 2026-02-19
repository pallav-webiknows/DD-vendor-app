import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { BarChart, LineChart } from "react-native-chart-kit";
import { Colors } from "@/theme";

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
  /* ------------------ DYNAMIC LABELS ------------------ */

  const labels = useMemo(() => {
    switch (activeFilter) {
      case "Daily":
        return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      case "Weekly":
        return ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"];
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

  /* ------------------ DUMMY DATA GENERATOR ------------------ */

  const generateData = (multiplier = 1) =>
    labels.map(() =>
      Math.floor(Math.random() * 100 * multiplier + 40 * multiplier),
    );

  const chartData = useMemo(() => {
    if (activeMetric === "Bad Orders") {
      return {
        bad: generateData(0.2),
        delayed: generateData(0.3),
        poor: generateData(0.1),
        rejected: generateData(0.15),
      };
    }

    const multiplier =
      activeMetric === "Revenue / Order Value"
        ? 3
        : activeMetric === "No. of Orders"
          ? 1
          : 2;

    return generateData(multiplier);
  }, [activeMetric, activeFilter]);

  /* ------------------ KPI SUMMARY ------------------ */

  const total = Array.isArray(chartData)
    ? chartData.reduce((a, b) => a + b, 0)
    : 0;

  /* ------------------ RENDER ------------------ */

  return (
    <GradientScreen>
      <CommonHeader title="Insights" />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* ---------------- METRIC TABS ---------------- */}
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
          Comparison based on {activeFilter.toLowerCase()} data.
        </Text>

        {/* ---------------- CARD ---------------- */}
        <View
          style={styles.card}
          onLayout={(event) => {
            const { width } = event.nativeEvent.layout;
            setCardWidth(width - 32); // subtract card padding
          }}
        >
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>{activeMetric}</Text>
              <Text style={styles.cardSubtitle}>Filter: {activeFilter}</Text>
            </View>

            <TouchableOpacity onPress={() => setShowFilter(true)}>
              <Ionicons name="options-outline" size={22} color="#333" />
            </TouchableOpacity>
          </View>

          {/* ---------------- KPI ROW ---------------- */}
          {activeMetric !== "Bad Orders" && (
            <View style={styles.kpiRow}>
              <KPI title="Total" value={total} />
              <KPI title="Highest" value={Math.max(...chartData)} />
              <KPI title="Lowest" value={Math.min(...chartData)} />
            </View>
          )}

          {/* ---------------- CHART ---------------- */}
          {activeMetric !== "Bad Orders" ? (
            <BarChart
              data={{
                labels,
                datasets: [{ data: chartData }],
              }}
              width={cardWidth > 0 ? cardWidth : 0}
              height={260}
              fromZero
              chartConfig={chartConfig}
              style={styles.chart}
            />
          ) : (
            <LineChart
              data={{
                labels,
                datasets: [
                  {
                    data: chartData.bad,
                    color: () => "#5cb3ff",
                    strokeWidth: 2,
                  },
                  {
                    data: chartData.delayed,
                    color: () => "#37d63f",
                    strokeWidth: 2,
                  },
                  {
                    data: chartData.poor,
                    color: () => "#ffa334",
                    strokeWidth: 2,
                  },
                  {
                    data: chartData.rejected,
                    color: () => "#ff4e4b",
                    strokeWidth: 2,
                  },
                ],
                legend: ["Bad", "Delayed", "Poor", "Rejected"],
              }}
              width={cardWidth > 0 ? cardWidth : 0}
              height={280}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          )}
        </View>

        <Text style={styles.downloadHint}>
          Download PDF for better understanding
        </Text>

        <TouchableOpacity style={styles.downloadBtn}>
          <Text style={styles.downloadText}>Download PDF</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ---------------- FILTER MODAL ---------------- */}
      <Modal visible={showFilter} transparent animationType="fade">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowFilter(false)}
        >
          <View style={styles.filterSheet}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 60 }}
            >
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
            </ScrollView>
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
  backgroundColor: "#ffffff",
  backgroundGradientFrom: "#ffffff",
  backgroundGradientTo: "#ffffff",
  decimalPlaces: 0,
  color: () => "#21ca21ea",
  labelColor: () => "#666",
  propsForBackgroundLines: {
    stroke: "#E8F5E9",
  },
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
    backgroundColor: "rgba(255, 255, 255, 0.12)",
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
    backgroundColor: "#FFFFFF",
    marginTop: 20,
    borderRadius: 18,
    padding: 14,
    elevation: 3,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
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
    marginBottom: 16,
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

  chart: {},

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
  },

  filterItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
  },

  filterItemActive: {
    backgroundColor: "#EAF6DB",
    borderRadius: 8,
    // paddingHorizontal: 12,
  },

  filterText: {
    fontSize: 14,
  },

  filterTextActive: {
    fontWeight: "700",
    color: "#2E7D32",
  },
});
