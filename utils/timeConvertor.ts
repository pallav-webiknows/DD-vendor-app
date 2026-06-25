export const convertTimeForApi = (time12h: string) => {
  if (!time12h) return "";

  const [time, periodRaw] = time12h.trim().split(" ");
  const [hourStr, minuteStr] = time.split(":");

  let hour = Number(hourStr);
  const minute = Number(minuteStr);
  const period = periodRaw?.toUpperCase();

  if (period === "AM" && hour === 12) {
    hour = 0;
  } else if (period === "PM" && hour !== 12) {
    hour += 12;
  }

  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

export const convert24To12Hour = (time24: string) => {
  if (!time24) return "09:00 AM";

  const [hourStr, minuteStr] = time24.split(":");
  let hour = Number(hourStr);
  const minute = Number(minuteStr);

  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;

  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
};
