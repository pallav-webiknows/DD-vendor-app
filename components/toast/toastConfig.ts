import React from "react";
import { ToastUI } from "./toastUi";

export const toastConfig = {
  success: (props: any) => React.createElement(ToastUI, { ...props, type: "success" }),
  error: (props: any) => React.createElement(ToastUI, { ...props, type: "error" }),
  info: (props: any) => React.createElement(ToastUI, { ...props, type: "info" }),
};
