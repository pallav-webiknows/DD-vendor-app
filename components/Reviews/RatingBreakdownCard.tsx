import React from "react";
import { View, Text, StyleSheet, useWindowDimensions } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { scale, moderateScale } from "react-native-size-matters";

/* =====================================================
   TYPES
===================================================== */

type RingItem = {
  label: string;
  value: number; // 0–100
  color: string;
};

type Props = {
  title: string;
  subtitle?: string;
  date?: string;
  data: RingItem[];
};

/* =====================================================
   SAFE RING COMPONENT
===================================================== */

const Ring = ({
  radius,
  strokeWidth,
  progress,
  color,
}: {
  radius: number;
  strokeWidth: number;
  progress: number;
  color: string;
}) => {
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  /* make light background automatically */
  const lightColor = color + "25"; // adds opacity (~15%)

  return (
    <>
      {/* 🔹 Background full ring */}
      <Circle
        cx="50%"
        cy="50%"
        r={radius}
        stroke={lightColor}
        strokeWidth={strokeWidth}
        fill="transparent"
      />

      {/* 🔹 Progress ring */}
      <Circle
        cx="50%"
        cy="50%"
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="transparent"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
      />
    </>
  );
};

/* =====================================================
   MAIN COMPONENT
===================================================== */

const RatingBreakdownCard: React.FC<Props> = ({
  title,
  subtitle,
  date,
  data,
}) => {
  const { width } = useWindowDimensions();

  /* ---------------- responsive sizing ---------------- */

  const chartSize = width * 0.3; // scales on all phones
  const strokeWidth = scale(8);
  const gap = scale(20);

  const spacing = strokeWidth + scale(8);

  return (
    <View style={styles.card}>
      {/* ---------------- Header ---------------- */}
      <Text style={styles.title}>{title}</Text>

      {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      {!!date && <Text style={styles.date}>{date}</Text>}

      {/* ---------------- Chart + Legend ---------------- */}
      <View style={styles.row}>
        {/* Rings */}
        <Svg width={chartSize} height={chartSize}>
          {data.map((item, index) => {
            /* SAFE radius (never negative) */
            const radius = chartSize / 2 - strokeWidth / 2 - index * spacing;

            if (radius <= 0) return null;

            return (
              <Ring
                key={index}
                radius={radius}
                strokeWidth={strokeWidth}
                progress={item.value / 100}
                color={item.color}
              />
            );
          })}
        </Svg>

        {/* Legend */}
        <View style={[styles.legend, { marginLeft: gap }]}>
          {data.map((item, index) => (
            <LegendItem
              key={index}
              color={item.color}
              label={item.label}
              value={`${item.value}%`}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

/* =====================================================
   LEGEND
===================================================== */

const LegendItem = ({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) => (
  <View style={styles.legendRow}>
    <View style={[styles.dot, { backgroundColor: color }]} />
    <Text style={styles.legendText}>
      {label} {value}
    </Text>
  </View>
);

export default RatingBreakdownCard;

/* =====================================================
   STYLES
===================================================== */

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#F4F4F4",
    borderRadius: moderateScale(18),
    padding: scale(16),
    marginHorizontal: scale(16),
    marginVertical: scale(10),
    elevation: 4,
  },

  title: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#111",
  },

  subtitle: {
    fontSize: moderateScale(12),
    color: "#666",
    marginTop: scale(4),
  },

  date: {
    fontSize: moderateScale(11),
    color: "#999",
    marginBottom: scale(12),
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  legend: {
    flex: 1,
  },

  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: scale(10),
  },

  dot: {
    width: scale(10),
    height: scale(10),
    borderRadius: 10,
    marginRight: scale(8),
  },

  legendText: {
    fontSize: moderateScale(12),
    color: "#333",
  },
});
