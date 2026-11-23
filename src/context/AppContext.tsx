import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import { 
  StoreSettings, 
  Product, 
  Category, 
  Invoice, 
  InvoiceItem, 
  Expense, 
  Employee, 
  AttendanceRecord, 
  EmployeeNote, 
  HRPerformanceRecord, 
  ShippingCapitalDeposit,
  ShippingRecord,
  PaymentMethod,
  UserRole
} from '../types';
import { storage, soundEffects } from '../utils/storage';

export interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  isShipping?: boolean;
  shippingNotes?: string;
}

export type TabType = 'inventory' | 'sales' | 'profit_loss' | 'pos' | 'hr' | 'shipping';

interface AppContextType {
  // State
  settings: StoreSettings | null;
  currentUser: Employee | null;
  activeShift: AttendanceRecord | null;
  products: Product[];
  categories: Category[];
  invoices: Invoice[];
  expenses: Expense[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  notes: EmployeeNote[];
  hrLogs: HRPerformanceRecord[];
  shippingDeposits: ShippingCapitalDeposit[];
  currentTab: TabType;
  cart: CartItem[];
  lowStockProducts: Product[];
  lowStockCount: number;
  showShiftClosingModal: boolean;
  showEmployeeNoteModal: boolean;
  lastCompletedInvoice: Invoice | null;
  isReceiptModalOpen: boolean;

  // Setters & Nav
  setCurrentTab: (tab: TabType) => void;
  setShowShiftClosingModal: (show: boolean) => void;
  setShowEmployeeNoteModal: (show: boolean) => void;
  setIsReceiptModalOpen: (open: boolean) => void;

  // Auth & Shift
  login: (username: string, password: string) => { success: boolean; message?: string };
  logout: () => void;
  finishShiftAndLogout: (actualCashCounted?: number, notes?: string) => void;
  setupFirstTimeManager: (managerName: string, username: string, password: string, storeName: string, currency: string) => void;

  // Inventory
  addProduct: (product: Omit<Product, 'id' | 'updatedAt'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, newStock: number) => void;
  addCategory: (name: string, icon?: string, color?: string) => void;
  updateCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;

  // POS & Cart
  addToCart: (product: Product, quantity?: number, isShipping?: boolean, shippingNotes?: string) => void;
  updateCartItemQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  completeSale: (paymentMethod: PaymentMethod, discount: number, amountPaid: number, notes?: string) => Invoice | null;
  refundInvoice: (invoiceId: string, reason: string) => { success: boolean; message?: string };

  // Shipping
  addShippingDeposit: (amount: number, notes?: string) => void;
  deleteShippingDeposit: (id: string) => void;
  shippingRecords: ShippingRecord[];

  // Expenses & Accounting
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;

  // HR & Employees
  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  sendEmployeeNote: (category: EmployeeNote['category'], categoryLabel: string, message: string) => void;
  replyToNote: (noteId: string, reply: string, status?: 'read' | 'resolved') => void;
  addHRLog: (log: Omit<HRPerformanceRecord, 'id'>) => void;

  // System & Settings
  updateSettings: (updates: Partial<StoreSettings>) => void;
  resetToDemoData: () => void;
  importBackup: (jsonStr: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StoreSettings | null>(() => storage.getSettings());
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [activeShift, setActiveShift] = useState<AttendanceRecord | null>(() => storage.getActiveShift());
  const [products, setProducts] = useState<Product[]>(() => storage.getProducts());
  const [categories, setCategories] = useState<Category[]>(() => storage.getCategories());
  const [invoices, setInvoices] = useState<Invoice[]>(() => storage.getInvoices());
  const [expenses, setExpenses] = useState<Expense[]>(() => storage.getExpenses());
  const [employees, setEmployees] = useState<Employee[]>(() => storage.getEmployees());
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => storage.getAttendance());
  const [notes, setNotes] = useState<EmployeeNote[]>(() => storage.getNotes());
  const [hrLogs, setHrLogs] = useState<HRPerformanceRecord[]>(() => storage.getHRLogs());
  const [shippingDeposits, setShippingDeposits] = useState<ShippingCapitalDeposit[]>(() => storage.getShippingDeposits());

  // UI state
  const [currentTab, setCurrentTab] = useState<TabType>('pos');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showShiftClosingModal, setShowShiftClosingModal] = useState<boolean>(false);
  const [showEmployeeNoteModal, setShowEmployeeNoteModal] = useState<boolean>(false);
  const [lastCompletedInvoice, setLastCompletedInvoice] = useState<Invoice | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);

  // Sync state to LocalStorage
  useEffect(() => {
    if (settings) storage.saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    storage.saveProducts(products);
  }, [products]);

  useEffect(() => {
    storage.saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    storage.saveInvoices(invoices);
  }, [invoices]);

  useEffect(() => {
    storage.saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    storage.saveEmployees(employees);
  }, [employees]);

  useEffect(() => {
    storage.saveAttendance(attendance);
  }, [attendance]);

  useEffect(() => {
    storage.saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    storage.saveHRLogs(hrLogs);
  }, [hrLogs]);

  useEffect(() => {
    storage.saveShippingDeposits(shippingDeposits);
  }, [shippingDeposits]);

  useEffect(() => {
    storage.saveActiveShift(activeShift);
  }, [activeShift]);

  // Derived low stock items
  const lowStockProducts = useMemo(() => {
    return products.filter(p => p.currentStock <= p.minStockThreshold);
  }, [products]);

  const lowStockCount = lowStockProducts.length;

  // Derived Shipping Transactions from Invoices
  const shippingRecords = useMemo<ShippingRecord[]>(() => {
    const list: ShippingRecord[] = [];
    invoices.forEach(inv => {
      inv.items.forEach(it => {
        if (it.isShipping) {
          list.push({
            id: `ship-${inv.id}-${it.productId}`,
            invoiceId: inv.id,
            invoiceNumber: inv.invoiceNumber,
            date: inv.date,
            amount: it.totalPrice,
            cashierName: inv.employeeName,
            notes: it.shippingNotes || inv.notes,
            status: inv.status,
          });
        }
      });
    });
    return list;
  }, [invoices]);

  // First-time Manager Setup
  const setupFirstTimeManager = (
    managerName: string, 
    username: string, 
    password: string, 
    storeName: string, 
    currency: string
  ) => {
    const managerId = `emp-${Date.now()}`;
    const newManager: Employee = {
      id: managerId,
      name: managerName,
      username: username.trim().toLowerCase(),
      password: password,
      role: 'manager',
      phone: '',
      salaryType: 'monthly',
      salaryAmount: 10000,
      hireDate: new Date().toISOString().split('T')[0],
      isActive: true,
      notes: 'المدير العام والمؤسس',
    };

    const newSettings: StoreSettings = {
      storeName: storeName.trim(),
      managerName: managerName.trim(),
      currency: currency || 'ج.م',
      initialSetupDone: true,
    };

    const updatedEmployees = [newManager];
    const initialCategories = categories.length > 0 ? categories : [
      { id: 'cat-1', name: 'أصناف عامة', icon: 'ShoppingBag', color: 'emerald' }
    ];

    setSettings(newSettings);
    setEmployees(updatedEmployees);
    setCategories(initialCategories);

    storage.saveSettings(newSettings);
    storage.saveEmployees(updatedEmployees);
    storage.saveCategories(initialCategories);
  };

  // Reset to rich demo data
  const resetToDemoData = () => {
    const demo = storage.initializeWithDemoData();
    setSettings(demo.settings);
    setProducts(demo.products);
    setCategories(demo.categories);
    setInvoices(demo.invoices);
    setExpenses(demo.expenses);
    setEmployees(demo.employees);
    setAttendance(demo.attendance);
    setNotes(demo.notes);
    setHrLogs(demo.hrLogs);
    setShippingDeposits(demo.shippingDeposits);
    setCart([]);
    setCurrentUser(null);
    setActiveShift(null);
    storage.saveActiveShift(null);
  };

  // Import full JSON backup
  const importBackup = (jsonStr: string): boolean => {
    const ok = storage.importFullBackup(jsonStr);
    if (ok) {
      setSettings(storage.getSettings());
      setProducts(storage.getProducts());
      setCategories(storage.getCategories());
      setInvoices(storage.getInvoices());
      setExpenses(storage.getExpenses());
      setEmployees(storage.getEmployees());
      setAttendance(storage.getAttendance());
      setNotes(storage.getNotes());
      setHrLogs(storage.getHRLogs());
      setShippingDeposits(storage.getShippingDeposits());
      return true;
    }
    return false;
  };

  // Authentication: Login & Clock-In
  const login = (username: string, pass: string): { success: boolean; message?: string } => {
    const cleanUser = username.trim().toLowerCase();
    const found = employees.find(
      e => e.username.toLowerCase() === cleanUser && e.password === pass && e.isActive
    );

    if (!found) {
      return { success: false, message: 'اسم المستخدم أو كلمة المرور غير صحيحة، أو الحساب معطل' };
    }

    const clockInTimestamp = new Date().toISOString();
    const newShiftRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      employeeId: found.id,
      employeeName: found.name,
      clockIn: clockInTimestamp,
      totalSalesInShift: 0,
      cashSalesInShift: 0,
      invoicesCount: 0,
      status: 'active',
    };

    setCurrentUser(found);
    setActiveShift(newShiftRecord);
    setAttendance(prev => [newShiftRecord, ...prev]);

    // Role-Based initial tab
    setCurrentTab('pos');

    soundEffects.playSuccess();
    return { success: true };
  };

  const logout = () => {
    setShowShiftClosingModal(true);
  };

  const finishShiftAndLogout = (actualCashCounted?: number, notes?: string) => {
    if (activeShift) {
      const clockOutTimestamp = new Date().toISOString();
      const inTime = new Date(activeShift.clockIn).getTime();
      const outTime = new Date(clockOutTimestamp).getTime();
      const durationMins = Math.max(1, Math.round((outTime - inTime) / (1000 * 60)));

      const expectedCash = activeShift.cashSalesInShift || 0;
      const actualCash = actualCashCounted !== undefined ? actualCashCounted : expectedCash;
      const difference = +(actualCash - expectedCash).toFixed(2);

      setAttendance(prev =>
        prev.map(item =>
          item.id === activeShift.id
            ? {
                ...item,
                clockOut: clockOutTimestamp,
                durationMinutes: durationMins,
                actualCashInDrawer: actualCash,
                cashDifference: difference,
                closingNotes: notes,
                status: 'completed',
              }
            : item
        )
      );
    }

    setActiveShift(null);
    setCurrentUser(null);
    setCart([]);
    setShowShiftClosingModal(false);
  };

  // Inventory Management
  const addProduct = (data: Omit<Product, 'id' | 'updatedAt'>) => {
    const newProduct: Product = {
      ...data,
      id: `prod-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setProducts(prev => [newProduct, ...prev]);
    soundEffects.playBeep();
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const adjustStock = (id: string, newStock: number) => {
    setProducts(prev =>
      prev.map(p =>
        p.id === id ? { ...p, currentStock: Math.max(0, newStock), updatedAt: new Date().toISOString() } : p
      )
    );
  };

  const addCategory = (name: string, icon = 'Tag', color = 'emerald') => {
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
      icon,
      color,
    };
    setCategories(prev => [...prev, newCat]);
  };

  const updateCategory = (id: string, name: string) => {
    setCategories(prev => prev.map(c => (c.id === id ? { ...c, name: name.trim() } : c)));
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // Cart & POS
  const addToCart = (product: Product, quantity = 1, isShipping = false, shippingNotes?: string) => {
    soundEffects.playBeep();
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: +(item.quantity + quantity).toFixed(3), shippingNotes: shippingNotes || item.shippingNotes }
            : item
        );
      }
      return [
        ...prev,
        {
          product,
          quantity: +quantity.toFixed(3),
          unitPrice: product.sellingPrice,
          costPrice: product.costPrice,
          isShipping,
          shippingNotes,
        },
      ];
    });
  };

  const updateCartItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.product.id === productId ? { ...item, quantity: +quantity.toFixed(3) } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Complete Sale & Invoice Generation
  const completeSale = (
    paymentMethod: PaymentMethod,
    discount: number,
    amountPaid: number,
    notesStr?: string
  ): Invoice | null => {
    if (cart.length === 0 || !currentUser) return null;

    const subtotal = cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const finalTotal = Math.max(0, subtotal - (discount || 0));
    const paid = paymentMethod === 'cash' ? Math.max(amountPaid, finalTotal) : finalTotal;
    const change = paymentMethod === 'cash' ? Math.max(0, paid - finalTotal) : 0;

    let hasShipping = false;
    let shippingAmount = 0;

    // Build Invoice Items
    const items: InvoiceItem[] = cart.map(item => {
      if (item.isShipping) {
        hasShipping = true;
        shippingAmount += item.quantity * item.unitPrice;
      }
      return {
        productId: item.product.id,
        productName: item.product.name,
        unitType: item.product.unitType,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        costPrice: item.costPrice,
        totalPrice: +(item.quantity * item.unitPrice).toFixed(2),
        totalCost: +(item.quantity * item.costPrice).toFixed(2),
        isShipping: item.isShipping,
        shippingNotes: item.shippingNotes,
      };
    });

    const invoiceNumber = `INV-${1000 + invoices.length + 1}`;
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      date: new Date().toISOString(),
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      items,
      subtotal: +subtotal.toFixed(2),
      discount: +discount.toFixed(2),
      total: +finalTotal.toFixed(2),
      paymentMethod,
      amountPaid: +paid.toFixed(2),
      change: +change.toFixed(2),
      status: 'completed',
      notes: notesStr,
      hasShipping,
      shippingAmount,
    };

    // Deduct stock from inventory (only for non-shipping products)
    setProducts(prev =>
      prev.map(prod => {
        const soldItem = cart.find(ci => ci.product.id === prod.id && !ci.isShipping);
        if (soldItem) {
          const newStock = Math.max(0, +(prod.currentStock - soldItem.quantity).toFixed(3));
          return {
            ...prod,
            currentStock: newStock,
            updatedAt: new Date().toISOString(),
          };
        }
        return prod;
      })
    );

    // Save invoice
    setInvoices(prev => [newInvoice, ...prev]);

    // Update active shift stats
    if (activeShift) {
      const isCash = paymentMethod === 'cash';
      setActiveShift(prev =>
        prev
          ? {
              ...prev,
              totalSalesInShift: +(prev.totalSalesInShift + finalTotal).toFixed(2),
              cashSalesInShift: isCash ? +(prev.cashSalesInShift + finalTotal).toFixed(2) : prev.cashSalesInShift,
              invoicesCount: prev.invoicesCount + 1,
            }
          : null
      );
      setAttendance(prev =>
        prev.map(att =>
          att.id === activeShift.id
            ? {
                ...att,
                totalSalesInShift: +(att.totalSalesInShift + finalTotal).toFixed(2),
                cashSalesInShift: isCash ? +(att.cashSalesInShift + finalTotal).toFixed(2) : att.cashSalesInShift,
                invoicesCount: att.invoicesCount + 1,
              }
            : att
        )
      );
    }

    setCart([]);
    setLastCompletedInvoice(newInvoice);
    setIsReceiptModalOpen(true);

    soundEffects.playSuccess();
    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
    } catch {}

    return newInvoice;
  };

  // Refund / Returns Handling
  const refundInvoice = (invoiceId: string, reason: string): { success: boolean; message?: string } => {
    const targetInvoice = invoices.find(inv => inv.id === invoiceId);
    if (!targetInvoice) {
      return { success: false, message: 'الفاتورة غير موجودة' };
    }
    if (targetInvoice.status === 'refunded') {
      return { success: false, message: 'تم إرجاع هذه الفاتورة مسبقاً' };
    }

    // Return stock to inventory
    setProducts(prev =>
      prev.map(prod => {
        const item = targetInvoice.items.find(i => i.productId === prod.id && !i.isShipping);
        if (item) {
          return {
            ...prod,
            currentStock: +(prod.currentStock + item.quantity).toFixed(3),
            updatedAt: new Date().toISOString(),
          };
        }
        return prod;
      })
    );

    // Mark invoice as refunded
    setInvoices(prev =>
      prev.map(inv =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'refunded',
              refundedAt: new Date().toISOString(),
              refundedReason: reason,
              refundedBy: currentUser?.name || 'المدير',
            }
          : inv
      )
    );

    soundEffects.playWarning();
    return { success: true, message: `تم إرجاع الفاتورة ${targetInvoice.invoiceNumber} واستعادة الأصناف للمخزن بنجاح.` };
  };

  // Shipping Capital Deposits
  const addShippingDeposit = (amount: number, notes?: string) => {
    const newDep: ShippingCapitalDeposit = {
      id: `dep-${Date.now()}`,
      amount,
      date: new Date().toISOString().split('T')[0],
      notes: notes || 'إيداع رأس مال لمحفظة الشحن',
      addedBy: currentUser?.name || 'المدير المسؤول',
    };
    setShippingDeposits(prev => [newDep, ...prev]);
    soundEffects.playSuccess();
  };

  const deleteShippingDeposit = (id: string) => {
    setShippingDeposits(prev => prev.filter(d => d.id !== id));
  };

  // Expenses
  const addExpense = (data: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...data,
      id: `exp-${Date.now()}`,
    };
    setExpenses(prev => [newExpense, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  // HR & Employees
  const addEmployee = (data: Omit<Employee, 'id'>) => {
    const newEmp: Employee = {
      ...data,
      id: `emp-${Date.now()}`,
    };
    setEmployees(prev => [...prev, newEmp]);
  };

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    setEmployees(prev => prev.map(e => (e.id === id ? { ...e, ...updates } : e)));
    if (currentUser && currentUser.id === id) {
      setCurrentUser(prev => (prev ? { ...prev, ...updates } : null));
    }
  };

  const deleteEmployee = (id: string) => {
    setEmployees(prev => prev.filter(e => e.id !== id));
  };

  const sendEmployeeNote = (
    category: EmployeeNote['category'],
    categoryLabel: string,
    message: string
  ) => {
    if (!currentUser) return;
    const newNote: EmployeeNote = {
      id: `note-${Date.now()}`,
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      date: new Date().toISOString(),
      category,
      categoryLabel,
      message,
      status: 'unread',
    };
    setNotes(prev => [newNote, ...prev]);
    setShowEmployeeNoteModal(false);
    soundEffects.playSuccess();
  };

  const replyToNote = (noteId: string, reply: string, status: 'read' | 'resolved' = 'resolved') => {
    setNotes(prev =>
      prev.map(n =>
        n.id === noteId ? { ...n, managerReply: reply, status } : n
      )
    );
  };

  const addHRLog = (data: Omit<HRPerformanceRecord, 'id'>) => {
    const newRecord: HRPerformanceRecord = {
      ...data,
      id: `hr-${Date.now()}`,
    };
    setHrLogs(prev => [newRecord, ...prev]);
  };

  const updateSettings = (updates: Partial<StoreSettings>) => {
    setSettings(prev => (prev ? { ...prev, ...updates } : null));
  };

  const value = {
    settings,
    currentUser,
    activeShift,
    products,
    categories,
    invoices,
    expenses,
    employees,
    attendance,
    notes,
    hrLogs,
    shippingDeposits,
    currentTab,
    cart,
    lowStockProducts,
    lowStockCount,
    showShiftClosingModal,
    showEmployeeNoteModal,
    lastCompletedInvoice,
    isReceiptModalOpen,
    setCurrentTab,
    setShowShiftClosingModal,
    setShowEmployeeNoteModal,
    setIsReceiptModalOpen,
    login,
    logout,
    finishShiftAndLogout,
    setupFirstTimeManager,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    addCategory,
    updateCategory,
    deleteCategory,
    addToCart,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,
    completeSale,
    refundInvoice,
    addShippingDeposit,
    deleteShippingDeposit,
    shippingRecords,
    addExpense,
    deleteExpense,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    sendEmployeeNote,
    replyToNote,
    addHRLog,
    updateSettings,
    resetToDemoData,
    importBackup,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
