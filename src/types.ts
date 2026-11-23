export type UserRole = 'manager' | 'employee';

export type UnitType = 'piece' | 'kg';

export interface Category {
  id: string;
  name: string;
  icon?: string;
  color?: string;
}

export interface Product {
  id: string;
  name: string;
  barcode?: string;
  categoryId: string;
  unitType: UnitType;
  costPrice: number;       // سعر التكلفة / الشراء
  sellingPrice: number;    // سعر البيع للقطعة أو للكيلو
  currentStock: number;    // الكمية الحالية (بالقطع أو الكيلوجرام)
  minStockThreshold: number; // الحد الأدنى للتنبيه
  imageUrl?: string;
  updatedAt: string;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  unitType: UnitType;
  quantity: number;        // عدد القطع أو وزن بالكيلو (مثلاً 0.25)
  unitPrice: number;       // سعر الوحدة وقت البيع
  costPrice: number;       // سعر التكلفة وقت البيع
  totalPrice: number;      // quantity * unitPrice
  totalCost: number;       // quantity * costPrice
  isShipping?: boolean;    // هل هذا البند هو خدمة شحن؟
  shippingNotes?: string;  // ملاحظات الشحن
}

export type PaymentMethod = 'cash' | 'instapay' | 'card';

export interface Invoice {
  id: string;
  invoiceNumber: string;   // e.g. INV-1001
  date: string;            // ISO String
  employeeId: string;
  employeeName: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;        // خصم مباشر بالمبلغ
  total: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;      // المبلغ المستلم من العميل
  change: number;          // الباقي للعميل
  status: 'completed' | 'refunded';
  refundedAt?: string;
  refundedReason?: string;
  refundedBy?: string;
  notes?: string;
  hasShipping?: boolean;
  shippingAmount?: number;
}

export type ExpenseCategory = 
  | 'electricity' 
  | 'rent' 
  | 'maintenance' 
  | 'shipping' 
  | 'hospitality' 
  | 'utilities' 
  | 'other';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  categoryName: string;
  amount: number;
  date: string;
  description: string;
  recordedBy: string;
}

export interface Employee {
  id: string;
  name: string;
  username: string;
  password: string;
  role: UserRole;
  phone?: string;
  salaryType: 'monthly' | 'daily';
  salaryAmount: number;
  hireDate: string;
  isActive: boolean;
  notes?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  clockIn: string;          // ISO Timestamp
  clockOut?: string;         // ISO Timestamp
  durationMinutes?: number;
  totalSalesInShift: number;
  cashSalesInShift: number;
  invoicesCount: number;
  actualCashInDrawer?: number; // المبلغ الفعلي الذي تم جره وعده بالدرج
  cashDifference?: number;    // الفائض أو العجز (+ فائض، - عجز، 0 مطابق)
  closingNotes?: string;      // ملاحظات الإغلاق
  status: 'active' | 'completed';
}

export interface EmployeeNote {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  category: 'out_of_stock' | 'tech_issue' | 'suggestion' | 'advance_request' | 'general';
  categoryLabel: string;
  message: string;
  status: 'unread' | 'read' | 'resolved';
  managerReply?: string;
}

export interface HRPerformanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  type: 'bonus' | 'deduction' | 'warning' | 'appraisal';
  typeLabel: string;
  amount?: number;
  notes: string;
}

export interface StoreSettings {
  storeName: string;
  managerName: string;
  currency: string;
  address?: string;
  phone?: string;
  footerMessage?: string;
  initialSetupDone: boolean;
}

export interface ActiveShift {
  attendanceId: string;
  employeeId: string;
  employeeName: string;
  role: UserRole;
  clockIn: string;
}

// Shipping Capital Deposit (إيداع رأس مال الشحن)
export interface ShippingCapitalDeposit {
  id: string;
  amount: number;
  date: string;
  notes?: string;
  addedBy: string;
}

// Shipping Transaction Record (سجل عملية شحن)
export interface ShippingRecord {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  date: string;
  amount: number;
  cashierName: string;
  notes?: string;
  status: 'completed' | 'refunded';
}
