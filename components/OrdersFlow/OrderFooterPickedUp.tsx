import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius, Spacing, Typography, fontStyle } from "@/theme";
import { ms } from "react-native-size-matters";

export default function OrderFooterPickedUp({
  riderName = "Boku",
  etaMinutes = 3,
  otp = "262602",
  onTrack,
  onCall,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Top Row */}
        <View style={styles.rowBetween}>
          <View style={styles.infoRow}>
            <View style={styles.avatar}>
              <Image source={require("@/assets/png/rider.png")}
            style={styles.image}
            resizeMode="contain"/>
            </View>

            <Text style={styles.title}>
              {riderName} will arrive in {etaMinutes} mins
            </Text>
          </View>

       
        </View>

        {/* Bottom Row */}
        <View style={styles.bottomRow}>
          <View>

          <Pressable onPress={onTrack}>
            <Text style={styles.link}>Track his location</Text>
          </Pressable>

          <Text style={styles.otp}>OTP: {otp}</Text>
          </View>
             <Pressable onPress={onCall} style={styles.callBtn}>
            <Ionicons name="call" size={18} color={Colors.primary} />
            <Text style={styles.callText}>Give a Call</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingVertical: Spacing.md,
  },
  card: {
    gap: Spacing.md,  
  },
image:{
width:"100%",
objectFit:"contain",
},
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius:Radius.round,
    backgroundColor: Colors.green50,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },

  title: {
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
    color: Colors.textPrimary,
    flexShrink: 1,
  },

  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor:Colors.green100,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 10,
  },

  callText: {
    color:Colors.darkGreen,
    fontFamily: fontStyle.medium,
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems:"center"
  },

  link: {
    color: Colors.primary,
    fontFamily: fontStyle.medium,
    marginBottom:Spacing.sm,
  },

  otp: {
    color: Colors.textDark,
    fontSize:Typography.body,
    fontFamily: fontStyle.semiBold,
  },
});