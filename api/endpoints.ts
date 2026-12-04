const vendorApi = "/vendors";
export const ENDPOINTS = {
  AUTH: {
    LOGIN_REGISTER: `${vendorApi}/login-or-register`,
    VERIFY_OTP: `${vendorApi}/verify-otp`,
    TERM_CONDITION: `${vendorApi}/accept-terms`,
    GET_TERM_CONDITION: (id: number) => `${vendorApi}/accept-terms/${id}`,
    LOGIN_WITH_MPIN: `${vendorApi}/mpin/login`,
    EMAIL_OTP: `/email-otp/send`,
    VERIFY_EMAIL_OTP: `/email-otp/verify`,
  },
  WORKING_MODE: {
    SET_VENDOR_WORKING_MODE: `/working-modes/vendor`,
    GET_SELECTED_MODE: `/working-modes/vendor`,
    DELETE_SELECTED_MODE: (id: number) => `/working-modes/vendor/${id}`,
  },
  VENDOR_ONBOARD: {
    ADD_BUSINESS_INFO: `${vendorApi}/business-information`,
    ADD_MENU_INFO: `${vendorApi}/add-menu-setup`,
    ADD_BRANCH_DETAILS: `${vendorApi}/branch/create`,
    ADD_CSV_BASED_BRANCH: `${vendorApi}/branch-management`,
    ADD_EXCEL_BRANCH: `${vendorApi}/import-branch-management-excel `,
    ADD_LEGAL_DOC: `${vendorApi}/legal-documentation`,
    ADD_PAYMENT_DETAILS: `${vendorApi}/bank-payment-setup`,
    ADD_BRANDING_DETAILS: `${vendorApi}/branding`,
    ADD_MPIN: `${vendorApi}/satup-mpin`,
    GET_BUSINESS_INFO: `${vendorApi}/business-information`,
    GET_MENU_INFO: `${vendorApi}/menu-setup`,
    GET_BRANCH_DETAILS: `${vendorApi}/branches`,
    GET_LEGAL_DOC: `${vendorApi}/legal-documentation`,
    GET_PAYMENT_DETAILS: `${vendorApi}/bank-payment`,
    GET_BRANDING_DETAILS: `${vendorApi}/branding`,
    GET_MPIN_DETAILS: `${vendorApi}/mpin-status`,
    GET_ONBOARD_STATUS: `${vendorApi}/onboarding-status`,
    DELETE_ONBOARD_DATA: (id: number) =>
      `${vendorApi}/remove-onboarding-steps/${id}`,
  },
  ALL_WORKING_MODE: {
    GET_MAIN_WORKING_OPTION: `/working-modes`,
    GET_SUB_WORKING_OPTION: (id: number) => `/working-modes/options/${id}`,
    GET_ALL_MODE_OPTIONS: `/working-modes/with-options`,
  },
  CATEGORY_MANAGEMENT: {
    GET_CATEGORIES: `/category/list`,
    CREATE_CATEGORY: `/category/create`,
    GET_SINGLE_CATEGORY: (id: number) => `/category/${id}`,
    UPDATE_CATEGORY: (id: number) => `${vendorApi}/categories/${id}`,
    DELETE_CATEGORY: (id: number) => `${vendorApi}/categories/${id}`,
    CREATE_SUBCATEGORY: `/category/sab-category/create`,
    GET_SUBCATEGORIES: (categoryId: number) =>
      `/category/sab-category/list?category_id=${categoryId}`,
    DELETE_SUBCATEGORY: (id: number) => `${vendorApi}/sub-categories/${id}`,
    UPDATE_SUBCATEGORY: (id: number) => `${vendorApi}/sub-categories/${id}`,
    CREATE_DISH_TYPE: `/category/dish-type/create`,
    GET_DISH_TYPES: (categoryId: number) =>
      `/category/dish-type/list?category_id=${categoryId}`,
    DELETE_DISH_TYPE: (id: number) => `/dish-types/${id}`,
    UPDATE_DISH_TYPE: (id: number) => `/dish-types/${id}`,
    CREATE_DIETARY_OPTION: `/category/dietary-type/create`,
    GET_DIETARY_OPTIONS: (categoryId: number) =>
      `/category/dietary-type/list?category_id=${categoryId}`,
  },
  MENU_MANAGEMENT: {
    CREATE_MENU_ITEM: `/menu/item/create`,
    GET_MENU_ITEMS: `/menu/item/list`,
    UPDATE_MENU_ITEM: (id: number) => `/menu/item/update/${id}`,
    DELETE_MENU_ITEM: (id: number) => `/menu/item/delete/${id}`,
    UPLOAD_MENU: `${vendorApi}/import-menu-excel`,
    CREATE_DISCOUNT_ITEMS: `/vendor/menu/discount`,
    GET_VENDOR_DISCOUNT: (id: number) => `/vendor/menu/get-discount/${id}`,
    DELETE_VENDOR_DISCOUNT: (id: number) => `/vendor/menu/discount/${id}`,
  },
  ITEM_HIGHLIGHT_FLOW: {
    ADD_ITEM_HIGHLIGHT: `/menu/item/heighlight`,
    GET_HIGHLIGHT_ITEM: `/menu/item/highlight-items`,
    CLEAR_ITEM_HIGHLIGHT: (id: number) =>
      `/menu/item/remove/highlight-item/${id}`,
  },
  VENDOR: {
    GET_VENDOR_PROFILE: `${vendorApi}/vendor`,
    GET_VENDOR_BRANCH: `${vendorApi}/branches`,
    GET_VENDOR_DASHBOARD: (
      branchId: number,
      filter: "daily" | "weekly" | "monthly" | "yearly",
      dashboardFor: string,
    ) =>
      `${vendorApi}/dashboard?branch_id=${branchId}&filter=${filter}&dashboardFor=${dashboardFor}`,
  },
  VENDOR_ORDER_FLOW: {
    NEW_ORDER_DECISION: `/vendor-order/decision`,
    VENDOR_ORDER_HISTORY: `/vendor-orders/history`,
    MARK_VENDOR_READY: (id: number) => `/vendor-order/ready/${id}`,
    VENDOR_ORDER_STATUS: `/vendor-orders`,
    VENDOR_ONLiNE_STATUS: `${vendorApi}/online-offline`,
    VENDOR_PENDING_ORDERS: `/vendor-pending-orders`,
  },

  /* ================= ORDER REVIEWS ================= */
  REVIEW_FLOW: {
    GET_REVIEWS: `${vendorApi}/order/reviews`,
    RESPOND_REVIEW: (id: number) => `${vendorApi}/replay/order/review/${id}`,
    LIKE_REVIEW: (id: number) => `${vendorApi}/order/review/like/${id}`,
    GET_REVIEW_BREAKDOWN: `${vendorApi}/order/reviews/breakdown`,
  },

  /* ================= ITEM REVIEWS ================= */
  ITEM_REVIEW_FLOW: {
    GET_ITEM_REVIEWS: `${vendorApi}/item/reviews`,
    LIKE_ITEM_REVIEW: (id: number) => `${vendorApi}/item/review/like/${id}`,
    RESPOND_ITEM_REVIEW: (id: number) =>
      `${vendorApi}/replay/item/review/${id}`,
  },

  /* ================= REPORTS & ANALYTICS ================= */
  REPORTS: {
    GET_INSIGHTS: `${vendorApi}/reports/insights`,
    GET_MOST_ORDERED_ITEMS: `${vendorApi}/most/ordered/items`,
    GET_LEAST_ORDERED_ITEMS: `${vendorApi}/least/ordered/items`,
    GET_ALL_TRANSACTIONS: `${vendorApi}/vendor-bank-payouts`,
    GET_TRANSACTION_DETAILS: (id: number) =>
      `${vendorApi}/vendor-bank-payouts/${id}/transactions`,
  },

  PROFILE_MANAGEMENT: {
    GET_BUSNESSINFO: `${vendorApi}/business-information`,
    GET_LEGAL_DOCUMENTATION: `${vendorApi}/legal-documentation`,
    GET_BANK_PAYMENT: `${vendorApi}/bank-payment`,
    GET_BRANDING: `${vendorApi}/branding`,
  },

  DINE_IN_SETUP: {
    CREATE_DINING_SETUP: `/dining-setup`,
    GET_DINING_SETUPS: `/dining-setup`,
    DELETE_DINING_SETUP: (id: number) => `/dining-setup/${id}`,
  },

  DINE_IN_BOOKING: {
    GET_BOOKINGS: `/vendor/dining-bookings`,
    BOOKING_ACTION: (id: number) => `/vendor/dining-booking/${id}/action`,
    MARK_COMPLETE_BOOKING: (id: any) => `/vendor/dining/update-bill/${id}`,
  },
  VENDOR_PROFILE_MANAGEMENT: {
    GET_VENDOR_PROFILE: `${vendorApi}/vendor`,
    UPDATE_VENDOR_PROFILE: `${vendorApi}/vendor/update`,
    UPDATE_VENDOR_PASSWORD: `${vendorApi}/update-password`,

    UPDATE_BUSINESS_INFORMATION: `${vendorApi}/update/business-information`,
    UPDATE_BUSINESS_CATEGORY: `${vendorApi}/update/business-category`,
    UPDATE_LEGAL_DOCUMENTATION: `${vendorApi}/update/legal-documentation`,
    UPDATE_BANK_PAYMENT_SETUP: `${vendorApi}/update/bank-payment-setup`,
    UPDATE_BRANDING: `${vendorApi}/update/branding`,
    UPDATE_WORKING_DAYS: `${vendorApi}/update/working-days`,
    TRANSFER_OWNERSHIP: `${vendorApi}/transfer/ownership`,
    TRACK_TRANSFER_OWNERSHIP: `${vendorApi}/transfer/ownership/track`,
    SHARE_APP_FEEDBACK: `/plateform-feedback`,
  },
  NOTIFICATION_FLOW_MANAGEMENT: {
    GET_NOTIFICATIONS: `notification/list/vendor`,
    GET_NOTIFICATION_BY_ID: (id: number) => `notification/${id}`,
    MARK_AS_READ: (id: number) => `notification/read/${id}`,
    DELETE_NOTIFICATION: (id: number) => `notification/${id}`,
    UPDATE_FCM_TOKEN: `${vendorApi}/update-fcm-token`,
    SEND_FIREBASE_NOTIFICATION: `/send-firebase-notification`,
    DELETE_FCM_TOKEN: `${vendorApi}/fcm-token`,
    UPDATE_FCM_TOKEN_BRANCH: `/notification/device/update-fcm`,
  },

  /* ================= CATERING FLOW ================= */
  CATERING_FLOW: {
    DISH: {
      CREATE: `/vendor/catering/dish/create`,
      UPDATE: (id: any) => `/vendor/catering/dish/update/${id}`,
      DELETE: (id: number) => `/vendor/catering/dish/delete/${id}`,
      LIST: `/vendor/catering/dishes`, // params: type, food_type
    },

    DISH_ITEM: {
      CREATE: `/vendor/catering/dish/item/create`,
      UPDATE: (id: number) => `/vendor/catering/dish/item/update/${id}`,
      DELETE: (id: number) => `/vendor/catering/dish/item/delete/${id}`,
      LIST: `/vendor/catering/dish/items`, // params: dish_id
    },

    ORDER: {
      DECISION: `/vendor/order/catering/decision`,
      LIST: `/vendor/order/tiffin-catering/list`, // params: status[]
      HISTORY: `/vendor/order/catering/history`, // params: timeline, branch_id
      USER_ORDERS: `/vendor/order/tiffin-catering/users/orders`, // params: branch_id
      CHANGE_STATUS: `/vendor/order/catering/change-status`, // params: order_id, status
    },
  },

  /* ================= TIFFIN FLOW ================= */
  TIFFIN_FLOW: {
    TIFFIN: {
      CREATE: `/vendor/tiffin/create`,
      UPDATE: (id: number) => `/vendor/tiffin/update/${id}`,
      DELETE: (id: number) => `/vendor/tiffin/delete/${id}`,
      LIST: (branchId: number) => `/vendor/tiffins/${branchId}`,
      ORDER_DETAILS: `/vendor/tiffin/order/deliveries`,
    },

    ITEM: {
      CREATE: `/api/vendor/tiffin/item/create`,
    },

    ITEM_TYPE: {
      CREATE: `/vendor/tiffin/item/type/create`,
    },
    ADD_PLAN_ITEMS: {
      CREATE: `/vendor/tiffin/planitem/create`,
      ADD_FOOD_ITEM: `/vendor/tiffin/add-tiffin-plan-item-day-menus`,
      GETPLAN_ITEMS: (id: number) => `/vendor/tiffin/${id}`,
      UPDATE_PLAN_ITEMS: `/vendor/tiffin/planitem/update`,
      DELETE_PLAN_ITEM: `/vendor/tiffin/planitem/delete`,
    },

    ORDER: {
      DECISION: `/api/vendor/order/tiffin/decision`,
      SUBSCRIPTION_LIST: `/api/vendor/tiffin/subscription/order`, // params: branch_id
      HISTORY: `vendor/tiffin/order/history`,
      PAUSE_ORDER: `/vendor/tiffin/subscription/pause`,
      RESUME_ORDER: `vendor/tiffin/subscription/resume`,
    },
  },

  HOME_CHEF_FLOW: {
    ADD_ITEM_IN_PLAN: `/vendor/homechef/menu/create`,
    GET_ITEMS_PLAN: `/vendor/homechef/menu`,
    DELETE_ITEM: (id: number) => `/vendor/homechef/menu/${id}`,
    ORDER: {
      // pending orders
      PENDING_ORDERS: `/vendors/homechef-order/users/pending-orders`,

      // all orders with status
      LIST: `/vendors/homechef-order/users/orders`,

      // single order details
      DETAILS: (id: number) => `/vendors/homechef-orders/${id}`,

      // accept / reject order
      DECISION: `/vendors/homechef-order/decision`,

      // mark ready
      MARK_READY: (id: number) => `/vendors/homechef-order/ready/${id}`,

      // order history
      HISTORY: `/vendors/homechef-order/history`,
    },
  },
  GET_APP_VERSION: "/app-versions?app_for=vendor",
};
