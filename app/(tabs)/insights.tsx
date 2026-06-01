import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,

} from "react-native";

import { FontAwesome6, Ionicons } from "@expo/vector-icons";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import FilterBottomSheet from "@/components/OrdersFlow/FilterBottomSheet";
import type {
  FilterBottomSheetRef,
} from "@/components/OrdersFlow/FilterBottomSheet";
import { BarChart, LineChart } from "react-native-chart-kit";
import { Colors, fontStyle, Typography } from "@/theme";

import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";
import * as FileSystem from "expo-file-system";

/* ------------------ CONSTANTS ------------------ */

const FILTERS = [
    {
      label: "Daily",
      value: "daily",
    },
    {
      label: "Weekly",
      value: "weekly",
    },
    {
      label: "Monthly",
      value: "monthly",
    },
  ];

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
  const [cardWidth, setCardWidth] = useState(0);

  const [startDate] = useState(new Date());
  const [endDate] = useState(new Date());
 const filterSheetRef =
  useRef<FilterBottomSheetRef>(null);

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

  /* ------------------ DATA ------------------ */

  const generateData = (metric: string) => {
    if (metric === "Sale Overview")
      return [220, 260, 300, 340, 380, 420].slice(0, labels.length);

    if (metric === "No. of Orders")
      return [120, 150, 180, 200, 220, 240].slice(0, labels.length);

    if (metric === "Revenue / Order Value")
      return [320, 410, 390, 520, 610, 720].slice(0, labels.length);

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
  }, [activeMetric, labels]);

  /* ------------------ KPI SAFE ------------------ */

  const safeArray = Array.isArray(chartData) ? chartData : [];
  const total = safeArray.reduce((a, b) => a + b, 0);
  const highest = safeArray.length ? Math.max(...safeArray) : 0;
  const lowest = safeArray.length ? Math.min(...safeArray) : 0;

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
                ${Array.isArray(chartData)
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

        {/* DATE */}
        <View style={styles.dateRow}>
          <Text>{startDate.toDateString()}</Text>
          <Text style={{ marginHorizontal: 8 }}>→</Text>
          <Text>{endDate.toDateString()}</Text>
        </View>

        {/* CARD */}
        <View
          style={styles.card}
          onLayout={(e) => setCardWidth(e.nativeEvent.layout.width - 30)}
        >
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>{activeMetric}</Text>
              <Text style={styles.cardSubtitle}>Filter: {activeFilter}</Text>
            </View>

            <TouchableOpacity onPress={() =>
  filterSheetRef.current?.open()
}>
              <Ionicons name="options-outline" size={22} />
            </TouchableOpacity>
          </View>

          {/* KPI */}
          {activeMetric !== "Bad Orders" && (
            <View style={styles.kpiRow}>
              <KPI title="Total" value={total} />
              <KPI title="Highest" value={highest} />
              <KPI title="Lowest" value={lowest} />
            </View>
          )}

          {/* CHART */}
          {activeMetric !== "Bad Orders" ? (
            <BarChart
              data={{ labels, datasets: [{ data: safeArray }] }}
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
        <View style={{ flexDirection: "row", gap: 18, marginTop: 40 }}>


          <TouchableOpacity
            style={[styles.downloadBtn, { backgroundColor: "#378dff" }]}
            onPress={generateExcel}
          >
            <Text style={styles.downloadText}>Excel  <FontAwesome6 name="file-arrow-down" size={20} color={Colors.textLight} /></Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.downloadBtn} onPress={generatePDF}>
            <Text style={styles.downloadText}>
              PDF <FontAwesome6 name="file-arrow-down" size={20} color={Colors.textLight} />
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

<FilterBottomSheet
  ref={filterSheetRef}
  title="Analytics Filter"
  type="single"
  snapPoints={["60"]}
  options={FILTERS}
  selected={activeFilter}
  onSelect={(value) => {
    setActiveFilter(value);
  }}
/>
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

/* ---------------- CONFIG ---------------- */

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

  metricTextActive: { color: "#102A00" },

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

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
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
});
