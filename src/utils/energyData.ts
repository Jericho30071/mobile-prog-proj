// -------------------------------
// TYPES
// -------------------------------

export interface EnergyData {
  usedToday: number;
  totalCapacity: number;
  percentageUsed: number;
  remaining: number;
  cost: number;
  savedPercentage: number;
}

export interface WeeklyData {
  day: string;
  kwh: number;
}

// -------------------------------
// DAILY ENERGY GENERATION
// -------------------------------

export const generateRandomEnergyData = (previousUsage?: number): EnergyData => {
  const totalCapacity = 43.7; // Daily capacity in kWh
  const baseUsage = previousUsage ?? 28.5;

  // Small random variation: ±1 kWh
  const variation = (Math.random() - 0.5) * 2;

  // Clamp usage within min 10 kWh and max capacity
  const usedToday = Math.max(10, Math.min(totalCapacity, baseUsage + variation));

  const percentageUsed = Math.round((usedToday / totalCapacity) * 100);
  const remaining = totalCapacity - usedToday;

  // Philippine average rate
  const ratePerKwh = 9;
  const cost = Math.round(usedToday * ratePerKwh);

  // Compare with "yesterday"
  const savedPercentage = Math.round(Math.random() * 15 - 5); // between -5% and +10%

  return {
    usedToday: parseFloat(usedToday.toFixed(1)),
    totalCapacity,
    percentageUsed,
    remaining: parseFloat(remaining.toFixed(1)),
    cost,
    savedPercentage,
  };
};

// -------------------------------
// WEEKLY ENERGY LIST
// -------------------------------

export const generateWeeklyData = (): WeeklyData[] => {
  return [
    { day: "Mon", kwh: randomBetween(20, 30) },
    { day: "Tue", kwh: randomBetween(22, 32) },
    { day: "Wed", kwh: randomBetween(18, 28) },
    { day: "Thu", kwh: randomBetween(21, 30) },
    { day: "Fri", kwh: randomBetween(25, 35) },
    { day: "Sat", kwh: randomBetween(22, 30) },
    { day: "Sun", kwh: randomBetween(24, 32) },
  ];
};

// Helper random generator
const randomBetween = (min: number, max: number): number => {
  return parseFloat((Math.random() * (max - min) + min).toFixed(1));
};

// -------------------------------
// CURRENCY FORMATTER
// -------------------------------

export const formatCurrency = (
  amount: number,
  currency: "PHP" | "USD"
): string => {
  if (currency === "USD") {
    const usdValue = amount / 56; // Approx conversion rate
    return `$${usdValue.toFixed(2)}`;
  }
  return `₱${amount}`;
};
