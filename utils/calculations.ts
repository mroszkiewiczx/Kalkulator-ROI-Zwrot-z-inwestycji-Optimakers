
import { CalculatorState, CalculationResult } from '../types';

export const calculateROI = (state: CalculatorState): CalculationResult => {
  const WORKING_DAYS_MONTH = 22; 
  const WORKING_MONTHS_YEAR = 12;

  const totalMinutesWastedDaily = state.employeeCount * state.minutesWastedPerDay;
  const totalHoursWastedDaily = totalMinutesWastedDaily / 60;
  
  const timeWasteDaily = totalHoursWastedDaily * state.hourlyRate;
  const timeWasteMonthly = timeWasteDaily * WORKING_DAYS_MONTH;
  const timeWasteYearly = timeWasteMonthly * WORKING_MONTHS_YEAR;
  const timeWasteQuarterly = timeWasteYearly / 4;

  const inventorySavings = state.inventoryValue * (state.inventoryOptimizationPercent / 100);
  const turnoverSavings = state.annualTurnover * (state.turnoverRecoveryPercent / 100);

  const totalPotentialSavingsYearly = timeWasteYearly + inventorySavings + turnoverSavings;

  const type = 'tradycyjny'; 
  
  const totalValue = state.licenseType === 'perpetual'
    ? state.licenseCost + state.implementationCost
    : (state.licenseCost * state.licenseYears) + state.implementationCost;

  const value = totalValue;
  const initialPercent = state.initialPaymentPercent;
  const months = state.leasingMonths;
  const amortizationRate = state.amortizationRate;

  const initialPaymentValue = value * (initialPercent / 100);
  const financedAmount = value - initialPaymentValue;

  const rates = {
    flexrent: { 18: 0.145, 24: 0.134, 30: 0.138, 36: 0.140, 48: 0.142 },
    tradycyjny: { 18: 0.165, 24: 0.150, 30: 0.142, 36: 0.138, 48: 0.135 }
  };

  const availableMonths = [18, 24, 30, 36, 48];
  const closestMonths = availableMonths.reduce((prev, curr) => 
    Math.abs(curr - months) < Math.abs(prev - months) ? curr : prev
  ) as keyof typeof rates.tradycyjny;

  const annualRate = rates[type][closestMonths] || 0.14;
  const monthlyRate = annualRate / 12;

  let repurchaseValue = value * 0.01; 
  if (type === 'tradycyjny') {
    const years = months / 12;
    const depreciatedValue = value * (1 - (amortizationRate * years));
    repurchaseValue = Math.max(depreciatedValue * 0.25, value * 0.01);
  }

  const factor = Math.pow(1 + monthlyRate, months);
  const monthlyLeaseInstallment = (financedAmount - (repurchaseValue / factor)) * (monthlyRate / (1 - (1 / factor)));
  
  const processingFee = type === 'tradycyjny' ? 300 : 0;
  const totalLeaseCost = (monthlyLeaseInstallment * months) + initialPaymentValue + processingFee;

  return {
    totalHoursWastedDaily,
    timeWasteDaily,
    timeWasteMonthly,
    timeWasteQuarterly,
    timeWasteYearly,
    inventorySavings,
    turnoverSavings,
    totalPotentialSavingsYearly,
    totalPainYearly: totalPotentialSavingsYearly,
    optimakersCostYearly: 45000, 
    netSavingsYearly: Math.max(0, totalPotentialSavingsYearly - 45000),
    
    monthlyLeaseInstallment: Math.round(monthlyLeaseInstallment),
    initialPaymentValue: Math.round(initialPaymentValue),
    repurchaseValue: Math.round(repurchaseValue),
    processingFee: processingFee,
    totalLeaseCost: Math.round(totalLeaseCost)
  };
};
