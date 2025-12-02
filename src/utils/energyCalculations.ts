// Energy calculation utilities for Smart Energy Saver

export interface DeviceConsumption {
  deviceId: number;
  name: string;
  wattage: number;
  hoursUsed: number;
  dailyKwh: number;
  monthlyCost: number;
}

export interface EnergyStats {
  totalDailyKwh: number;
  totalMonthlyCost: number;
  averageEfficiency: number;
  peakUsageHour: number;
  savingsPercentage: number;
}

// Philippine electricity rate (average)
const RATE_PER_KWH = 11.5; // PHP per kWh

/**
 * Calculate daily kWh consumption for a device
 */
export const calculateDailyKwh = (wattage: number, hoursUsed: number): number => {
  return parseFloat(((wattage * hoursUsed) / 1000).toFixed(2));
};

/**
 * Calculate monthly cost for a device
 */
export const calculateMonthlyCost = (dailyKwh: number, days: number = 30): number => {
  return parseFloat((dailyKwh * days * RATE_PER_KWH).toFixed(2));
};

/**
 * Calculate device consumption details
 */
export const calculateDeviceConsumption = (
  deviceId: number,
  name: string,
  wattage: number,
  hoursUsed: number
): DeviceConsumption => {
  const dailyKwh = calculateDailyKwh(wattage, hoursUsed);
  const monthlyCost = calculateMonthlyCost(dailyKwh);
  
  return {
    deviceId,
    name,
    wattage,
    hoursUsed,
    dailyKwh,
    monthlyCost,
  };
};

/**
 * Calculate total energy stats from multiple devices
 */
export const calculateEnergyStats = (devices: DeviceConsumption[]): EnergyStats => {
  const totalDailyKwh = devices.reduce((sum, d) => sum + d.dailyKwh, 0);
  const totalMonthlyCost = devices.reduce((sum, d) => sum + d.monthlyCost, 0);
  
  // Calculate average efficiency (mock calculation based on usage patterns)
  const averageEfficiency = Math.min(95, Math.max(60, 100 - (totalDailyKwh / devices.length) * 2));
  
  // Peak usage hour (mock - typically evening hours)
  const peakUsageHour = 19; // 7 PM
  
  // Savings percentage compared to baseline
  const baselineKwh = devices.length * 5; // Assume 5 kWh baseline per device
  const savingsPercentage = Math.max(0, ((baselineKwh - totalDailyKwh) / baselineKwh) * 100);
  
  return {
    totalDailyKwh: parseFloat(totalDailyKwh.toFixed(2)),
    totalMonthlyCost: parseFloat(totalMonthlyCost.toFixed(2)),
    averageEfficiency: parseFloat(averageEfficiency.toFixed(1)),
    peakUsageHour,
    savingsPercentage: parseFloat(savingsPercentage.toFixed(1)),
  };
};

/**
 * Format currency in PHP
 */
export const formatPHP = (amount: number): string => {
  return `₱${amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * Format kWh with unit
 */
export const formatKwh = (kwh: number): string => {
  return `${kwh.toFixed(2)} kWh`;
};

/**
 * Calculate carbon footprint (kg CO2)
 * Average: 0.7 kg CO2 per kWh in Philippines
 */
export const calculateCarbonFootprint = (kwhUsed: number): number => {
  return parseFloat((kwhUsed * 0.7).toFixed(2));
};

/**
 * Calculate trees equivalent for carbon offset
 * 1 tree absorbs ~22 kg CO2 per year
 */
export const calculateTreesEquivalent = (carbonKg: number): number => {
  return parseFloat((carbonKg / 22).toFixed(1));
};

/**
 * Get energy efficiency rating
 */
export const getEfficiencyRating = (efficiency: number): { rating: string; color: string } => {
  if (efficiency >= 90) return { rating: "Excellent", color: "#10b981" };
  if (efficiency >= 80) return { rating: "Good", color: "#22c55e" };
  if (efficiency >= 70) return { rating: "Average", color: "#eab308" };
  if (efficiency >= 60) return { rating: "Fair", color: "#f97316" };
  return { rating: "Poor", color: "#ef4444" };
};

/**
 * Calculate potential savings from tips
 */
export const calculatePotentialSavings = (
  currentMonthlyBill: number,
  tipsApplied: number[]
): { monthlySavings: number; annualSavings: number; percentageReduction: number } => {
  // Each tip provides a certain percentage reduction
  const tipSavings: Record<number, number> = {
    1: 0.10, // Unplug devices - 10%
    2: 0.08, // LED bulbs - 8%
    3: 0.12, // Thermostat optimization - 12%
    4: 0.05, // Cold water wash - 5%
    5: 0.03, // Natural light - 3%
    6: 0.07, // Seal air leaks - 7%
    7: 0.04, // Power strips - 4%
    8: 0.06, // Time appliance usage - 6%
  };
  
  let totalReduction = 0;
  tipsApplied.forEach(tipId => {
    totalReduction += tipSavings[tipId] || 0;
  });
  
  // Cap at 40% maximum reduction
  totalReduction = Math.min(0.40, totalReduction);
  
  const monthlySavings = currentMonthlyBill * totalReduction;
  const annualSavings = monthlySavings * 12;
  
  return {
    monthlySavings: parseFloat(monthlySavings.toFixed(2)),
    annualSavings: parseFloat(annualSavings.toFixed(2)),
    percentageReduction: parseFloat((totalReduction * 100).toFixed(1)),
  };
};

/**
 * Generate usage comparison data
 */
export const generateUsageComparison = (currentUsage: number): {
  vsLastMonth: number;
  vsLastYear: number;
  vsAverage: number;
} => {
  // Mock comparison data
  const lastMonth = currentUsage * (1 + (Math.random() * 0.2 - 0.1));
  const lastYear = currentUsage * (1 + (Math.random() * 0.3 - 0.1));
  const average = currentUsage * 1.15; // Assume current is 15% below average
  
  return {
    vsLastMonth: parseFloat((((currentUsage - lastMonth) / lastMonth) * 100).toFixed(1)),
    vsLastYear: parseFloat((((currentUsage - lastYear) / lastYear) * 100).toFixed(1)),
    vsAverage: parseFloat((((currentUsage - average) / average) * 100).toFixed(1)),
  };
};