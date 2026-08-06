// constants/vendorService.ts
export const WORKING_MODE = {
  RESTAURANT: 1,
  CATERING: 3,
} as const;

export const getVendorServiceType = (modeId?: number | null) => {
  switch (modeId) {
    case WORKING_MODE.RESTAURANT:
      return "Restaurant";
    case WORKING_MODE.CATERING:
      return "Catering";
    default:
      return undefined;
  }
};
