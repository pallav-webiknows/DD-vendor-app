import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import GradientScreen from "@/components/layout/ScreenLayout";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding.store";
import { router } from "expo-router";
import { Colors } from "@/theme";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useTranslation } from "react-i18next";
import { fs, lh } from "@/utils/scale";

export default function SelectWorkingModeScreen() {
  const { selectedWorkingMode, setActiveModeId, activeModeId } =
    useOnboardingStore();

  const { t } = useTranslation();
  const [selectedModeId, setSelectedModeId] = useState<number | null>(
    activeModeId,
  );

  const modeIds = selectedWorkingMode?.[0]?.mode_id ?? [];

  useEffect(() => {
    // Safety guard
    if (modeIds.length <= 1) {
      router.replace("/(branch)");
    }
  }, [modeIds]);

  const handleContinue = () => {
    console.log("Selected:", selectedModeId);
    if (!selectedModeId) return;
    setActiveModeId(selectedModeId);
    console.log("Store active:", useOnboardingStore.getState().activeModeId);

    router.replace("/(branch)");
  };

  const MODE_CONFIG = {
    1: {
      title: t("workingMode.restaurant.title"),
      description: t("workingMode.restaurant.description"),
      icon: "silverware-fork-knife",
    },
    3: {
      title: t("workingMode.catering.title"),
      description: t("workingMode.catering.description"),
      icon: "food-turkey",
    },
  };

  return (
    <GradientScreen>
      <View style={styles.container}>
        <Text style={styles.title}> {t("workingMode.title")}</Text>

        <Text style={styles.subtitle}>{t("workingMode.subtitle")}</Text>

        <Text style={styles.hint}>{t("workingMode.hint")}</Text>

        {modeIds.map((modeId: number) => {
          const mode = MODE_CONFIG[modeId as keyof typeof MODE_CONFIG];

          if (!mode) return null;

          return (
            <TouchableOpacity
              key={modeId}
              style={[
                styles.card,
                selectedModeId === modeId && styles.selectedCard,
              ]}
              onPress={() => setSelectedModeId(modeId)}
            >
              <MaterialCommunityIcons
                name={mode.icon as any}
                size={34}
                color={Colors.primary}
              />

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{mode.title}</Text>

                <Text style={styles.cardDescription}>{mode.description}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
        <PrimaryButton
          fullWidth
          title={t("continue")}
          disabled={!selectedModeId}
          onPress={handleContinue}
        />
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },

  title: {
    fontSize: fs(28),
    fontWeight: "700",
    color: Colors.darkGreen,
    marginBottom: 12,
  },

  subtitle: {
    fontSize: fs(15),
    color: Colors.textLight,
    lineHeight: lh(22),
    marginBottom: 35,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: "transparent",
  },

  selectedCard: {
    borderColor: Colors.green400,
    backgroundColor: Colors.green100,
    color: Colors.darkGreen,
  },

  cardContent: {
    flex: 1,
    marginLeft: 16,
  },

  cardTitle: {
    fontSize: fs(18),
    fontWeight: "700",
    color: Colors.darkGreen,
    marginBottom: 6,
  },

  cardDescription: {
    fontSize: fs(14),
    color: Colors.darkGreen,
    lineHeight: lh(20),
  },

  button: {
    marginTop: 20,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.4,
  },

  buttonText: {
    color: Colors.textDark,
    fontSize: fs(16),
    fontWeight: "700",
  },

  hint: {
    fontSize: fs(13),
    color: Colors.textLight,
    marginBottom: 24,
    fontStyle: "italic",
  },
});
