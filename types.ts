
export type TrafficLightStatus = 'positive' | 'negative' | 'neutral';
export type ProjectStatus = 'done' | 'in_progress' | 'pending';
export type LicenseType = 'subscription' | 'perpetual';
export type LeaseType = 'flexrent' | 'tradycyjny';

export interface BuyingCommitteeMember {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  attitude: TrafficLightStatus;
}

export interface TimelineStep {
  id: string;
  name: string;
  status: ProjectStatus;
  date: string;
}

export interface CalculatorState {
  // --- Section 1: Time Waste ---
  employeeCount: number;
  hourlyRate: number;
  minutesWastedPerDay: number;

  // --- Section 2: Inventory & Turnover ---
  inventoryValue: number;
  annualTurnover: number;
  inventoryOptimizationPercent: number;
  turnoverRecoveryPercent: number;

  // --- Section 3: Leasing ---
  licenseType: LicenseType;
  leaseType: LeaseType;
  leasingMonths: number;
  initialPaymentPercent: number;
  amortizationRate: number; 
  
  // --- Section 5: Investment Costs ---
  licenseCost: number;
  implementationCost: number;

  // Metadata
  licenseYears: number;
  firstPayment: number;
  committee: BuyingCommitteeMember[];
  schedule: TimelineStep[];
}

export interface CalculationResult {
  totalHoursWastedDaily: number;
  timeWasteDaily: number;
  timeWasteMonthly: number;
  timeWasteQuarterly: number;
  timeWasteYearly: number;
  inventorySavings: number;
  turnoverSavings: number;
  totalPotentialSavingsYearly: number;
  
  totalPainYearly: number;
  optimakersCostYearly: number;
  netSavingsYearly: number;

  // Leasing Grenke
  monthlyLeaseInstallment: number;
  totalLeaseCost: number;
  repurchaseValue: number;
  processingFee: number;
  initialPaymentValue: number;
}
