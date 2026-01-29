
import { CalculatorState, TimelineStep } from './types';

const DEFAULT_SCHEDULE: TimelineStep[] = [
  { id: '1', name: 'Kwalifikacja', status: 'done', date: new Date().toISOString().split('T')[0] },
  { id: '2', name: 'Prezentacja Oferty', status: 'in_progress', date: '' },
  { id: '3', name: 'Decyzja Zarządu', status: 'pending', date: '' },
  { id: '4', name: 'Uruchomienie', status: 'pending', date: '' },
  { id: '5', name: 'Opieka Pooddrożeniowa', status: 'pending', date: '' },
];

export const DEFAULT_STATE: CalculatorState = {
  employeeCount: 15, 
  hourlyRate: 50,
  minutesWastedPerDay: 15,

  inventoryValue: 800000, 
  annualTurnover: 4700000, 
  inventoryOptimizationPercent: 10,
  turnoverRecoveryPercent: 3,

  licenseType: 'subscription',
  leaseType: 'tradycyjny',
  leasingMonths: 48,
  initialPaymentPercent: 0,
  amortizationRate: 0.3,
  licenseYears: 2,
  firstPayment: 0,

  licenseCost: 20000,
  implementationCost: 50000,

  committee: [],
  schedule: DEFAULT_SCHEDULE,
};

export const CURRENCY_FORMAT = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  maximumFractionDigits: 0,
});
