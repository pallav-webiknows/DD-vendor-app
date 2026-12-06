import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "@/theme";
import { fs } from "@/utils/scale";

const pills = [
  { key: "business", label: "Business Information" },
  { key: "legal", label: "Legal Documentation" },
  { key: "bank", label: "Bank & Payment Setup" },
  { key: "branding", label: "Branding" },
];

export default function EditProfilePills({ active, onChange }) {
  return (
    <View style={styles.container}>
      {pills.map((pill) => {
        const selected = active === pill.key;

        return (
          <TouchableOpacity
            key={pill.key}
            style={[styles.pill, selected && styles.activePill]}
            onPress={() => onChange(pill.key)}
          >
            <Text style={[styles.text, selected && styles.activeText]}>
              {pill.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },

  pill: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
  },

  activePill: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },

  text: {
    fontSize: fs(16),
  },

  activeText: {
    color: Colors.primary,
    fontWeight: "600",
  },
});
