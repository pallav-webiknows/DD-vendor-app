import { create } from "zustand";
import { onboardApi } from "@/api";

/* ---------------- TYPES ---------------- */

export interface OnboardingStep {
  step_name: string;
  is_completed: number;
  completed_at: string | null;
  stars_earned: number;
  points: number;
}

export interface WorkingModeOption {
  id: number;
  option: string;
}

export interface WorkingMode {
  id: number;
  name: string;
  image: string;
  options: WorkingModeOption[];
}

interface AddVendorWorkingPayload {
  mode_id: number;
  option_id: number;
}

/* ---------------- STATE ---------------- */

interface OnboardingState {
  // backend truth
  steps: OnboardingStep[];
  onboardingCompleted: boolean;
  mpinSet: boolean | null;
  // step-1
  workingModes: WorkingMode[];
  selectedWorkingMode: any[];

  // loaders (VERY IMPORTANT)
  statusLoading: boolean;
  workingModeLoading: boolean;
  actionLoading: boolean;
  brandingLogo: string | null;
  brandingCompleted: boolean;
  // actions
  fetchOnboardStatus: () => Promise<void>;
  fetchAllWorkingModes: () => Promise<void>;
  getSelectedWorkingMode: () => Promise<void>;
  addVendorWorking: (payload: AddVendorWorkingPayload) => Promise<void>;
  addVendorMpin: (mpin: number) => Promise<void>;
  getVendorMpinStatus: () => Promise<void>;
  addVendorPayment: (payload: any) => Promise<void>;
  getVendorPaymentStatus: () => Promise<void>;
  addVendorBranding: (file: any) => Promise<void>;
  getVendorBrandingStatus: () => Promise<void>;

  legalDocsCompleted: boolean;

  addVendorLegalDocs: (payload: {
    pan: string;
    gstin?: string | null;
    noGstin: boolean;
    noFssai: boolean;
    needFssaiHelp: boolean;
    fssaiFile?: any;
    tradeFile?: any;
    aadhaarFile?: any;
  }) => Promise<void>;
  reset: () => void;
}

/* ---------------- STORE ---------------- */
const appendFileIfExists = (formData: FormData, key: string, file?: any) => {
  if (!file) return;

  const asset = file?.assets?.[0] || file;
  if (!asset?.uri) return;

  formData.append(key, {
    uri: asset.uri,
    name: asset.name || "document.jpg",
    type: asset.mimeType || "image/jpeg",
  } as any);
};
export const useOnboardingStore = create<OnboardingState>((set) => ({
  /* -------- DATA -------- */
  steps: [],
  onboardingCompleted: false,
  mpinSet: null,
  workingModes: [],
  selectedWorkingMode: [],
  brandingLogo: null,
  brandingCompleted: false,
  legalDocsCompleted: false,
  /* -------- LOADERS -------- */
  statusLoading: false,
  workingModeLoading: false,
  actionLoading: false,

  /* -------- API CALLS -------- */

  fetchOnboardStatus: async () => {
    try {
      set({ statusLoading: true });

      const res = await onboardApi.getOnboardStatus();

      set({
        steps: res.data.steps ?? [],
        onboardingCompleted: !!res.data.onboardingCompleted,
        statusLoading: false,
      });
    } catch (e) {
      set({ statusLoading: false });
      throw e;
    }
  },

  fetchAllWorkingModes: async () => {
    try {
      set({ workingModeLoading: true });

      const res = await onboardApi.getAllWorkingModes();

      set({
        workingModes: res.data ?? [],
        workingModeLoading: false,
      });
    } catch (e) {
      set({ workingModeLoading: false });
      throw e;
    }
  },

  getSelectedWorkingMode: async () => {
    try {
      set({ workingModeLoading: true });

      const res = await onboardApi.getSelectedWorkingMode();
      set({
        selectedWorkingMode: Array.isArray(res.data?.data) ? res.data.data : [],
        workingModeLoading: false,
      });
    } catch (e) {
      set({
        selectedWorkingMode: [],
        workingModeLoading: false,
      });
      throw e;
    }
  },

  addVendorWorking: async ({ mode_id, option_id }) => {
    try {
      set({ actionLoading: true });

      await onboardApi.add_vendor_working_mode({
        mode_id,
        option_id,
      });

      set({ actionLoading: false });
    } catch (e) {
      set({ actionLoading: false });
      throw e;
    }
  },
  getVendorMpinStatus: async () => {
    try {
      set({ statusLoading: true });
      const res = await onboardApi.get_vendor_mpin_satus();

      set({
        mpinSet: !!res.data?.is_mpin_set,
        statusLoading: false,
      });
    } catch (e) {
      set({ mpinSet: false, statusLoading: false });
      throw e;
    }
  },

  addVendorMpin: async (mpin: number) => {
    try {
      set({ actionLoading: true });

      await onboardApi.add_vendor_MPIN({ mpin });

      set({
        mpinSet: true,
        actionLoading: false,
      });
    } catch (e) {
      set({ actionLoading: false });
      throw e;
    }
  },
  /* -------- RESET -------- */
  addVendorPayment: async (payload: {
    payment_type: "bank";
    payment_details: {
      account_holder_name: string;
      account_number: string;
      ifsc_code: string;
      bank_name: string;
    };
    payout_period: string;
  }) => {
    try {
      set({ actionLoading: true });

      await onboardApi.add_vendor_payment(payload);

      set({
        actionLoading: false,
      });
    } catch (e) {
      set({ actionLoading: false });
      throw e;
    }
  },

  getVendorPaymentStatus: async () => {
    try {
      set({ statusLoading: true });

      const res = await onboardApi.get_payment_status();

      set({
        statusLoading: false,
        // optional if backend sends something like `is_payment_done`
        // paymentDone: !!res.data?.is_payment_done
      });
    } catch (e) {
      set({ statusLoading: false });
      throw e;
    }
  },
  addVendorBranding: async (file: any) => {
    try {
      set({ actionLoading: true });

      // ✅ Normalize for DocumentPicker & ImagePicker
      const asset = file?.assets?.[0] || file;

      if (!asset?.uri) {
        throw new Error("Invalid image selected");
      }

      const formData = new FormData();

      formData.append("brand_logo", {
        uri: asset.uri,
        name: asset.name || asset.fileName || "brand-logo.jpg",
        type: asset.mimeType || asset.type || "image/jpeg",
      } as any);

      console.log("📤 UPLOADING FILE:", {
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType,
      });

      const res = await onboardApi.add_vendor_branding(formData);

      set({
        brandingLogo: res.data?.brand_logo ?? asset.uri,
        brandingCompleted: true,
        actionLoading: false,
      });
    } catch (e) {
      console.log("❌ BRAND UPLOAD FAILED:", e);
      set({ actionLoading: false });
      throw e;
    }
  },

  getVendorBrandingStatus: async () => {
    try {
      set({ statusLoading: true });

      const res = await onboardApi.get_branding_status();

      set({
        brandingLogo: res.data?.brand_logo ?? null,
        brandingCompleted: !!res.data?.is_completed,
        statusLoading: false,
      });
    } catch (e) {
      set({
        brandingLogo: null,
        brandingCompleted: false,
        statusLoading: false,
      });
    }
  },

  addVendorLegalDocs: async ({
    pan,
    gstin,
    noGstin,
    noFssai,
    needFssaiHelp,
    fssaiFile,
    tradeFile,
    aadhaarFile,
  }) => {
    try {
      set({ actionLoading: true });

      const formData = new FormData();

      // -------- TEXT FIELDS --------
      formData.append("pan_number", pan);
      formData.append("no_gstin", noGstin ? "1" : "0");
      formData.append("no_fssai", noFssai ? "1" : "0");
      formData.append("need_fssai_help", needFssaiHelp ? "1" : "0");

      if (!noGstin && gstin) {
        formData.append("gstin", gstin);
      }

      // -------- FILES --------
      appendFileIfExists(formData, "food_safety_license", fssaiFile);
      appendFileIfExists(formData, "trade_license", tradeFile);
      appendFileIfExists(formData, "owner_id_proof", aadhaarFile);
      appendFileIfExists(formData, "basic_food_hygiene_cert", fssaiFile);

      await onboardApi.add_vendor_legal_docs(formData);

      set({
        legalDocsCompleted: true,
        actionLoading: false,
      });
    } catch (e) {
      console.log("❌ LEGAL DOC UPLOAD FAILED:", e);
      set({ actionLoading: false });
      throw e;
    }
  },
  reset: () =>
    set({
      steps: [],
      onboardingCompleted: false,
      workingModes: [],
      legalDocsCompleted: false,
      selectedWorkingMode: [],
      statusLoading: false,
      workingModeLoading: false,
      actionLoading: false,
      mpinSet: null,
      brandingLogo: null,
      brandingCompleted: false,
    }),
}));
