import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Modal } from "react-native";

import { Colors, Typography, Spacing, fontStyle } from "@/theme";

import { PrimaryButton } from "../../common/primaryButton";
import { cateringApi } from "@/api/catering.api";
import ImageUploadButton from "@/components/common/ImageUploadButton";
import Divider from "@/components/common/Divider";
import { FloatingInput } from "@/components/common/FloatingInput";
import { Ionicons } from "@expo/vector-icons";

const MarkOrderDelivered = ({ eventId, orderId, branchId, orderData }: any) => {
    const [isModalVisible, setIsModalVisible] = React.useState(false);
    const [paymentMethod, setPaymentMethod] = React.useState("upi");
    const [billImage, setBillImage] = React.useState<any>(null);
    const [note, setNote] = React.useState("");
    const [loading, setLoading] = React.useState(false);

    const amount = orderData?.afterDelivery || 0;
    const handleSubmit = async () => {
        try {
            setLoading(true);

            const formData = new FormData();

            formData.append("order_id", String(orderId));
            formData.append("event_id", String(eventId));
            formData.append("branch_id", String(branchId));
            formData.append("status", "delivered");

            // ✅ if remaining amount exists → mark paid
            formData.append(
                "is_remaining_amount_paid",
                amount >= 0 ? "1" : "0"
            );

            // ✅ combine payment + note (clean)
            formData.append(
                "note",note || ""
            );

            if (billImage) {
             formData.append("catering_bill_image", {
  uri: billImage.uri,
  name: billImage.fileName || "bill.jpg",
  type: billImage.type || "image/jpeg",
} as any);
            }
console.log("FORM DATA:", formData);
            const res = await cateringApi.updateStatus(formData);

            console.log("SUCCESS:", res);

            setIsModalVisible(false);

        } catch (err: any) {
            console.log("FULL ERROR:", err);
console.log("RESPONSE:", err?.response);
console.log("REQUEST:", err?.request);
console.log("MESSAGE:", err?.message);
        } finally {
            setLoading(false);
        }
    };
    const closeModal = () => {
        setIsModalVisible(false);
        setPaymentMethod("upi");
        setBillImage(null);
        setNote("");
    };
    return (
        <View style={styles.container}>
            {/* HEADER */}
            <View style={styles.header}>
                <Text style={styles.subtitle}>Mark this order as delivered!</Text>
            </View>

            <PrimaryButton
                fullWidth
                title="Mark Order Delivered"
                onPress={() => setIsModalVisible(true)}
            />

            <Modal
                visible={isModalVisible}
                transparent
                animationType="slide"
                onRequestClose={closeModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        {/* Header */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Complete Catering Order Delivery</Text>
                            <TouchableOpacity onPress={closeModal}>
                                <Ionicons name="close" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        {/* Amount */}
                        <Text style={styles.label}>Amount</Text>
                        <FloatingInput
                            value={`₹ ${String(amount)}`}
                            label="Remaining Amount"
                            editable={false}
                        />
                        {/* Payment */}
                        <Text style={styles.label}>Note</Text>
                        <FloatingInput
                            value={note}
                            onChange={setNote}
                            label="Optional note"
                        />
                        <Divider />
                        <View style={{ marginTop: 10 }}>
                            <Text style={styles.label}>Supporting Document</Text>
                            <View
                                style={{
                                    width: 100,
                                    height: 100,
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <ImageUploadButton
                                    label="Document"
                                    value={billImage}
                                    onChange={(file) => setBillImage(file)}
                                />
                            </View>
                        </View>
                        {billImage ? (
                            <TouchableOpacity onPress={() => setBillImage(null)}>
                                <Text style={{ color: Colors.primary }}>Change Image</Text>
                            </TouchableOpacity>
                        ) : null}
                        {/* Buttons */}
                        <View style={styles.buttonRow}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={closeModal}>
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.submitBtn,
                                    (loading) && { opacity: 0.5 },
                                ]}
                                disabled={loading}
                                onPress={() => handleSubmit()}
                            >
                                <Text style={{ color: "#fff" }}>
                                    {loading ? "Submitting..." : "Submit"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

export default MarkOrderDelivered;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: Spacing.md,
        padding: Spacing.lg,
        borderRadius: 12,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
    },

    /* ================= HEADER ================= */
    header: {
        marginBottom: Spacing.lg,
        textAlign: "center",
    },

    subtitle: {
        fontSize: Typography.small,
        fontFamily: fontStyle.semiBold,
        color: Colors.gray500,
    },

    /* ================= ACTIONS ================= */
    actions: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.md,
    },

    rejectBtn: {
        flex: 1,
        paddingVertical: Spacing.sm,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.brandRed,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#ffecec",
    },

    rejectText: {
        fontSize: Typography.body,
        fontFamily: fontStyle.medium,
        color: Colors.brandRed,
    },

    pressed: {
        opacity: 0.6,
    },

    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
        padding: 20,
    },

    modalCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
    },

    modalTitle: {
        fontSize: 18,
        fontFamily: fontStyle.bold,
        marginBottom: 16,
    },

    label: {
        fontSize: 14,
        fontFamily: fontStyle.regular,
        marginBottom: 8,
    },

    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        padding: 10,
        marginBottom: 16,
    },

    paymentRow: {
        flexDirection: "row",
        marginBottom: 20,
    },

    paymentBtn: {
        flex: 1,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#ddd",
        marginHorizontal: 4,
        alignItems: "center",
    },

    paymentActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },

    paymentText: {
        fontSize: 13,
    },

    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },

    infoBox: {
        backgroundColor: Colors.lightBackground,
        padding: 10,
        borderRadius: 10,
        marginBottom: 16,
    },

    infoText: {
        fontFamily: fontStyle.semiBold,
        fontSize: 14,
    },

    infoSubText: {
        color: "#666",
        fontSize: 12,
        marginTop: 2,
    },

    buttonRow: {
        flexDirection: "row",
        marginTop: 20,
    },

    cancelBtn: {
        flex: 1,
        backgroundColor: "#E5E7EB",
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
        marginRight: 6,
    },

    cancelText: {
        color: "#111",
        fontWeight: "500",
    },

    submitBtn: {
        flex: 1,
        backgroundColor: Colors.primary,
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
        marginLeft: 6,
    },
});
