import { Colors, Typography, fontStyle } from "@/theme";
import React, { useRef } from "react";
import {
    Dimensions,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

interface OtpInputProps {
    length?: number;
    value: string[];
    onChange: (val: string[]) => void;
    inputLabel?: string
    secure?: boolean;
}

export const OtpInput = ({
    length = 6,
    value,
    onChange,
    inputLabel,
    secure,
}: OtpInputProps) => {
    const inputs = useRef<TextInput[]>([]);

    const HORIZONTAL_PADDING = 32;
    const GAP = 10;

    const availableWidth =
        width - HORIZONTAL_PADDING - GAP * (length - 1);

    const boxSize = Math.min(56, availableWidth / length);

    const handleChange = (text: string, index: number) => {
        const digit = text.replace(/[^0-9]/g, "");
        const newValue = [...value];
        newValue[index] = digit;
        onChange(newValue);

        if (digit && index < length - 1) {
            inputs.current[index + 1]?.focus();
        }
    };

    const handleBackspace = (index: number) => {
        if (value[index] === "" && index > 0) {
            inputs.current[index - 1]?.focus();
        }
    };

    return (
        <View style={styles.containerWrapper}>
            {inputLabel && (
                <Text style={styles.otpLabel}>{inputLabel}</Text>
            )}

            <View style={[styles.container, { gap: GAP }]}>
                {Array.from({ length }).map((_, index) => (
                    <TextInput
                        key={index}
                        ref={(ref) => {
                            if (ref) inputs.current[index] = ref;
                        }}
                        style={[
                            styles.input,
                            {
                                width: boxSize,
                                height: boxSize,
                            },
                        ]}
                        value={value[index] || ""}
                        onChangeText={(text) => handleChange(text, index)}
                        onKeyPress={({ nativeEvent }) => {
                            if (nativeEvent.key === "Backspace") {
                                handleBackspace(index);
                            }
                        }}
                        keyboardType="number-pad"
                        secureTextEntry={secure}
                        textContentType={secure ? "oneTimeCode" : "none"}
                        maxLength={1}
                        textAlign="center"
                        autoFocus={index === 0}
                    />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    containerWrapper: {
        alignItems: "center",
        width: "100%",

    },
    otpLabel: {
        color: Colors.textDark,
        fontFamily: fontStyle.semiBold,
        fontSize: Typography.h3,
        marginBottom: 6,
    },
    container: {
        flexDirection: "row",
        justifyContent: "center",
        marginVertical: 16,
    },
    input: {
        borderRadius: 10,
        backgroundColor: Colors.gray100,
        fontSize: Typography.h2,
        fontFamily: fontStyle.semiBold,
        color: Colors.textDark,
    },
});
