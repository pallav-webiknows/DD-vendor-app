import { View, Text } from "react-native";
import React, { useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import EditProfilePills from "@/components/Profile/EditProfilePills";

const EditProfile = () => {
  const [activeTab, setActiveTab] = useState("business");

  return (
    <GradientScreen>
      <CommonHeader title="Edit Profile" />

      <EditProfilePills active={activeTab} onChange={setActiveTab} />
    </GradientScreen>
  );
};

export default EditProfile;
