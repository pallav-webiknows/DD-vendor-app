import { Dimensions } from "react-native";

const BASE_WIDTH = 350;
const MIN_SCALE = 0.92;
const MAX_SCALE = 1.08;

const scaleTextSize = (size: number) => {
  const widthScale = Dimensions.get("window").width / BASE_WIDTH;
  const moderateWidthScale = 1 + (widthScale - 1) * 0.5;
  const boundedScale = Math.min(
    MAX_SCALE,
    Math.max(MIN_SCALE, moderateWidthScale),
  );

  return size * boundedScale;
};

export const fs = scaleTextSize;
export const lh = scaleTextSize;
