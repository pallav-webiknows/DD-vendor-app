import { Asset } from "expo-asset";
import * as FileSystem from "expo-file-system";

export type PaymentStatus = "Paid" | "Processing" | "Failed";
export type PaymentType = "weekly" | "fortnight" | "monthly";

export type PaymentPdfData = {
  id: string;
  status: PaymentStatus;
  type: PaymentType;
  month: string;
  settlementDate: string;
  periodLabel: string;
  orders: number;
  grossAmount: number;
  fees: number;
  taxes: number;
  discounts: number;
  netAmount: number;
  bankRef: string;
  vendorName: string;
  vendorCode: string;
  companyName?: string;
  supportEmail?: string;
  logoDataUri?: string;
};

const formatINR = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const getStatusStyle = (status: PaymentStatus) => {
  switch (status) {
    case "Paid":
      return {
        bg: "#E9F8EF",
        text: "#17663E",
        border: "#BDE7CB",
      };
    case "Processing":
      return {
        bg: "#FFF5DB",
        text: "#8A5B00",
        border: "#F1D28A",
      };
    case "Failed":
      return {
        bg: "#FDEDED",
        text: "#A23434",
        border: "#EDB9B9",
      };
    default:
      return {
        bg: "#F4F6F8",
        text: "#667085",
        border: "#DCE3EA",
      };
  }
};

const getBrandLogoMarkup = (logoDataUri?: string, companyName?: string) => {
  const safeName = escapeHtml(companyName || "VendorPay");

  if (logoDataUri) {
    return `
      <div class="brand-wrap">
        <img
          src="${logoDataUri}"
          alt="${safeName} logo"
          class="brand-logo-img"
        />
      </div>
    `;
  }

  return `
    <div class="brand-fallback">
      <div class="brand-fallback-mark"></div>
      <div class="brand-fallback-text">${safeName}</div>
    </div>
  `;
};

export const getPaymentPdfLogoDataUri = async () => {
  const asset = Asset.fromModule(require("../../assets/png/app-logo.png"));

  if (!asset.localUri) {
    await asset.downloadAsync();
  }

  const fileUri = asset.localUri || asset.uri;
  const base64 = await FileSystem.readAsStringAsync(fileUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const type = asset.type?.toLowerCase();
  const mimeType =
    type === "jpg" || type === "jpeg"
      ? "image/jpeg"
      : type === "webp"
        ? "image/webp"
        : "image/png";

  return `data:${mimeType};base64,${base64}`;
};

export const generatePaymentPdfHtml = (payment: PaymentPdfData) => {
  const statusStyle = getStatusStyle(payment.status);
  const companyName = payment.companyName || "VendorPay";
  const supportEmail = payment.supportEmail || "support@vendorpay.com";

  return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8" />
      <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0, maximum-scale=1.0"
      />
      <style>
        @page {
          margin: 20px;
        }

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 0;
          background: #F3F5F7;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
          color: #111827;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .page {
          width: 100%;
        }

        .sheet {
          background: #ffffff;
          border-radius: 28px;
          overflow: hidden;
          border: 1px solid #E7ECF1;
        }

        .hero {
          padding: 28px;
          color: #ffffff;
          background:
            radial-gradient(circle at top right, rgba(255,255,255,0.10), transparent 28%),
            radial-gradient(circle at bottom left, rgba(34,197,94,0.10), transparent 26%),
            linear-gradient(135deg, #0F172A 0%, #183425 55%, #1D5A3B 100%);
        }

        .hero-top {
          display: table;
          width: 100%;
          margin-bottom: 28px;
        }

        .hero-left,
        .hero-right {
          display: table-cell;
          vertical-align: top;
        }

        .hero-right {
          text-align: right;
        }

        .brand-wrap {
          display: inline-block;
          padding: 10px 14px;
          border-radius: 18px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.12);
        }

        .brand-logo-img {
          display: block;
          height: 44px;
          width: auto;
          max-width: 180px;
          object-fit: contain;
        }

        .brand-fallback {
          display: inline-table;
          border-spacing: 10px 0;
          padding: 10px 14px;
          border-radius: 18px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.12);
        }

        .brand-fallback-mark,
        .brand-fallback-text {
          display: table-cell;
          vertical-align: middle;
        }

        .brand-fallback-mark {
          width: 36px;
          height: 36px;
          border-radius: 12px;
          background: rgba(255,255,255,0.16);
        }

        .brand-fallback-text {
          color: #ffffff;
          font-size: 20px;
          font-weight: 900;
          letter-spacing: -0.3px;
        }

        .status-pill {
          display: inline-block;
          padding: 8px 14px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 800;
          background: ${statusStyle.bg};
          color: ${statusStyle.text};
          border: 1px solid ${statusStyle.border};
        }

        .document-tag {
          display: inline-block;
          margin-top: 18px;
          padding: 8px 12px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          background: rgba(255,255,255,0.10);
          border: 1px solid rgba(255,255,255,0.14);
          color: rgba(255,255,255,0.84);
        }

        .hero-title {
          margin: 18px 0 8px;
          font-size: 32px;
          line-height: 1.15;
          font-weight: 900;
          letter-spacing: -0.6px;
        }

        .hero-text {
          margin: 0;
          font-size: 13px;
          line-height: 1.75;
          color: rgba(255,255,255,0.78);
        }

        .amount-card {
          margin-top: 24px;
          padding: 20px 22px;
          border-radius: 24px;
          background: rgba(255,255,255,0.10);
          border: 1px solid rgba(255,255,255,0.14);
        }

        .amount-label {
          margin: 0 0 8px;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: rgba(255,255,255,0.72);
        }

        .amount-value {
          margin: 0 0 8px;
          font-size: 40px;
          line-height: 1.05;
          font-weight: 900;
          letter-spacing: -0.8px;
        }

        .amount-meta {
          font-size: 13px;
          color: rgba(255,255,255,0.82);
        }

        .content {
          padding: 24px;
        }

        .section {
          margin-top: 18px;
          padding: 20px;
          border: 1px solid #E9EDF2;
          border-radius: 22px;
          background: #ffffff;
        }

        .section:first-child {
          margin-top: 0;
        }

        .section-title {
          margin: 0 0 16px;
          font-size: 16px;
          font-weight: 900;
          color: #101828;
        }

        .meta-grid {
          width: 100%;
          border-collapse: separate;
          border-spacing: 12px;
          margin: -12px 0 0 -12px;
        }

        .meta-grid td {
          width: 50%;
          padding-left: 12px;
          padding-top: 12px;
          vertical-align: top;
        }

        .meta-box {
          background: #F8FAFB;
          border: 1px solid #EBEFF3;
          border-radius: 18px;
          padding: 16px;
          min-height: 84px;
        }

        .meta-label {
          margin: 0 0 6px;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          color: #98A2B3;
        }

        .meta-value {
          margin: 0;
          font-size: 14px;
          line-height: 1.5;
          font-weight: 800;
          color: #1F2937;
        }

        .breakdown {
          width: 100%;
          border-collapse: collapse;
        }

        .breakdown tr + tr td {
          border-top: 1px solid #EEF2F6;
        }

        .breakdown td {
          padding: 14px 0;
          font-size: 14px;
        }

        .breakdown td:first-child {
          color: #475467;
          font-weight: 600;
        }

        .breakdown td:last-child {
          text-align: right;
          color: #111827;
          font-weight: 800;
        }

        .positive {
          color: #166534 !important;
        }

        .total-box {
          margin-top: 14px;
          padding: 18px 16px;
          border-radius: 18px;
          background: linear-gradient(135deg, #F3FBF5 0%, #EDF8F0 100%);
          border: 1px solid #D7EEDD;
        }

        .total-row {
          display: table;
          width: 100%;
        }

        .total-left,
        .total-right {
          display: table-cell;
          vertical-align: middle;
        }

        .total-right {
          text-align: right;
        }

        .total-label {
          font-size: 13px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          color: #5B7B67;
          margin-bottom: 6px;
        }

        .total-sub {
          font-size: 13px;
          color: #6B7280;
          line-height: 1.5;
        }

        .total-value {
          font-size: 26px;
          line-height: 1.1;
          font-weight: 900;
          letter-spacing: -0.5px;
          color: #166534;
        }

        .footer {
          margin-top: 18px;
          padding: 6px 2px 2px;
          text-align: center;
          font-size: 12px;
          line-height: 1.75;
          color: #98A2B3;
        }

        .footer strong {
          color: #667085;
        }
      </style>
    </head>

    <body>
      <div class="page">
        <div class="sheet">
          <div class="hero">
            <div class="hero-top">
              <div class="hero-left">
                ${getBrandLogoMarkup(payment.logoDataUri, companyName)}
              </div>
              <div class="hero-right">
                <div class="status-pill">${escapeHtml(payment.status)}</div>
                <div class="document-tag">Payment Payslip</div>
              </div>
            </div>

            <div class="hero-title">${escapeHtml(payment.vendorName)}</div>
            <p class="hero-text">
              Vendor Code: ${escapeHtml(payment.vendorCode)}<br />
              Settlement ID: ${escapeHtml(payment.id)}
            </p>

            <div class="amount-card">
              <p class="amount-label">Final settled amount</p>
              <p class="amount-value">${escapeHtml(formatINR(payment.netAmount))}</p>
              <div class="amount-meta">
                Settlement date: ${escapeHtml(payment.settlementDate)} · Cycle: ${escapeHtml(payment.type)}
              </div>
            </div>
          </div>

          <div class="content">
            <div class="section">
              <h2 class="section-title">Payment summary</h2>

              <table class="meta-grid">
                <tr>
                  <td>
                    <div class="meta-box">
                      <p class="meta-label">Settlement period</p>
                      <p class="meta-value">${escapeHtml(payment.periodLabel)}</p>
                    </div>
                  </td>
                  <td>
                    <div class="meta-box">
                      <p class="meta-label">Settlement month</p>
                      <p class="meta-value">${escapeHtml(payment.month)}</p>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td>
                    <div class="meta-box">
                      <p class="meta-label">Orders completed</p>
                      <p class="meta-value">${escapeHtml(String(payment.orders))}</p>
                    </div>
                  </td>
                  <td>
                    <div class="meta-box">
                      <p class="meta-label">Bank reference</p>
                      <p class="meta-value">${escapeHtml(payment.bankRef)}</p>
                    </div>
                  </td>
                </tr>
              </table>
            </div>

            <div class="section">
              <h2 class="section-title">Settlement breakdown</h2>

              <table class="breakdown">
                <tr>
                  <td>Gross sales</td>
                  <td class="positive">${escapeHtml(formatINR(payment.grossAmount))}</td>
                </tr>
                <tr>
                  <td>Platform fees</td>
                  <td>- ${escapeHtml(formatINR(payment.fees))}</td>
                </tr>
                <tr>
                  <td>Taxes & charges</td>
                  <td>- ${escapeHtml(formatINR(payment.taxes))}</td>
                </tr>
                <tr>
                  <td>Discounts & adjustments</td>
                  <td>- ${escapeHtml(formatINR(payment.discounts))}</td>
                </tr>
              </table>

              <div class="total-box">
                <div class="total-row">
                  <div class="total-left">
                    <div class="total-label">Final payout</div>
                    <div class="total-sub">
                      Net amount transferred to the vendor account
                    </div>
                  </div>
                  <div class="total-right">
                    <div class="total-value">${escapeHtml(formatINR(payment.netAmount))}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="footer">
              <strong>${escapeHtml(companyName)}</strong><br />
              This is a system-generated vendor payment document.<br />
              Support: ${escapeHtml(supportEmail)}
            </div>
          </div>
        </div>
      </div>
    </body>
  </html>
  `;
};
