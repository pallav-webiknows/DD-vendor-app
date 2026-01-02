import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Pressable,
} from "react-native";
import BottomDrawer from "../ui/BottomDrawer";
import { Colors, Typography, fontStyle } from "@/theme";
import { PrimaryButton } from "@/components/common/primaryButton";
import { FloatingInput } from "@/components/common/FloatingInput";
import ImageUploadButton from "@/components/common/ImageUploadButton";
import TimeInput from "@/components/common/TimeInput";

/* ---------------- DATA ---------------- */

const FOOD_OPTIONS = [
    "Lunch",
    "Dinner",
    "Kid’s Tiffin (Lunch)",
];

type Range = {
    from: string;
    to: string;
};

const HomeChefForm = () => {
    const [selectedFood, setSelectedFood] = useState<string[]>([
        "Lunch",
        "Dinner",
    ]);
    const [image, setImage] = useState<string | null>(null);
    const [openingTime,setOpeningTime] =useState <Date | null>();

    const [ranges, setRanges] = useState<Range[]>([
        { from: "Thane", to: "Mumbai" },
    ]);

    /* ---------------- HANDLERS ---------------- */

    const toggleFood = (item: string) => {
        setSelectedFood((prev) =>
            prev.includes(item)
                ? prev.filter((f) => f !== item)
                : [...prev, item]
        );
    };

    const selectAll = () => {
        setSelectedFood(
            selectedFood.length === FOOD_OPTIONS.length
                ? []
                : FOOD_OPTIONS
        );
    };

    const updateRange = (
        index: number,
        key: "from" | "to",
        value: string
    ) => {
        setRanges((prev) =>
            prev.map((r, i) =>
                i === index ? { ...r, [key]: value } : r
            )
        );
    };

    const addMoreRange = () => {
        setRanges((prev) => [...prev, { from: "", to: "" }]);
    };

    const isFormValid =
        selectedFood.length > 0 &&
        ranges.every((r) => r.from && r.to);

    /* ---------------- UI ---------------- */

    return (
        <BottomDrawer heightPercent={0.90}>
            {/* ---------------- FOOD SELECTION ---------------- */}
            <View style={styles.container}>
                <View style={styles.formContent} >

                    <View style={styles.sectionCard}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Select Food</Text>
                            <Pressable onPress={selectAll}>
                                <Text style={styles.selectAll}>Select All</Text>
                            </Pressable>
                        </View>

                        <View style={styles.chipGrid}>
                            {FOOD_OPTIONS.map((item) => {
                                const active = selectedFood.includes(item);
                                return (
                                    <Pressable
                                        key={item}
                                        style={[
                                            styles.chip,
                                            active && styles.chipActive,
                                        ]}
                                        onPress={() => toggleFood(item)}
                                    >
                                        <Text
                                            style={[
                                                styles.chipText,
                                                active && styles.chipTextActive,
                                            ]}
                                        >
                                            {item}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </View>

                    {/* ---------------- DELIVERY RANGE ---------------- */}
                    <View style={styles.sectionCard}>
                        <Text style={styles.sectionTitle}>
                            Add your delivery Range locations
                        </Text>



                        {ranges.map((range, index) => (
                            <View key={index} >
                                <View style={styles.rangeRow}>
                                    <View style={styles.rangeInput}>
                                        <FloatingInput
                                            label="From"
                                            value={range.from}
                                            onChangeText={(v) =>
                                                updateRange(index, "from", v)
                                            }
                                        />
                                    </View>

                                    <View style={styles.rangeInput}>
                                        <FloatingInput
                                            label="To"
                                            value={range.to}
                                            onChangeText={(v) =>
                                                updateRange(index, "to", v)
                                            }
                                        />
                                    </View>
                                </View>
                            </View>
                        ))}

                        <Pressable
                            style={styles.addMoreBtn}
                            onPress={addMoreRange}
                        >
                            <Text style={styles.addMoreText}>
                                ＋ Add another delivery range
                            </Text>
                        </Pressable>
                    </View>
                    <ImageUploadButton
                        value={image}
                        onChange={setImage}
                        label="Profile Photo"
                    />
                    <TimeInput
  label="Opening Time"
  value={openingTime}
  onChange={setOpeningTime}
/>



                </View>

                {/* ---------------- CTA ---------------- */}
                <View style={styles.ctaContainer}>
                    <PrimaryButton
                        title="Continue"
                        fullWidth
                        disabled={!isFormValid}
                        onPress={() => {
                            console.log({
                                food: selectedFood,
                                ranges,
                            });
                        }}
                    />
                </View>
            </View>
        </BottomDrawer>
    );
};

export default HomeChefForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
    /* Sections */
    container: {
        flexGrow: 1,              // 👈 IMPORTANT
        justifyContent: "space-between",
    },
    formContent: {

        paddingBottom: 16,
    },
    sectionCard: {
        backgroundColor: Colors.textLight,
        borderRadius: 18,
        padding: 16,
        marginBottom: 20,

    },

    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    sectionTitle: {
        fontSize: Typography.h3,
        fontFamily: fontStyle.bold,
        color: Colors.textDark,
        marginBottom: 16,
    },

    helperText: {
        fontSize: Typography.small,
        color: Colors.gray600,
        marginTop: 6,
        marginBottom: 12,
    },

    selectAll: {
        fontSize: Typography.small,
        color: Colors.primary,
        fontFamily: fontStyle.semiBold,
    },

    /* Chips */
    chipGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        marginTop: 12,
    },

    chip: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: Colors.gray100,
    },

    chipActive: {
        backgroundColor: Colors.primary,
    },

    chipText: {
        fontSize: Typography.small,
        color: Colors.textDark,
        fontFamily: fontStyle.semiBold,
    },

    chipTextActive: {
        color: Colors.textLight,
    },


    rangeRow: {
        flexDirection: "row",
        gap: 12,
    },

    rangeInput: {
        flex: 1,
    },

    addMoreBtn: {
        marginTop: 4,
        alignSelf: "flex-start",
    },

    addMoreText: {
        fontSize: Typography.small,
        color: Colors.primary,
        fontFamily: fontStyle.semiBold,
    },

    /* CTA */
    ctaContainer: {
        paddingTop: 12,
        paddingBottom: 8,
        borderTopWidth: 1.5,
        borderColor: Colors.gray300,
    },
});
