import { 
  StoreSettings, 
  Product, 
  Category, 
  Invoice, 
  Expense, 
  Employee, 
  AttendanceRecord, 
  EmployeeNote, 
  HRPerformanceRecord,
  ShippingCapitalDeposit
} from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'smart_pos_settings',
  PRODUCTS: 'smart_pos_products',
  CATEGORIES: 'smart_pos_categories',
  INVOICES: 'smart_pos_invoices',
  EXPENSES: 'smart_pos_expenses',
  EMPLOYEES: 'smart_pos_employees',
  ATTENDANCE: 'smart_pos_attendance',
  NOTES: 'smart_pos_notes',
  HR_LOGS: 'smart_pos_hr_logs',
  ACTIVE_SHIFT: 'smart_pos_active_shift',
  SHIPPING_DEPOSITS: 'smart_pos_shipping_deposits',
};

// Initial Demo Categories
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'خضروات وفواكه', icon: 'Apple', color: 'emerald' },
  { id: 'cat-2', name: 'لحوم ودواجن', icon: 'Beef', color: 'rose' },
  { id: 'cat-3', name: 'ألبان وأجبان', icon: 'Milk', color: 'amber' },
  { id: 'cat-4', name: 'بقالة ومعلبات', icon: 'ShoppingBag', color: 'blue' },
  { id: 'cat-5', name: 'مخبوزات وحلويات', icon: 'Cake', color: 'orange' },
  { id: 'cat-6', name: 'منظفات ومستلزمات', icon: 'Sparkles', color: 'purple' },
];

// Initial Demo Products (both piece and weight types)
export const DEFAULT_PRODUCTS: Product[] = [
  // Products by Weight (بالكيلو)
  {
    id: 'prod-w-1',
    name: 'طماطم بلدي طازجة',
    barcode: '6221001001',
    categoryId: 'cat-1',
    unitType: 'kg',
    costPrice: 16,
    sellingPrice: 24,
    currentStock: 45.5,
    minStockThreshold: 15,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-w-2',
    name: 'خيار صوب فاخر',
    barcode: '6221001002',
    categoryId: 'cat-1',
    unitType: 'kg',
    costPrice: 12,
    sellingPrice: 18,
    currentStock: 8.0,
    minStockThreshold: 10,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-w-3',
    name: 'لحم بقري بلدي مفروم',
    barcode: '6221001003',
    categoryId: 'cat-2',
    unitType: 'kg',
    costPrice: 280,
    sellingPrice: 350,
    currentStock: 18.25,
    minStockThreshold: 5,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-w-4',
    name: 'جبن رومي قديم معتق',
    barcode: '6221001004',
    categoryId: 'cat-3',
    unitType: 'kg',
    costPrice: 210,
    sellingPrice: 270,
    currentStock: 4.5,
    minStockThreshold: 8,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-w-5',
    name: 'تفاح أحمر سكري إيطالي',
    barcode: '6221001005',
    categoryId: 'cat-1',
    unitType: 'kg',
    costPrice: 50,
    sellingPrice: 70,
    currentStock: 25.0,
    minStockThreshold: 10,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-w-6',
    name: 'بطاطس تحمير جبلية',
    barcode: '6221001006',
    categoryId: 'cat-1',
    unitType: 'kg',
    costPrice: 15,
    sellingPrice: 22,
    currentStock: 60.0,
    minStockThreshold: 20,
    updatedAt: new Date().toISOString(),
  },

  // Products by Piece (بالقطعة)
  {
    id: 'prod-p-1',
    name: 'زيت زيتون بكر ممتاز 1 لتر',
    barcode: '6221002001',
    categoryId: 'cat-4',
    unitType: 'piece',
    costPrice: 140,
    sellingPrice: 185,
    currentStock: 14,
    minStockThreshold: 8,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-p-2',
    name: 'حليب المراعي كامل الدسم 1 لتر',
    barcode: '6221002002',
    categoryId: 'cat-3',
    unitType: 'piece',
    costPrice: 34,
    sellingPrice: 42,
    currentStock: 6,
    minStockThreshold: 12,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-p-3',
    name: 'أرز بسمتي هندي ذهبي 1 كجم',
    barcode: '6221002003',
    categoryId: 'cat-4',
    unitType: 'piece',
    costPrice: 65,
    sellingPrice: 85,
    currentStock: 28,
    minStockThreshold: 10,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-p-4',
    name: 'تونة قطع فاخرة 185 جم',
    barcode: '6221002004',
    categoryId: 'cat-4',
    unitType: 'piece',
    costPrice: 38,
    sellingPrice: 52,
    currentStock: 35,
    minStockThreshold: 10,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-p-5',
    name: 'شاي العروسة أسود فاخر 250 جم',
    barcode: '6221002005',
    categoryId: 'cat-4',
    unitType: 'piece',
    costPrice: 42,
    sellingPrice: 55,
    currentStock: 50,
    minStockThreshold: 15,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-p-6',
    name: 'مسحوق غسيل أوتوماتيك 2.5 كجم',
    barcode: '6221002006',
    categoryId: 'cat-6',
    unitType: 'piece',
    costPrice: 110,
    sellingPrice: 145,
    currentStock: 5,
    minStockThreshold: 8,
    updatedAt: new Date().toISOString(),
  },
];

// Initial Demo Employees
export const DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    name: 'المدير المسؤول',
    username: 'admin',
    password: '123',
    role: 'manager',
    phone: '01012345678',
    salaryType: 'monthly',
    salaryAmount: 8000,
    hireDate: '2024-01-01',
    isActive: true,
    notes: 'حساب الإدارة العام مع صلاحيات كاملة',
  },
  {
    id: 'emp-2',
    name: 'أحمد محمود',
    username: 'ahmed',
    password: '123',
    role: 'employee',
    phone: '01123456789',
    salaryType: 'monthly',
    salaryAmount: 4200,
    hireDate: '2024-03-15',
    isActive: true,
    notes: 'كاشير وردية الصباح - ملتزم ومنتظم',
  },
  {
    id: 'emp-3',
    name: 'سارة خالد',
    username: 'sara',
    password: '123',
    role: 'employee',
    phone: '01234567890',
    salaryType: 'monthly',
    salaryAmount: 4500,
    hireDate: '2024-02-01',
    isActive: true,
    notes: 'كاشير وردية المساء - ممتازة في سرعة البيع',
  },
];

export function getInitialDemoState() {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const demoInvoices: Invoice[] = [
    {
      id: 'inv-1001',
      invoiceNumber: 'INV-1001',
      date: `${yesterdayStr}T10:15:00.000Z`,
      employeeId: 'emp-2',
      employeeName: 'أحمد محمود',
      items: [
        {
          productId: 'prod-p-1',
          productName: 'زيت زيتون بكر ممتاز 1 لتر',
          unitType: 'piece',
          quantity: 2,
          unitPrice: 185,
          costPrice: 140,
          totalPrice: 370,
          totalCost: 280,
        },
        {
          productId: 'shipping-service',
          productName: 'خدمة شحن وتوصيل طلبات',
          unitType: 'piece',
          quantity: 1,
          unitPrice: 30,
          costPrice: 0,
          totalPrice: 30,
          totalCost: 0,
          isShipping: true,
          shippingNotes: 'توصيل للمنزل - شارع الثورة',
        },
      ],
      subtotal: 400,
      discount: 0,
      total: 400,
      paymentMethod: 'cash',
      amountPaid: 400,
      change: 0,
      status: 'completed',
      hasShipping: true,
      shippingAmount: 30,
    },
    {
      id: 'inv-1002',
      invoiceNumber: 'INV-1002',
      date: `${yesterdayStr}T14:40:00.000Z`,
      employeeId: 'emp-3',
      employeeName: 'سارة خالد',
      items: [
        {
          productId: 'prod-w-3',
          productName: 'لحم بقري بلدي مفروم',
          unitType: 'kg',
          quantity: 1.5,
          unitPrice: 350,
          costPrice: 280,
          totalPrice: 525,
          totalCost: 420,
        },
        {
          productId: 'shipping-service',
          productName: 'خدمة شحن وتوصيل طلبات',
          unitType: 'piece',
          quantity: 1,
          unitPrice: 40,
          costPrice: 0,
          totalPrice: 40,
          totalCost: 0,
          isShipping: true,
          shippingNotes: 'شحن سريع عبر مندوب المحل',
        },
      ],
      subtotal: 565,
      discount: 0,
      total: 565,
      paymentMethod: 'card',
      amountPaid: 565,
      change: 0,
      status: 'completed',
      hasShipping: true,
      shippingAmount: 40,
    },
    {
      id: 'inv-1003',
      invoiceNumber: 'INV-1003',
      date: `${todayStr}T11:20:00.000Z`,
      employeeId: 'emp-2',
      employeeName: 'أحمد محمود',
      items: [
        {
          productId: 'prod-w-4',
          productName: 'جبن رومي قديم معتق',
          unitType: 'kg',
          quantity: 0.35,
          unitPrice: 270,
          costPrice: 210,
          totalPrice: 94.5,
          totalCost: 73.5,
        },
        {
          productId: 'shipping-service',
          productName: 'خدمة شحن وتوصيل طلبات',
          unitType: 'piece',
          quantity: 1,
          unitPrice: 25,
          costPrice: 0,
          totalPrice: 25,
          totalCost: 0,
          isShipping: true,
          shippingNotes: 'شحن طلب عميل - العمارة 12',
        },
      ],
      subtotal: 119.5,
      discount: 4.5,
      total: 115,
      paymentMethod: 'instapay',
      amountPaid: 115,
      change: 0,
      status: 'completed',
      hasShipping: true,
      shippingAmount: 25,
    },
  ];

  const demoExpenses: Expense[] = [
    {
      id: 'exp-1',
      category: 'rent',
      categoryName: 'إيجار المحل الشهري',
      amount: 3000,
      date: `${todayStr}`,
      description: 'إيجار مقر المتجر لشهر نوفمبر',
      recordedBy: 'المدير',
    },
    {
      id: 'exp-2',
      category: 'electricity',
      categoryName: 'فاتورة الكهرباء والتكييفات',
      amount: 850,
      date: `${todayStr}`,
      description: 'فاتورة كهرباء ثلاجات العرض والتكييف',
      recordedBy: 'المدير',
    },
  ];

  const demoAttendance: AttendanceRecord[] = [
    {
      id: 'att-1',
      employeeId: 'emp-2',
      employeeName: 'أحمد محمود',
      clockIn: `${yesterdayStr}T08:00:00.000Z`,
      clockOut: `${yesterdayStr}T16:00:00.000Z`,
      durationMinutes: 480,
      totalSalesInShift: 400,
      cashSalesInShift: 400,
      invoicesCount: 1,
      status: 'completed',
    },
  ];

  const demoNotes: EmployeeNote[] = [];
  const demoHRLogs: HRPerformanceRecord[] = [];

  // Demo Shipping Capital Deposits (رأس مال محفظة الشحن المودع من المدير)
  const demoShippingDeposits: ShippingCapitalDeposit[] = [
    {
      id: 'dep-1',
      amount: 3000,
      date: `${yesterdayStr}`,
      notes: 'إيداع رأس مال أولي مخصص لمحفظة الشحن وتغطية مصاريف المناديب',
      addedBy: 'المدير المسؤول',
    },
    {
      id: 'dep-2',
      amount: 2000,
      date: `${todayStr}`,
      notes: 'شحن رصيد المحفظة الإضافي',
      addedBy: 'المدير المسؤول',
    },
  ];

  const defaultSettings: StoreSettings = {
    storeName: 'سوبر ماركت النور والبركة',
    managerName: 'المدير المسؤول',
    currency: 'ج.م',
    address: 'القاهرة - مصر الجديدة - شارع النزهة',
    phone: '01012345678',
    footerMessage: 'شكراً لزيارتكم! نسعد دائماً بخدمتكم ورضاكم غايتنا.',
    initialSetupDone: true,
  };

  return {
    settings: defaultSettings,
    products: DEFAULT_PRODUCTS,
    categories: DEFAULT_CATEGORIES,
    invoices: demoInvoices,
    expenses: demoExpenses,
    employees: DEFAULT_EMPLOYEES,
    attendance: demoAttendance,
    notes: demoNotes,
    hrLogs: demoHRLogs,
    shippingDeposits: demoShippingDeposits,
  };
}

// Storage helpers
export const storage = {
  getSettings(): StoreSettings | null {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? JSON.parse(raw) : null;
  },
  saveSettings(settings: StoreSettings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  getProducts(): Product[] {
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return raw ? JSON.parse(raw) : [];
  },
  saveProducts(products: Product[]) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },

  getCategories(): Category[] {
    const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return raw ? JSON.parse(raw) : [];
  },
  saveCategories(categories: Category[]) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  },

  getInvoices(): Invoice[] {
    const raw = localStorage.getItem(STORAGE_KEYS.INVOICES);
    return raw ? JSON.parse(raw) : [];
  },
  saveInvoices(invoices: Invoice[]) {
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
  },

  getExpenses(): Expense[] {
    const raw = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    return raw ? JSON.parse(raw) : [];
  },
  saveExpenses(expenses: Expense[]) {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  },

  getEmployees(): Employee[] {
    const raw = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
    return raw ? JSON.parse(raw) : [];
  },
  saveEmployees(employees: Employee[]) {
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  },

  getAttendance(): AttendanceRecord[] {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    return raw ? JSON.parse(raw) : [];
  },
  saveAttendance(attendance: AttendanceRecord[]) {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
  },

  getNotes(): EmployeeNote[] {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTES);
    return raw ? JSON.parse(raw) : [];
  },
  saveNotes(notes: EmployeeNote[]) {
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  },

  getHRLogs(): HRPerformanceRecord[] {
    const raw = localStorage.getItem(STORAGE_KEYS.HR_LOGS);
    return raw ? JSON.parse(raw) : [];
  },
  saveHRLogs(logs: HRPerformanceRecord[]) {
    localStorage.setItem(STORAGE_KEYS.HR_LOGS, JSON.stringify(logs));
  },

  getActiveShift(): AttendanceRecord | null {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_SHIFT);
    return raw ? JSON.parse(raw) : null;
  },
  saveActiveShift(shift: AttendanceRecord | null) {
    if (shift) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_SHIFT, JSON.stringify(shift));
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SHIFT);
    }
  },

  getShippingDeposits(): ShippingCapitalDeposit[] {
    const raw = localStorage.getItem(STORAGE_KEYS.SHIPPING_DEPOSITS);
    return raw ? JSON.parse(raw) : [];
  },
  saveShippingDeposits(deposits: ShippingCapitalDeposit[]) {
    localStorage.setItem(STORAGE_KEYS.SHIPPING_DEPOSITS, JSON.stringify(deposits));
  },

  initializeWithDemoData() {
    const data = getInitialDemoState();
    this.saveSettings(data.settings);
    this.saveProducts(data.products);
    this.saveCategories(data.categories);
    this.saveInvoices(data.invoices);
    this.saveExpenses(data.expenses);
    this.saveEmployees(data.employees);
    this.saveAttendance(data.attendance);
    this.saveNotes(data.notes);
    this.saveHRLogs(data.hrLogs);
    this.saveShippingDeposits(data.shippingDeposits);
    return data;
  },

  exportFullBackup(): string {
    const backup = {
      settings: this.getSettings(),
      products: this.getProducts(),
      categories: this.getCategories(),
      invoices: this.getInvoices(),
      expenses: this.getExpenses(),
      employees: this.getEmployees(),
      attendance: this.getAttendance(),
      notes: this.getNotes(),
      hrLogs: this.getHRLogs(),
      shippingDeposits: this.getShippingDeposits(),
      exportedAt: new Date().toISOString(),
      version: '1.1.0',
    };
    return JSON.stringify(backup, null, 2);
  },

  importFullBackup(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data.products && data.categories && data.settings) {
        if (data.settings) this.saveSettings(data.settings);
        if (data.products) this.saveProducts(data.products);
        if (data.categories) this.saveCategories(data.categories);
        if (data.invoices) this.saveInvoices(data.invoices);
        if (data.expenses) this.saveExpenses(data.expenses);
        if (data.employees) this.saveEmployees(data.employees);
        if (data.attendance) this.saveAttendance(data.attendance);
        if (data.notes) this.saveNotes(data.notes);
        if (data.hrLogs) this.saveHRLogs(data.hrLogs);
        if (data.shippingDeposits) this.saveShippingDeposits(data.shippingDeposits);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Import failed', err);
      return false;
    }
  },

  clearAll() {
    localStorage.clear();
  }
};

export const soundEffects = {
  playBeep() {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  },

  playScanSuccess() {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1760, ctx.currentTime); // High pitch supermarket scanner beep
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {}
  },

  playSuccess() {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.12, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.2);
      });
    } catch {}
  },

  playWarning() {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(330, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {}
  }
};

export function exportToCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const BOM = '\uFEFF';
  const csvContent = [
    headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','),
    ...rows.map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
  ].join('\r\n');

  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
