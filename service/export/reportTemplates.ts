export const buildSalesReport = (labels, values) =>
  labels.map((label, i) => ({
    Date: label,
    Sales: values[i],
  }));

export const buildRevenueReport = (labels, values) =>
  labels.map((label, i) => ({
    Date: label,
    Revenue: values[i],
  }));

export const buildOrdersReport = (labels, values) =>
  labels.map((label, i) => ({
    Date: label,
    Orders: values[i],
  }));
