import { Medicine, UnitType, User, Order } from './types';

export const MOCK_USER: User = {
  id: 'u1',
  name: '张建国', // Zhang Jianguo
  role: 'patient',
  linkedAccounts: [
    { id: 'u2', name: '李阿姨 (老伴)', role: 'patient' },
    { id: 'u3', name: '张小明 (儿子)', role: 'caregiver' }
  ]
};

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'm1',
    name: '络活喜 (苯磺酸氨氯地平片)',
    chemicalName: 'Amlodipine Besylate',
    totalStock: 5, // Low stock simulation
    unit: UnitType.TABLET,
    dosagePerDay: 1,
    expiryDate: '2025-12-01',
    thresholdDays: 7,
    isPrescription: true,
    imageUrl: 'https://picsum.photos/200/200?random=1'
  },
  {
    id: 'm2',
    name: '二甲双胍缓释片',
    chemicalName: 'Metformin Hydrochloride',
    totalStock: 45,
    unit: UnitType.TABLET,
    dosagePerDay: 3, // 1 tablet, 3 times a day
    expiryDate: '2024-11-15',
    thresholdDays: 5,
    isPrescription: true,
    imageUrl: 'https://picsum.photos/200/200?random=2'
  },
  {
    id: 'm3',
    name: '阿托伐他汀钙片',
    chemicalName: 'Atorvastatin Calcium',
    totalStock: 28,
    unit: UnitType.TABLET,
    dosagePerDay: 1,
    expiryDate: '2026-03-20',
    thresholdDays: 10, // Higher threshold for critical meds
    isPrescription: true,
    imageUrl: 'https://picsum.photos/200/200?random=3'
  }
];

export const MOCK_PENDING_ORDERS: Order[] = [
  {
    id: 'o101',
    medicineId: 'm1',
    medicineName: '络活喜 (苯磺酸氨氯地平片)',
    status: 'pending_confirmation',
    quantity: 2, // 2 boxes
    expectedDeliveryDate: '2024-05-25',
    createdAt: new Date().toISOString()
  }
];
