import { create } from "zustand";
import { onboardApi } from "@/api";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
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
export type VendorBranch = {
  id?: number;
  branch_name: string;
  address: string;
  latitude: string;
  longitude: string;
};
interface OnboardingState {
  // backend truth
  steps: OnboardingStep[];
  onboardingCompleted: boolean;
  mpinSet: boolean | null;
  // step-1
  workingModes: WorkingMode[];
  selectedWorkingMode: any[];
  menuSetupCompleted: boolean;
  activeModeId: number | null;
  // loaders (VERY IMPORTANT)
  statusLoading: boolean;
  workingModeLoading: boolean;
  actionLoading: boolean;
  brandingLogo: string | null;
  brandingCompleted: boolean;
  selectedWorkingModeLoading: boolean;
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
  uploadBranchCsv: (file: any, branchCount: number) => Promise<void>;
  uploadBranchExcel: (file: any, branchCount: number) => Promise<void>;
  addVendorBusinessInfo: (payload: FormData) => Promise<void>;
  getVendorBusinessInfo: () => Promise<any>;
  branches: VendorBranch[];
  addVendorBranches: (branches: VendorBranch[]) => Promise<void>;
  getVendorBranches: () => Promise<void>;
  deleteVendorWorkingMode: (id: number) => Promise<void>;
  legalDocsCompleted: boolean;

  addVendorLegalDocs: (payload: {
    pan: string;
    gstin?: string;
    noGstin: boolean;
    noFssai: boolean;
    needFssaiHelp: boolean;
    fssaiFile?: any;
    hygieneFile?: any;
    tradeFile?: any;
    aadhaarFile?: any;
  }) => Promise<void>;

  addVendorMenuSetup: (payload: FormData) => Promise<void>;
  getVendorMenuSetupStatus: () => Promise<void>;
  setActiveModeId: (id: number | null) => void;
  reset: () => void;
}

/* ---------------- STORE ---------------- */
const appendFileIfExists = (formData: FormData, key: string, file?: any) => {
  if (!file) return;

  const asset = file?.assets?.[0] || file;
  if (!asset?.uri) return;

  formData.append(key, {
    uri: asset.uri,
    name: asset.name || asset.fileName || "document.jpg",
    type: asset.mimeType || asset.type || "application/octet-stream",
  } as any);
};

const appendMultipleFiles = (
  formData: FormData,
  key: string,
  files?: any[],
) => {
  if (!files?.length) return;

  files.forEach((file) => {
    const asset = file?.assets?.[0] ?? file;

    if (!asset?.uri) return;

    formData.append(key, {
      uri: asset.uri,
      name: asset.fileName || asset.name || "image.jpg",
      type: asset.type || asset.mimeType || "image/jpeg",
    } as any);
  });
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      /* -------- DATA -------- */
      steps: [],
      branches: [],
      onboardingCompleted: false,
      mpinSet: null,
      workingModes: [],
      selectedWorkingMode: [],
      brandingLogo: null,
      brandingCompleted: false,
      legalDocsCompleted: false,
      menuSetupCompleted: false,
      activeModeId: null,
      setActiveModeId: (id) => set({ activeModeId: id }),
      /* -------- LOADERS -------- */
      statusLoading: false,
      workingModeLoading: false,
      actionLoading: false,
      selectedWorkingModeLoading: false,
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
          set({ selectedWorkingModeLoading: true });

          const modes =
            (await onboardApi.getSelectedWorkingMode()).data?.data ?? [];

          const availableModeIds = modes?.[0]?.mode_id ?? [];

          const currentMode = get().activeModeId;

          let nextActiveMode = currentMode;

          // Only auto-select if there's exactly one mode
          if (availableModeIds.length === 1) {
            nextActiveMode = availableModeIds[0];
          }
          // If current selection is no longer available, choose first available
          else if (
            currentMode !== null &&
            !availableModeIds.includes(currentMode)
          ) {
            nextActiveMode = availableModeIds[0] ?? null;
          }

          set({
            selectedWorkingMode: modes,
            activeModeId: nextActiveMode,
            selectedWorkingModeLoading: false,
          });
        } catch (e) {
          set({
            selectedWorkingMode: [],
            selectedWorkingModeLoading: false,
          });

          throw e;
        }
      },

      addVendorWorking: async ({ mode_id, option_id }) => {
        try {
          set({ actionLoading: true });

          const res = await onboardApi.add_vendor_working_mode({
            mode_id,
            option_id,
          });
          set({ actionLoading: false });
          return res.data;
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

          const res = await onboardApi.add_vendor_MPIN({ mpin });

          set({
            mpinSet: true,
            actionLoading: false,
          });
          return res.data;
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

          const res = await onboardApi.add_vendor_payment(payload);

          set({
            actionLoading: false,
          });
          return res.data;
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

          // Normalize asset - handle both single asset and assets[0]
          const asset = Array.isArray(file?.assets) ? file.assets[0] : file;

          if (!asset?.uri) {
            throw new Error("Invalid image selected");
          }

          const formData = new FormData();

          // Critical: Ensure all three properties for Multer compatibility
          formData.append("brand_logo", {
            uri: asset.uri,
            name:
              asset.fileName || asset.name || `brand-logo-${Date.now()}.jpg`,
            type: asset.mimeType || asset.type || "image/jpeg",
          } as any);

          // Use uploadApi for proper handling
          const res = await onboardApi.add_vendor_branding(formData);

          set({
            brandingLogo: res.data?.logoUrl ?? asset.uri,
            brandingCompleted: true,
            actionLoading: false,
          });
          return res.data;
        } catch (e) {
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
        hygieneFile,
        tradeFile,
        aadhaarFile,
      }) => {
        try {
          set({ actionLoading: true });

          const formData = new FormData();

          formData.append("pan_number", pan);
          formData.append("no_gstin", noGstin ? "1" : "0");
          formData.append("no_fssai", noFssai ? "1" : "0");
          formData.append("need_help", needFssaiHelp ? "1" : "0");

          if (!noGstin && gstin) {
            formData.append("gstin", gstin);
          }

          if (!noFssai) {
            appendFileIfExists(formData, "food_safety_license", fssaiFile);
          }

          appendFileIfExists(formData, "trade_license", tradeFile);
          appendFileIfExists(formData, "owner_id_proof", aadhaarFile);
          appendFileIfExists(formData, "basic_food_hygiene_cert", hygieneFile);

          const res = await onboardApi.add_vendor_legal_docs(formData);

          set({ legalDocsCompleted: true, actionLoading: false });
          return res.data;
        } catch (e) {
          set({ actionLoading: false });
          throw e;
        }
      },

      addVendorBusinessInfo: async (formData: FormData) => {
        try {
          set({ actionLoading: true });
          const res = await onboardApi.add_vendor_BusinessInfo(formData);

          set({ actionLoading: false });
          return res.data;
        } catch (e) {
          set({ actionLoading: false });
          throw e;
        }
      },
      getVendorBusinessInfo: async () => {
        try {
          set({ statusLoading: true });

          const res = await onboardApi.get_vendor_BusinessInfo();

          set({ statusLoading: false });

          return res.data; // 👈 return data to form
        } catch (e) {
          set({ statusLoading: false });
          throw e;
        }
      },

      // --------------------------------
      // ADD MULTIPLE BRANCHES (looped)
      // --------------------------------
      addVendorBranches: async (branches) => {
        set({ actionLoading: true });

        try {
          const res = await Promise.allSettled(
            branches
              .filter((b) => b.branch_name?.trim() && b.address?.trim())
              .map((branch) =>
                onboardApi.add_vendor_Branches({
                  branch_name: branch.branch_name.trim(),
                  address: branch.address.trim(),
                  latitude: Number(branch.latitude),
                  longitude: Number(branch.longitude),
                }),
              ),
          );
          return res.data;
        } finally {
          set({ actionLoading: false });
        }
      },

      // --------------------------------
      // GET BRANCHES
      // --------------------------------
      getVendorBranches: async () => {
        try {
          set({ statusLoading: true });

          const res = await onboardApi.get_vendor_Branches();

          set({
            branches: res.data?.data ?? [],
            statusLoading: false,
          });
        } catch (e) {
          set({ statusLoading: false });
          throw e;
        }
      },

      addVendorMenuSetup: async (formData: FormData) => {
        try {
          set({ actionLoading: true });
          const res = await onboardApi.add_vendor_MenuSetup(formData);

          set({
            menuSetupCompleted: true,
            actionLoading: false,
          });
          return res.data;
        } catch (e) {
          set({ actionLoading: false });
          throw e;
        }
      },

      getVendorMenuSetupStatus: async () => {
        try {
          set({ statusLoading: true });

          const res = await onboardApi.get_vendor_MenuSetup();

          set({
            menuSetupCompleted: !!res.data?.is_completed,
            statusLoading: false,
          });
        } catch (e) {
          set({
            menuSetupCompleted: false,
            statusLoading: false,
          });
        }
      },
      deleteVendorWorkingMode: async (id: number) => {
        try {
          set({ actionLoading: true });

          await onboardApi.delete_vendor_workingMode(id);

          // 🔥 RESET ONLY WORKING-MODE RELATED STATE
          set({
            selectedWorkingMode: [],
            onboardingCompleted: false,
            steps: [],
            actionLoading: false,
          });
        } catch (e) {
          set({ actionLoading: false });
          throw e;
        }
      },
      uploadBranchCsv: async (file: any, branchCount: number) => {
        try {
          set({ actionLoading: true });

          const asset = file?.assets?.[0] || file;

          if (!asset?.uri) {
            throw new Error("Invalid CSV file");
          }

          const formData = new FormData();

          formData.append("branch_file", {
            uri: asset.uri,
            name: asset.name || asset.fileName || "branches.csv",
            type: "text/csv",
          } as any);

          // formData.append("branch_count", String(branchCount));

          const res = await onboardApi.add_csv_Branch(formData);

          set({ actionLoading: false });

          return res.data;
        } catch (e) {
          set({ actionLoading: false });
          throw e;
        }
      },
      uploadBranchExcel: async (file: any, branchCount: number) => {
        try {
          set({ actionLoading: true });

          const asset = file?.assets?.[0] || file;

          if (!asset?.uri) {
            throw new Error("Invalid Excel file");
          }

          const formData = new FormData();

          formData.append("branch_file", {
            uri: asset.uri,
            name: asset.name || asset.fileName || "branches.xlsx",
            type:
              asset.mimeType ||
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          } as any);

          // formData.append("branch_count", String(branchCount));

          const res = await onboardApi.add_excle_Branch(formData);

          set({ actionLoading: false });

          return res.data;
        } catch (e) {
          set({ actionLoading: false });
          throw e;
        }
      },
      reset: () =>
        set({
          steps: [],
          branches: [],
          onboardingCompleted: false,
          mpinSet: null,
          workingModes: [],
          selectedWorkingMode: [],
          brandingLogo: null,
          brandingCompleted: false,
          legalDocsCompleted: false,
          menuSetupCompleted: false,
          activeModeId: null,
        }),
    }),
    {
      name: "onboarding-store",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
