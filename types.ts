export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export enum TransactionType {
  IN = 'IN',   // Donation / Entry
  OUT = 'OUT'  // Usage / Exit
}

export interface Transaction {
  id: string;
  type: TransactionType;
  bloodType: BloodType;
  quantity: number; // in ml
  date: string; // ISO string
  notes: string;
  recipientOrDonor?: string;
}

export interface InventoryState {
  [key: string]: number; // BloodType key -> quantity in ml
}

export interface AppNotification {
  id: string;
  type: 'success' | 'warning' | 'critical';
  title: string;
  message: string;
}

export const INITIAL_INVENTORY: InventoryState = {
  'A+': 12500,
  'A-': 3200,
  'B+': 8500,
  'B-': 1500,
  'AB+': 4000,
  'AB-': 800,
  'O+': 15000,
  'O-': 2500,
};

export const SAFETY_THRESHOLD = 3000; // ml
export const CRITICAL_THRESHOLD = 1500; // ml