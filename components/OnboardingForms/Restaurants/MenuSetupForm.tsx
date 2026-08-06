import React from "react";
import MenuSetupFormCR from "./MenuSetupFormCR";
import MenuSetupFormRestaurant from "./MenuSetupResturant";

type MenuSetupFormProps = {
  onSuccess: () => void;
  businessType?: string;
};

const MenuSetupForm = ({ businessType, onSuccess }: MenuSetupFormProps) => {
  if (!businessType) {
    return null;
  }

  if (businessType === "Restaurant") {
    return <MenuSetupFormRestaurant onSuccess={onSuccess} />;
  }

  if (businessType === "Restaurant_Catering") {
    return <MenuSetupFormCR onSuccess={onSuccess} />;
  }

  return null;
};

export default MenuSetupForm;
