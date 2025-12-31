export enum UnitType {
  TABLET = '片',
  CAPSULE = '粒',
  ML = 'ml',
  PACK = '袋',
}

export interface Medicine {
  id: string;
  name: string;
  chemicalName?: string;
  imageUrl?: string;
  totalStock: number; // Current quantity
  unit: UnitType;
  dosagePerDay: number; // e.g., 2 pills per day
  expiryDate: string; // ISO Date string
  batchNumber?: string;
  thresholdDays: number; // Trigger auto-order when stock lasts less than this many days
  lastRefillDate?: string;
  isPrescription: boolean;
}

export interface User {
  id: string;
  name: string;
  role: 'patient' | 'caregiver';
  linkedAccounts?: User[]; // For caregiver mode
}

export interface Order {
  id: string;
  medicineId: string;
  medicineName: string;
  status: 'pending_confirmation' | 'processing' | 'shipped' | 'delivered';
  quantity: number;
  expectedDeliveryDate: string;
  createdAt: string;
}

// AI Analysis Result Type
export interface AIAnalysisResult {
  name: string;
  dosageSuggestion: string;
  expiryDate?: string;
  warnings: string[];
}