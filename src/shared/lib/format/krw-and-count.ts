const krwFormatter = new Intl.NumberFormat("ko-KR", {
  style: "currency",
  currency: "KRW",
  maximumFractionDigits: 0,
});

const countFormatter = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 0,
});

export function formatKrw(value: number): string {
  return krwFormatter.format(value);
}

export function formatCompactCount(value: number): string {
  return countFormatter.format(value);
}
