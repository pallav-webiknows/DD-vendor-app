import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
} from "react-native";

import { FontAwesome6, Ionicons } from "@expo/vector-icons";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { BarChart, LineChart } from "react-native-chart-kit";
import { Colors, fontStyle, Typography } from "@/theme";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";
import * as FileSystem from "expo-file-system";
import dayjs from "dayjs";
import DateRangePicker from "@/components/common/DateRangePicker";

/* ------------------ CONSTANTS ------------------ */
const METRICS = [
  {
    key: "sales",
    title: "Sales",
    icon: "📊",
  },

  {
    key: "orders",
    title: "Orders",
    icon: "📦",
  },

  {
    key: "revenue",
    title: "Revenue",
    icon: "💰",
  },

  {
    key: "issues",
    title: "Issues",
    icon: "⚠️",
  },
];

const screenWidth = Dimensions.get("window").width;

const random = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1) + min);

const createDataset = (type: string, size: number) => {
  switch (type) {
    case "sales":
      return Array.from({ length: size }, () => random(300, 1200));

    case "orders":
      return Array.from({ length: size }, () => random(40, 300));

    case "revenue":
      return Array.from({ length: size }, () => random(5000, 25000));

    default:
      return [];
  }
};
/* ------------------ SCREEN ------------------ */

export default function InsightsScreen() {
  const [cardWidth, setCardWidth] = useState(screenWidth - 60);

  const [activeMetric, setActiveMetric] = useState("sales");

  const [activeFilter, setActiveFilter] = useState("Last 7 Days");

  const [showDatePicker, setShowDatePicker] = useState(false);

  const [startDate, setStartDate] = useState(
    dayjs().subtract(6, "day").toDate(),
  );

  const [endDate, setEndDate] = useState(new Date());

  const labels = useMemo(() => {
    const days = dayjs(endDate).diff(startDate, "day") + 1;

    if (days <= 7) {
      return Array.from({ length: days }, (_, i) =>
        dayjs(startDate).add(i, "day").format("DD"),
      );
    }

    if (days <= 30) {
      return ["W1", "W2", "W3", "W4"];
    }

    return ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  }, [startDate, endDate]);
  /* ------------------ DATA ------------------ */

  const random = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1) + min);

  const chartData = useMemo(() => {
    if (activeMetric === "issues") {
      return {
        bad: [4, 6, 5, 7, 4, 5],
        delayed: [2, 4, 3, 4, 2, 3],
        poor: [1, 2, 1, 3, 2, 2],
        rejected: [2, 1, 2, 1, 1, 1],
      };
    }

    return createDataset(activeMetric, labels.length);
  }, [activeMetric, labels.length]);
  /* ------------------ KPI SAFE ------------------ */

  const safeArray = Array.isArray(chartData) ? chartData : [];

  const total = safeArray.reduce((a, b) => a + b, 0);

  const highest = safeArray.length > 0 ? Math.max(...safeArray) : 0;

  const lowest = safeArray.length > 0 ? Math.min(...safeArray) : 0;

  const average =
    safeArray.length > 0 ? Math.round(total / safeArray.length) : 0;

  /* ------------------ EXPORT PDF ------------------ */

  const generatePDF = async () => {
    try {
      let rows = "";

      if (Array.isArray(chartData)) {
        rows = labels
          .map(
            (label, i) => `
          <tr><td>${label}</td><td>${chartData[i]}</td></tr>`,
          )
          .join("");
      } else {
        rows = labels
          .map(
            (label, i) => `
          <tr>
            <td>${label}</td>
            <td>${chartData.bad[i]}</td>
            <td>${chartData.delayed[i]}</td>
            <td>${chartData.poor[i]}</td>
            <td>${chartData.rejected[i]}</td>
          </tr>`,
          )
          .join("");
      }

      const html = `
        <html>
          <body>
            <h2>${activeMetric} Report</h2>
            <p>Filter: ${activeFilter}</p>
            <p>Date: ${startDate.toDateString()} - ${endDate.toDateString()}</p>

            <table border="1" cellpadding="6">
              <tr>
                <th>Label</th>
                ${
                  Array.isArray(chartData)
                    ? "<th>Value</th>"
                    : "<th>Bad</th><th>Delayed</th><th>Poor</th><th>Rejected</th>"
                }
              </tr>
              ${rows}
            </table>
          </body>
        </html>
      `;

      const file = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(file.uri);
    } catch (e) {
      console.log("PDF error:", e);
    }
  };

  /* ------------------ EXPORT EXCEL ------------------ */

  const generateExcel = async () => {
    try {
      let data: any[] = [];

      if (Array.isArray(chartData)) {
        data = labels.map((label, i) => ({
          Label: label,
          Value: chartData[i],
        }));
      } else {
        data = labels.map((label, i) => ({
          Label: label,
          Bad: chartData.bad[i],
          Delayed: chartData.delayed[i],
          Poor: chartData.poor[i],
          Rejected: chartData.rejected[i],
        }));
      }

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(wb, ws, "Insights");

      const wbout = XLSX.write(wb, {
        type: "base64",
        bookType: "xlsx",
      });

      const uri = FileSystem.documentDirectory + `insights-${Date.now()}.xlsx`;

      await FileSystem.writeAsStringAsync(uri, wbout, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(uri);
    } catch (e) {
      console.log("Excel error:", e);
    }
  };

  /* ------------------ UI ------------------ */

  return (
    <GradientScreen>
      <CommonHeader title="Insights" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingBottom: 80,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* METRICS */}
        <View style={styles.metricGrid}>
          {METRICS.map((item) => (
            <MetricCard
              key={item.key}
              title={item.title}
              active={activeMetric === item.key}
              onPress={() => setActiveMetric(item.key)}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.filterCard}
          onPress={() => setShowDatePicker(true)}
        >
          <View>
            <Text
              style={{
                color: "#888",
                fontSize: 12,
              }}
            >
              Date Range
            </Text>

            <Text
              style={{
                fontWeight: "700",
                marginTop: 4,
              }}
            >
              {activeFilter}
            </Text>
          </View>

          <Text
            style={{
              color: Colors.darkGreen,
              fontWeight: "600",
            }}
          >
            {dayjs(startDate).format("DD MMM")}
            {" → "}
            {dayjs(endDate).format("DD MMM")}
          </Text>
        </TouchableOpacity>
        <View
          style={styles.card}
          onLayout={(e) => setCardWidth(e.nativeEvent.layout.width - 30)}
        >
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>{activeMetric}</Text>
              <Text style={styles.cardSubtitle}>Filter: {activeFilter}</Text>
            </View>

            <TouchableOpacity onPress={() => setShowDatePicker(true)}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Ionicons name="options-outline" size={18} />

                <Text>
                  {activeFilter === "custom" ? "Custom" : activeFilter}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* KPI */}
          {activeMetric !== "issues" && (
            <View style={styles.statsGrid}>
              <StatCard title="Total" value={total} />

              <StatCard title="Highest" value={highest} />

              <StatCard title="Average" value={average} />

              <StatCard title="Lowest" value={lowest} />
            </View>
          )}

          {/* CHART */}
          {activeMetric !== "issues" ? (
            <BarChart
              data={{ labels, datasets: [{ data: safeArray }] }}
              width={Math.max(cardWidth, screenWidth - 50)}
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
              width={Math.max(cardWidth, screenWidth - 50)}
              height={280}
              chartConfig={chartConfig}
              bezier
            />
          )}
        </View>

        {/* DOWNLOAD */}
        <View style={{ flexDirection: "row", gap: 18, marginTop: 40 }}>
          <TouchableOpacity
            style={[styles.downloadBtn, { backgroundColor: "#378dff" }]}
            onPress={generateExcel}
          >
            <Text style={styles.downloadText}>
              Excel{" "}
              <FontAwesome6
                name="file-arrow-down"
                size={20}
                color={Colors.textLight}
              />
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.downloadBtn} onPress={generatePDF}>
            <Text style={styles.downloadText}>
              PDF{" "}
              <FontAwesome6
                name="file-arrow-down"
                size={20}
                color={Colors.textLight}
              />
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
        <Modal
          visible={showDatePicker}
          transparent
          animationType="slide"
          statusBarTranslucent
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => setShowDatePicker(false)}
            />

            <View style={styles.bottomSheet}>
              <View style={styles.sheetHandle} />

              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>Select Date Range</Text>

                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                  <Ionicons name="close" size={24} />
                </TouchableOpacity>
              </View>

              <DateRangePicker
                onApply={({ startDate, endDate, preset }) => {
                  setStartDate(new Date(startDate));

                  setEndDate(new Date(endDate));

                  setActiveFilter(preset || "Custom");

                  setShowDatePicker(false);
                }}
              />
            </View>
          </View>
        </Modal>
      </ScrollView>
    </GradientScreen>
  );
}

/* ---------------- COMPONENTS ---------------- */

const MetricCard = ({ title, active, onPress }: any) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.metricCard, active && styles.metricCardActive]}
  >
    <Text style={[styles.metricTitle, active]}>{title}</Text>
  </TouchableOpacity>
);

const StatCard = ({ title, value }: any) => (
  <View style={styles.statCard}>
    <Text style={styles.statTitle}>{title}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

/* ---------------- CONFIG ---------------- */

const chartConfig = {
  backgroundColor: "#fff",
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",

  decimalPlaces: 0,

  color: (opacity = 1) => `rgba(46,125,50,${opacity})`,

  labelColor: () => "#666",

  fillShadowGradient: "#9cef78",

  fillShadowGradientOpacity: 0.5,

  propsForBackgroundLines: {
    stroke: "#ffffff",
  },

  propsForLabels: {
    fontSize: 12,
  },

  barPercentage: 0.6,
};
/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16 },

  dateRow: {
    flexDirection: "row",
    marginTop: 12,
  },

  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },
  card: {
    backgroundColor: "#fff",

    marginTop: 20,

    borderRadius: 24,

    paddingVertical: 20,

    paddingHorizontal: 10,

    shadowColor: "#000",

    shadowOpacity: 0.08,

    shadowRadius: 12,

    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  cardTitle: { fontSize: 17, fontWeight: "700" },

  cardSubtitle: { fontSize: 12, color: "#777" },

  kpiRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 16,
  },

  kpiCard: { flex: 1, alignItems: "center" },

  kpiValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#106b15",
  },

  kpiTitle: { fontSize: 12, color: "#777" },

  downloadBtn: {
    flex: 1,
    backgroundColor: "#63BE3B",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  downloadText: {
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
    color: Colors.textLight,
  },

  filterSheet: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  filterTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  filterItem: { paddingVertical: 14 },
  filterItemActive: {
    backgroundColor: "#EAF6DB",
    borderRadius: 8,
  },
  filterText: { fontSize: 14 },
  filterTextActive: {
    fontWeight: "700",
    color: "#2E7D32",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },

  bottomSheet: {
    backgroundColor: "#fff",

    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,

    maxHeight: "92%",

    paddingTop: 10,
  },

  sheetHandle: {
    width: 50,
    height: 5,

    backgroundColor: "#DDD",

    borderRadius: 50,

    alignSelf: "center",

    marginBottom: 14,
  },

  sheetHeader: {
    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    paddingHorizontal: 18,

    paddingBottom: 14,

    borderBottomWidth: 1,

    borderBottomColor: "#EEE",
  },

  sheetTitle: {
    fontSize: 18,
    fontWeight: "700",
  },

  summaryCard: {
    backgroundColor: "#1B5E20",
    borderRadius: 22,
    padding: 20,
    marginTop: 18,
  },

  summaryLabel: {
    color: "#C8E6C9",
    fontSize: 13,
  },

  summaryValue: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
    marginVertical: 6,
  },

  summaryGrowth: {
    color: "#E8F5E9",
    fontWeight: "600",
  },
  metricCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.primary,
  },

  metricCardActive: {
    backgroundColor: Colors.green300,
    borderWidth: 1.2,
    borderColor: Colors.darkGreen,
  },

  metricTitle: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginVertical: 10,
  },

  statCard: {
    width: "48%",
    backgroundColor: "#F7F8FA",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.gray100,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statTitle: {
    fontFamily: fontStyle.semiBold,
    color: Colors.darkGreen,
  },
  filterCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },
});
