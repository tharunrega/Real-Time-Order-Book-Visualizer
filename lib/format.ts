export const fmtPrice = (n?: number) => {
  if (n == null || isNaN(n)) return "--";
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const fmtQty = (n?: number) => {
  if (n == null || isNaN(n)) return "--";
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 6,
    maximumFractionDigits: 6,
  });
};

export const fmtTime = (t?: number) => {
  if (t == null || isNaN(t)) return "--:--:--";
  return new Date(t).toLocaleTimeString([], {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};
