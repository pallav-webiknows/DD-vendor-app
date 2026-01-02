// GradientSplashScreen.tsx
import React from 'react';
import { Image, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, fontStyle, Typography } from '@/theme';

export default function OfflineScreen() {
    return (
        <LinearGradient
            colors={["#64bc3e", "#dafbcbff", "#FFFFFF"]}
            locations={[0, 0.6, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.container}
        >
            <Image
                source={require('../../assets/png/offlinelogo.png')}
                style={styles.logo}
                resizeMode="contain"
            />
            <Text allowFontScaling={false} style={styles.title}>Whoops!</Text>
            <Text allowFontScaling={false} style={styles.message}>Slow or no internet connection.</Text>
            {/* <Text allowFontScaling={false} style={styles.message}>
                Please check your connection and try again.
            </Text> */}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    logo: {
        width: 300,
        height: 300
    },
    title: {
        fontSize: 48,
        fontWeight: "600",
        color: Colors.darkGreen,
        marginTop: 20,
    },
    message: {
        fontSize:Typography.h1,
        color: Colors.textDark,
        textAlign: "center",
        fontFamily:fontStyle.regular,
        marginTop: 5,
    },

});
