import { Asset } from "expo-asset";
import * as FileSystem from "expo-file-system/legacy";
import type { PayoutDetails, PayoutListItem } from "@/api/reports.api";

const escapeHtml = (value: string | number | null | undefined) =>
  String(value ?? "—")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const formatINR = (value: string | number | null | undefined) => {
  const amount = Number(value);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
};

const formatDate = (value: string | null | undefined) => {
  if (!value) return "Not available";
  const date = new Date(value.includes("T") ? value : value.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const maskAccountNumber = (accountNumber: string | null | undefined) =>
  accountNumber ? `•••• ${accountNumber.slice(-4)}` : null;

const formatStatus = (status: string) =>
  status
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export const getPayoutInvoiceLogoDataUri = async () => {
  const asset = Asset.fromModule(
    require("../../assets/images/new-temp-logo.png"),
  );
  if (!asset.localUri) await asset.downloadAsync();

  const uri = asset.localUri || asset.uri;
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return `data:image/png;base64,${base64}`;
};

export const generatePayoutInvoiceHtml = (
  item: PayoutListItem,
  details: PayoutDetails,
  logoDataUri: string,
) => {
  const payout = details.payout;
  const bank = payout.bank_details;
  const invoiceNumber = payout.payout_reference || `PAYOUT-${payout.id}`;
  const transactionRows = details.transactions
    .map(
      (transaction, index) => `
        <tr>
          <td class="index">${index + 1}</td>
          <td>
            <strong>${escapeHtml(transaction.order_id ? `Order #${transaction.order_id}` : "Order earnings")}</strong>
            <span class="transaction-date">${escapeHtml(formatDate(transaction.created_at))}</span>
          </td>
          <td class="money">${escapeHtml(formatINR(transaction.amount))}</td>
        </tr>`,
    )
    .join("");

  return `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      @page { margin: 30px; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        color: #252b27;
        background: #fff;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 12px;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .invoice { width: 100%; max-width: 760px; margin: 0 auto; }
      .top-rule { height: 5px; background: #65b83f; }
      .header {
        display: table;
        width: 100%;
        padding: 22px 0 18px;
        border-bottom: 1px solid #e8ece8;
      }
      .brand, .invoice-heading {
        display: table-cell;
        vertical-align: middle;
      }
      .brand { width: 55%; }
      .logo { width: 74px; height: 74px; object-fit: contain; vertical-align: middle; }
      .brand-name { display: inline-block; margin-left: 10px; vertical-align: middle; }
      .brand-name strong { display: block; color: #389329; font-size: 18px; }
      .brand-name span { display: block; margin-top: 4px; color: #7a817c; font-size: 10px; }
      .invoice-heading { text-align: right; }
      .invoice-heading h1 {
        margin: 0 0 6px;
        color: #222b24;
        font-size: 22px;
        letter-spacing: .3px;
        text-transform: uppercase;
      }
      .invoice-heading span { color: #737b75; font-size: 11px; }
      .invoice-meta {
        display: table;
        width: 100%;
        padding: 19px 0;
      }
      .meta-block { display: table-cell; width: 50%; vertical-align: top; }
      .meta-label {
        margin-bottom: 6px;
        color: #858c87;
        font-size: 9px;
        font-weight: 700;
        letter-spacing: .7px;
        text-transform: uppercase;
      }
      .meta-value { color: #2b332d; font-size: 12px; font-weight: 700; line-height: 1.6; }
      .status { color: #389329; }
      .vendor-box {
        margin: 2px 0 20px;
        padding: 13px 15px;
        border-left: 3px solid #65b83f;
        background: #f6f9f5;
        line-height: 1.6;
      }
      .vendor-box strong { color: #28332a; font-size: 13px; }
      .vendor-box span { color: #747d76; }
      table { width: 100%; border-collapse: collapse; }
      thead { display: table-header-group; }
      tr { page-break-inside: avoid; }
      th {
        padding: 10px 8px;
        border-top: 1px solid #dfe5df;
        border-bottom: 1px solid #dfe5df;
        color: #737b75;
        font-size: 9px;
        letter-spacing: .6px;
        text-align: left;
        text-transform: uppercase;
      }
      td {
        padding: 11px 8px;
        border-bottom: 1px solid #edf0ed;
        vertical-align: top;
      }
      .index { width: 32px; color: #858c87; }
      .money { width: 130px; text-align: right; white-space: nowrap; font-weight: 700; }
      .transaction-date { display: block; margin-top: 4px; color: #858c87; font-size: 10px; }
      .empty-row { color: #858c87; text-align: center; }
      .totals {
        width: 280px;
        margin: 15px 0 0 auto;
        page-break-inside: avoid;
      }
      .totals td { padding: 8px 0; border: 0; }
      .totals td:last-child { text-align: right; font-weight: 700; }
      .totals .grand-total td {
        padding-top: 12px;
        border-top: 1px solid #dfe5df;
        color: #2e8c2f;
        font-size: 15px;
        font-weight: 800;
      }
      .payment-info {
        margin-top: 24px;
        padding-top: 15px;
        border-top: 1px solid #e8ece8;
      }
      .payment-info h2 {
        margin: 0 0 10px;
        color: #555f58;
        font-size: 10px;
        letter-spacing: .6px;
        text-transform: uppercase;
      }
      .payment-info span { margin-right: 22px; color: #68716b; line-height: 1.8; }
      .notice {
        margin-top: 16px;
        padding: 11px 13px;
        border-left: 3px solid #d88a21;
        color: #795512;
        background: #fff8e9;
        line-height: 1.5;
        page-break-inside: avoid;
      }
      .footer {
        margin-top: 28px;
        padding-top: 12px;
        border-top: 1px dashed #dfe5df;
        color: #929993;
        font-size: 9px;
        text-align: center;
      }
    </style>
  </head>
  <body>
    <main class="invoice">
      <div class="top-rule"></div>
      <header class="header">
        <div class="brand">
          <img class="logo" src="${logoDataUri}" alt="DearDabba logo" />
          <div class="brand-name">
            <strong>DearDabba</strong>
            <span>Vendor payout receipt</span>
          </div>
        </div>
        <div class="invoice-heading">
          <h1>Payout receipt</h1>
          <span>Invoice no. ${escapeHtml(invoiceNumber)}</span>
        </div>
      </header>

      <section class="invoice-meta">
        <div class="meta-block">
          <div class="meta-label">Payment date</div>
          <div class="meta-value">${escapeHtml(formatDate(payout.processed_at || item.created_at))}</div>
        </div>
        <div class="meta-block" style="text-align:right">
          <div class="meta-label">Status</div>
          <div class="meta-value status">${escapeHtml(formatStatus(payout.status))}</div>
        </div>
      </section>

      <section class="vendor-box">
        <div class="meta-label">Paid to</div>
        <strong>${escapeHtml(item.restaurant_name || item.branch_name || "Vendor")}</strong>
        ${item.branch_name ? `<br /><span>${escapeHtml(item.branch_name)}</span>` : ""}
      </section>

      <table>
        <thead>
          <tr><th>#</th><th>Settlement item</th><th style="text-align:right">Amount</th></tr>
        </thead>
        <tbody>
          ${transactionRows || '<tr><td class="empty-row" colspan="3">No order transactions for this payout.</td></tr>'}
        </tbody>
      </table>

      <table class="totals">
        <tr><td>Orders settled</td><td>${escapeHtml(details.summary.total_transactions)}</td></tr>
        <tr><td>Credits settled</td><td>${escapeHtml(formatINR(details.summary.total_credit_settled))}</td></tr>
        <tr><td>Settlement check</td><td>${details.summary.match ? "Matched" : "Needs review"}</td></tr>
        <tr class="grand-total"><td>Payout total</td><td>${escapeHtml(formatINR(payout.amount))}</td></tr>
      </table>

      ${item.failure_reason ? `<section class="notice"><strong>Payout issue:</strong> ${escapeHtml(item.failure_reason)}</section>` : ""}

      ${(bank?.bank_name || bank?.account_number || payout.bank_utr_no) ? `
        <section class="payment-info">
          <h2>Payment method</h2>
          ${bank?.bank_name ? `<span>${escapeHtml(bank.bank_name)}</span>` : ""}
          ${maskAccountNumber(bank?.account_number) ? `<span>Account ${escapeHtml(maskAccountNumber(bank?.account_number))}</span>` : ""}
          ${payout.bank_utr_no ? `<span>UTR ${escapeHtml(payout.bank_utr_no)}</span>` : ""}
        </section>
      ` : ""}

      <footer class="footer">
        This is a computer-generated payout receipt from DearDabba.
      </footer>
    </main>
  </body>
</html>`;
};
