import type { IndianState } from '@/types';

export interface StateMeta {
  name: IndianState;
  code: string;
  roc: string;
}

export const STATE_METADATA: Record<IndianState, StateMeta> = {
  Delhi: { name: 'Delhi', code: 'DL', roc: 'RoC-Delhi' },
  Gujarat: { name: 'Gujarat', code: 'GJ', roc: 'RoC-Ahmedabad' },
  Karnataka: { name: 'Karnataka', code: 'KA', roc: 'RoC-Bangalore' },
  Kerala: { name: 'Kerala', code: 'KL', roc: 'RoC-Ernakulam' },
  Maharashtra: { name: 'Maharashtra', code: 'MH', roc: 'RoC-Mumbai' },
  Rajasthan: { name: 'Rajasthan', code: 'RJ', roc: 'RoC-Jaipur' },
  'Tamil Nadu': { name: 'Tamil Nadu', code: 'TN', roc: 'RoC-Chennai' },
  Telangana: { name: 'Telangana', code: 'TG', roc: 'RoC-Hyderabad' },
  'Uttar Pradesh': { name: 'Uttar Pradesh', code: 'UP', roc: 'RoC-Kanpur' },
  'West Bengal': { name: 'West Bengal', code: 'WB', roc: 'RoC-Kolkata' },
};

export const CIN_PATTERN = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}(PTC|PLC|OPC)[0-9]{6}$/;

export const EXPECTED_COMPANY_COUNT = 600;
