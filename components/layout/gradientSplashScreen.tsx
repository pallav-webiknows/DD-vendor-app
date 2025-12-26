// GradientSplashScreen.tsx
import React, { useEffect } from 'react';
import {  Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function GradientSplashScreen({ onFinish }: { onFinish: () => void }) {
    useEffect(() => {
        const timeout = setTimeout(() => {
            onFinish();
        }, 2500); // how long to show custom splash
        return () => clearTimeout(timeout);
    }, [onFinish]);

    return (
        <LinearGradient
            colors={["#64bc3e", "#dafbcbff", "#FFFFFF"]}
            locations={[0, 0.6, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.container}
        >
            <Image
                source={require('../../assets/images/splash-icon-dark.png')}
                style={styles.logo}
                resizeMode="contain"
            />
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    logo: {
        width: 300,
        height: 300
    }
});
