import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Clock, 
  MessageSquare, 
  Award, 
  KeyRound, 
  Edit2, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  Calendar, 
  DollarSign, 
  Phone, 
  ShieldCheck, 
  User, 
  Send,
  Plus,
  Coins,
  Settings,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Employee, EmployeeNote, HRPerformanceRecord, UserRole } from '../types';

export const HRSettingsTab: React.FC = () => {
  const {
    employees,
    attendance,
    notes,
    hrLogs,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    replyToNote,
    addHRLog,
    settings,
    updateSettings,
    currentUser,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'performance_daily' | 'employees' | 'attendance' | 'notes' | 'performance' | 'store_settings'>('performance_daily');
  const [selectedPerformanceDate, setSelectedPerformanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedPerformanceEmployee, setSelectedPerformanceEmployee] = useState<string>('all');

  // Employee Add/Edit Modal
  const [isEmpModalOpen, setIsEmpModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [empName, setEmpName] = useState('');
  const [empUsername, setEmpUsername] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empRole, setEmpRole] = useState<UserRole>('employee');
  const [empPhone, setEmpPhone] = useState('');
  const [empSalaryType, setEmpSalaryType] = useState<'monthly' | 'daily'>('monthly');
  const [empSalaryAmount, setEmpSalaryAmount] = useState('');
  const [empFormError, setEmpFormError] = useState('');

  // Performance Log Modal
  const [isPerfModalOpen, setIsPerfModalOpen] = useState(false);
  const [perfEmpId, setPerfEmpId] = useState(employees[0]?.id || '');
  const [perfType, setPerfType] = useState<HRPerformanceRecord['type']>('bonus');
  const [perfAmount, setPerfAmount] = useState('');
  const [perfNotes, setPerfNotes] = useState('');

  // Note Reply Modal
  const [activeReplyingNote, setActiveReplyingNote] = useState<EmployeeNote | null>(null);
  const [replyText, setReplyText] = useState('');

  // Store Settings Form State
  const [storeName, setStoreName] = useState(settings?.storeName || '');
  const [managerName, setManagerName] = useState(settings?.managerName || '');
  const [storePhone, setStorePhone] = useState(settings?.phone || '');
  const [storeAddress, setStoreAddress] = useState(settings?.address || '');
  const [storeFooter, setStoreFooter] = useState(settings?.footerMessage || '');

  const currency = settings?.currency || 'ج.م';

  // Open Add Employee Modal
  const handleOpenAddEmp = () => {
    setEditingEmp(null);
    setEmpName('');
    setEmpUsername('');
    setEmpPassword('');
    setEmpRole('employee');
    setEmpPhone('');
    setEmpSalaryType('monthly');
    setEmpSalaryAmount('');
    setEmpFormError('');
    setIsEmpModalOpen(true);
  };

  // Open Edit Employee Modal
  const handleOpenEditEmp = (emp: Employee) => {
    setEditingEmp(emp);
    setEmpName(emp.name);
    setEmpUsername(emp.username);
    setEmpPassword(emp.password);
    setEmpRole(emp.role);
    setEmpPhone(emp.phone || '');
    setEmpSalaryType(emp.salaryType);
    setEmpSalaryAmount(emp.salaryAmount.toString());
    setEmpFormError('');
    setIsEmpModalOpen(true);
  };

  // Save Employee
  const handleSaveEmp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim() || !empUsername.trim() || !empPassword.trim()) {
      setEmpFormError('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    const cleanUser = empUsername.trim().toLowerCase();
    const existing = employees.find(
      e => e.username.toLowerCase() === cleanUser && (!editingEmp || e.id !== editingEmp.id)
    );
    if (existing) {
      setEmpFormError('اسم المستخدم هذا مستخدم بالفعل لموظف آخر');
      return;
    }

    const salary = parseFloat(empSalaryAmount) || 0;

    if (editingEmp) {
      updateEmployee(editingEmp.id, {
        name: empName.trim(),
        username: cleanUser,
        password: empPassword.trim(),
        role: empRole,
        phone: empPhone.trim(),
        salaryType: empSalaryType,
        salaryAmount: salary,
      });
    } else {
      addEmployee({
        name: empName.trim(),
        username: cleanUser,
        password: empPassword.trim(),
        role: empRole,
        phone: empPhone.trim(),
        salaryType: empSalaryType,
        salaryAmount: salary,
        hireDate: new Date().toISOString().split('T')[0],
        isActive: true,
      });
    }

    setIsEmpModalOpen(false);
  };

  // Save Performance Log
  const handleSavePerf = (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmp = employees.find(e => e.id === perfEmpId);
    if (!targetEmp) return;

    const typeLabels = {
      bonus: 'مكافأة مالية',
      deduction: 'خصم جزائي',
      warning: 'لفت نظر / إنذار',
      appraisal: 'تقييم أداء إيجابي',
    };

    addHRLog({
      employeeId: targetEmp.id,
      employeeName: targetEmp.name,
      date: new Date().toISOString().split('T')[0],
      type: perfType,
      typeLabel: typeLabels[perfType],
      amount: parseFloat(perfAmount) || undefined,
      notes: perfNotes.trim(),
    });

    setIsPerfModalOpen(false);
    setPerfNotes('');
    setPerfAmount('');
  };

  // Handle Note Reply
  const handleSendReply = () => {
    if (!activeReplyingNote || !replyText.trim()) return;
    replyToNote(activeReplyingNote.id, replyText.trim(), 'resolved');
    setActiveReplyingNote(null);
    setReplyText('');
  };

  // Save Store Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      storeName: storeName.trim(),
      managerName: managerName.trim(),
      phone: storePhone.trim(),
      address: storeAddress.trim(),
      footerMessage: storeFooter.trim(),
    });
    alert('تم حفظ وتحديث إعدادات المتجر بنجاح!');
  };

  return (
    <div className="pb-24 pt-3 px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-800 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            <span>إدارة الموظفين والرواتب والورديات (HR)</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            حسابات الدخول، مسير الرواتب المرتبط بقائمة الدخل، سجلات الحضور، وملاحظات الأداء
          </p>
        </div>

        <button
          onClick={handleOpenAddEmp}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md shadow-emerald-200 transition flex items-center gap-1.5 active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          <span>إضافة موظف جديد</span>
        </button>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex overflow-x-auto gap-1 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm hide-scrollbar">
        <button
          onClick={() => setActiveSubTab('performance_daily')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs whitespace-nowrap transition flex items-center justify-center gap-1.5 ${
            activeSubTab === 'performance_daily' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>أداء الموظفين وإغلاق الخزينة اليومي</span>
        </button>

        <button
          onClick={() => setActiveSubTab('employees')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs whitespace-nowrap transition flex items-center justify-center gap-1.5 ${
            activeSubTab === 'employees' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>حسابات الموظفين والرواتب ({employees.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('attendance')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs whitespace-nowrap transition flex items-center justify-center gap-1.5 ${
            activeSubTab === 'attendance' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>سجل الحضور والانصراف ({attendance.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('notes')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs whitespace-nowrap transition flex items-center justify-center gap-1.5 ${
            activeSubTab === 'notes' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>ملاحظات الموظفين ({notes.filter(n => n.status === 'unread').length} جديدة)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('performance')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs whitespace-nowrap transition flex items-center justify-center gap-1.5 ${
            activeSubTab === 'performance' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>المكافآت والخصومات ({hrLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('store_settings')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs whitespace-nowrap transition flex items-center justify-center gap-1.5 ${
            activeSubTab === 'store_settings' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>إعدادات المتجر</span>
        </button>
      </div>

      {/* Subtab 0: Detailed Daily Employee Performance & Cash Drawer */}
      {activeSubTab === 'performance_daily' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <label className="text-xs font-bold text-slate-700">تصفية حسب اليوم:</label>
              <input
                type="date"
                value={selectedPerformanceDate}
                onChange={(e) => setSelectedPerformanceDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 font-bold text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-500" />
              <label className="text-xs font-bold text-slate-700">الموظف:</label>
              <select
                value={selectedPerformanceEmployee}
                onChange={(e) => setSelectedPerformanceEmployee(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 font-bold text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              >
                <option value="all">جميع الموظفين</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.role === 'manager' ? 'المدير' : 'كاشير'})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Daily Performance Records */}
          {(() => {
            const dayRecords = attendance.filter(rec => {
              const recDate = new Date(rec.clockIn).toISOString().split('T')[0];
              const matchesDate = !selectedPerformanceDate || recDate === selectedPerformanceDate;
              const matchesEmp = selectedPerformanceEmployee === 'all' || rec.employeeId === selectedPerformanceEmployee;
              return matchesDate && matchesEmp;
            });

            if (dayRecords.length === 0) {
              return (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center text-slate-400 text-xs font-semibold">
                  لا توجد سجلات ورديات أو تسجيل خروج مسجلة في هذا اليوم
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dayRecords.map((rec) => {
                  const inDate = new Date(rec.clockIn);
                  const outDate = rec.clockOut ? new Date(rec.clockOut) : null;
                  const diff = rec.cashDifference ?? 0;
                  const hasDrawerData = rec.actualCashInDrawer !== undefined;

                  return (
                    <div
                      key={rec.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3"
                    >
                      {/* Top Header of Record */}
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-700">
                            <User className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div>
                            <div className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                              <span>{rec.employeeName}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                rec.status === 'active' ? 'bg-emerald-100 text-emerald-800 animate-pulse' : 'bg-slate-100 text-slate-600'
                              }`}>
                                {rec.status === 'active' ? 'وردية جارية' : 'وردية منتهية ومغلقة'}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {inDate.toLocaleDateString('ar-EG')}
                            </div>
                          </div>
                        </div>

                        {/* Shift Times */}
                        <div className="text-left text-xs">
                          <div className="text-slate-500">
                            الدخول: <b className="text-slate-800">{inDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</b>
                          </div>
                          {outDate ? (
                            <div className="text-slate-500">
                              الخروج: <b className="text-slate-800">{outDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</b>
                            </div>
                          ) : (
                            <div className="text-emerald-600 font-bold">لم يسجل خروج بعد</div>
                          )}
                        </div>
                      </div>

                      {/* Performance Metrics */}
                      <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center text-xs">
                        <div>
                          <div className="text-slate-400 font-medium text-[10px]">مبيعات الوردية</div>
                          <div className="font-black text-slate-900 mt-0.5">
                            {(rec.totalSalesInShift || 0).toLocaleString('ar-EG')} {currency}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400 font-medium text-[10px]">نقدية السيستم</div>
                          <div className="font-black text-emerald-700 mt-0.5">
                            {(rec.cashSalesInShift || 0).toLocaleString('ar-EG')} {currency}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400 font-medium text-[10px]">مدة العمل</div>
                          <div className="font-bold text-slate-700 mt-0.5">
                            {rec.durationMinutes ? `${Math.floor(rec.durationMinutes / 60)}س و ${rec.durationMinutes % 60}د` : 'جارية'}
                          </div>
                        </div>
                      </div>

                      {/* Cash Reconciliation Status (عجز أو فائض الخزينة) */}
                      {hasDrawerData ? (
                        <div className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                          diff === 0
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : diff > 0
                            ? 'bg-blue-50 border-blue-200 text-blue-900'
                            : 'bg-rose-50 border-rose-200 text-rose-900'
                        }`}>
                          <div className="flex items-center justify-between font-bold">
                            <span className="flex items-center gap-1">
                              {diff === 0 ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4" />}
                              <span>حالة مطابقة الخزينة:</span>
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[11px] font-black ${
                              diff === 0 ? 'bg-emerald-200 text-emerald-900' : diff > 0 ? 'bg-blue-200 text-blue-900' : 'bg-rose-200 text-rose-900'
                            }`}>
                              {diff === 0 ? 'مطابقة تامة ✅' : diff > 0 ? `فائض: +${diff.toFixed(2)} ${currency}` : `عجز: -${Math.abs(diff).toFixed(2)} ${currency}`}
                            </span>
                          </div>

                          <div className="flex justify-between text-[11px] pt-1 border-t border-black/5">
                            <span>المبلغ الفعلي المعدود بالدرج:</span>
                            <b>{(rec.actualCashInDrawer || 0).toFixed(2)} {currency}</b>
                          </div>

                          {rec.closingNotes && (
                            <div className="text-[11px] text-slate-600 pt-1">
                              ملاحظة الكاشير: <i>"{rec.closingNotes}"</i>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-xs text-center font-medium">
                          لم يتم إدخال مبالغ تقفيل الخزينة أو الوردية لا تزال جارية
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      {/* Subtab 1: Accounts & Payroll */}
      {activeSubTab === 'employees' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {employees.map((emp) => {
            const isManager = emp.role === 'manager';
            const empLogs = hrLogs.filter(l => l.employeeId === emp.id);

            return (
              <div
                key={emp.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                        isManager ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {isManager ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-800">{emp.name}</h4>
                        <div className="text-[11px] font-mono text-slate-400 dir-ltr text-right">
                          @{emp.username}
                        </div>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isManager ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {isManager ? 'المدير' : 'كاشير'}
                    </span>
                  </div>

                  {/* Salary & Details */}
                  <div className="mt-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-semibold">الراتب المتفق عليه:</span>
                      <span className="font-black text-emerald-700">
                        {emp.salaryAmount.toLocaleString('ar-EG')} {currency}
                        <span className="text-[10px] font-medium text-slate-400 mr-1">
                          /{emp.salaryType === 'monthly' ? 'شهري' : 'يومي'}
                        </span>
                      </span>
                    </div>

                    {emp.phone && (
                      <div className="flex justify-between items-center text-slate-600">
                        <span className="text-slate-400">الهاتف:</span>
                        <span className="font-mono dir-ltr">{emp.phone}</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-slate-600">
                      <span className="text-slate-400">تاريخ التعيين:</span>
                      <span>{emp.hireDate}</span>
                    </div>
                  </div>

                  {/* Private HR Notes preview */}
                  {emp.notes && (
                    <div className="mt-2 text-[11px] text-slate-500 bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                      <b className="text-amber-800">ملاحظات الإدارة:</b> {emp.notes}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setPerfEmpId(emp.id);
                      setIsPerfModalOpen(true);
                    }}
                    className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>تسجيل مكافأة/خصم</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditEmp(emp)}
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="تعديل بيانات الحساب"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {!isManager && (
                      <button
                        onClick={() => {
                          if (confirm(`هل أنت متأكد من حذف حساب الموظف "${emp.name}"؟`)) {
                            deleteEmployee(emp.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="حذف الحساب"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Subtab 2: Attendance & Shift Logs */}
      {activeSubTab === 'attendance' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-sm sm:text-base text-slate-800 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>سجل الحضور والانصراف والورديات (ساعة بساعة)</span>
            </h3>
            <span className="text-xs text-slate-500">
              تسجيل تلقائي لحظة تسجيل الدخول والخروج
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">الموظف</th>
                  <th className="py-2.5 px-3">وقت الدخول (Clock-In)</th>
                  <th className="py-2.5 px-3">وقت الخروج (Clock-Out)</th>
                  <th className="py-2.5 px-3">مدة الوردية</th>
                  <th className="py-2.5 px-3">مبيعات الوردية</th>
                  <th className="py-2.5 px-3">الفواتير</th>
                  <th className="py-2.5 px-3">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendance.map((rec) => {
                  const isActive = rec.status === 'active';
                  const inDate = new Date(rec.clockIn);
                  const outDate = rec.clockOut ? new Date(rec.clockOut) : null;

                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-3 font-bold text-slate-800">{rec.employeeName}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {inDate.toLocaleDateString('ar-EG')} - {inDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {outDate 
                          ? `${outDate.toLocaleDateString('ar-EG')} - ${outDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`
                          : <span className="text-emerald-600 font-bold">نشطة حالياً...</span>
                        }
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">
                        {rec.durationMinutes 
                          ? `${Math.floor(rec.durationMinutes / 60)}س و ${rec.durationMinutes % 60}د`
                          : 'مستمرة'}
                      </td>
                      <td className="py-3 px-3 font-black text-emerald-800">
                        {(rec.totalSalesInShift || 0).toLocaleString('ar-EG')} {currency}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {rec.invoicesCount || 0} فاتورة
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isActive ? 'bg-emerald-100 text-emerald-800 animate-pulse' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {isActive ? 'داخل الوردية' : 'مكتملة'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 3: Employee Notes Inbox */}
      {activeSubTab === 'notes' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-sm sm:text-base text-slate-800 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-500" />
              <span>صندوق ملاحظات وطلبات الموظفين</span>
            </h3>
            <span className="text-xs text-slate-400">
              الرسائل المرسلة من الكاشير أثناء الوردية
            </span>
          </div>

          {notes.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs font-semibold">
              لا توجد ملاحظات أو طلبات مسجلة
            </div>
          ) : (
            <div className="space-y-3">
              {notes.map((note) => {
                const isUnread = note.status === 'unread';

                return (
                  <div
                    key={note.id}
                    className={`p-3.5 rounded-2xl border transition space-y-2 ${
                      isUnread ? 'bg-amber-50/40 border-amber-200' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-800">{note.employeeName}</span>
                        <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-md">
                          {note.categoryLabel}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(note.date).toLocaleString('ar-EG')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      {note.message}
                    </p>

                    {/* Manager Reply if exists */}
                    {note.managerReply && (
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800">
                        <b className="text-emerald-700 block mb-0.5">رد الإدارة:</b>
                        <span>{note.managerReply}</span>
                      </div>
                    )}

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => {
                          setActiveReplyingNote(note);
                          setReplyText(note.managerReply || '');
                        }}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1 rounded-xl transition"
                      >
                        {note.managerReply ? 'تعديل الرد' : 'الرد على الملاحظة'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Subtab 4: Performance & Bonuses/Deductions */}
      {activeSubTab === 'performance' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-sm sm:text-base text-slate-800 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>سجل تقييمات الأداء والمكافآت والخصومات</span>
            </h3>
            <button
              onClick={() => setIsPerfModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>تسجيل تقييم / مكافأة</span>
            </button>
          </div>

          {hrLogs.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs font-semibold">
              لا توجد سجلات مكافآت أو خصومات بعد
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {hrLogs.map((log) => {
                const isBonus = log.type === 'bonus';
                const isDeduction = log.type === 'deduction';

                return (
                  <div key={log.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-800">{log.employeeName}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isBonus 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : isDeduction 
                            ? 'bg-rose-100 text-rose-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {log.typeLabel}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1 text-xs">{log.notes}</p>
                      <span className="text-[10px] text-slate-400">التاريخ: {log.date}</span>
                    </div>

                    {log.amount && (
                      <div className={`text-sm font-black ${isBonus ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isBonus ? `+${log.amount}` : `-${log.amount}`} {currency}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Subtab 5: Store & Manager Settings */}
      {activeSubTab === 'store_settings' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 max-w-2xl mx-auto">
          <h3 className="font-extrabold text-base text-slate-800 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-600" />
            <span>بيانات المتجر ورأس الفاتورة والمدير</span>
          </h3>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">اسم المتجر / المحل *</label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">اسم المدير المسؤول *</label>
              <input
                type="text"
                required
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">هاتف المتجر (للفاتورة)</label>
                <input
                  type="text"
                  value={storePhone}
                  onChange={(e) => setStorePhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none dir-ltr text-right"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">العنوان (للفاتورة)</label>
                <input
                  type="text"
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">عبارة تذييل الفاتورة (Footer Note)</label>
              <input
                type="text"
                value={storeFooter}
                onChange={(e) => setStoreFooter(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="pt-2 text-left">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md shadow-emerald-200 transition"
              >
                حفظ التعديلات
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Employee Modal */}
      {isEmpModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                <h3 className="font-extrabold text-sm sm:text-base">
                  {editingEmp ? 'تعديل بيانات الحساب' : 'إضافة موظف / كاشير جديد'}
                </h3>
              </div>
              <button
                onClick={() => setIsEmpModalOpen(false)}
                className="p-1 rounded text-emerald-200 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEmp} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
              {empFormError && (
                <div className="bg-rose-50 text-rose-700 text-xs font-bold p-2.5 rounded-xl border border-rose-200">
                  {empFormError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم الموظف الكامل *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: حسام الدين محمود"
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">اسم الدخول (Username) *</label>
                  <input
                    type="text"
                    required
                    placeholder="hossam"
                    value={empUsername}
                    onChange={(e) => setEmpUsername(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">كلمة المرور *</label>
                  <input
                    type="text"
                    required
                    placeholder="123456"
                    value={empPassword}
                    onChange={(e) => setEmpPassword(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الصلاحية *</label>
                  <select
                    value={empRole}
                    onChange={(e) => setEmpRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="employee">موظف / كاشير (POS فقط)</option>
                    <option value="manager">مدير (صلاحيات كاملة)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">رقم الهاتف</label>
                  <input
                    type="text"
                    placeholder="01xxxxxxxxx"
                    value={empPhone}
                    onChange={(e) => setEmpPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none dir-ltr text-right"
                  />
                </div>
              </div>

              {/* Salary Section */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2">
                <label className="block text-xs font-black text-slate-800">
                  إدارة الراتب (تسمع تلقائياً في قائمة الأرباح والخسائر):
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-0.5">نوع الراتب</label>
                    <select
                      value={empSalaryType}
                      onChange={(e) => setEmpSalaryType(e.target.value as 'monthly' | 'daily')}
                      className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 font-bold bg-white"
                    >
                      <option value="monthly">راتب شهري ثابت</option>
                      <option value="daily">يومية / راتب يومي</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-0.5">قيمة الراتب ({currency})</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="4000"
                      value={empSalaryAmount}
                      onChange={(e) => setEmpSalaryAmount(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 font-black text-left dir-ltr"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsEmpModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow transition"
                >
                  حفظ الموظف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Performance Log Modal */}
      {isPerfModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <h3 className="font-extrabold text-sm sm:text-base">
                تسجيل تقييم أو مكافأة / خصم للموظف
              </h3>
              <button
                onClick={() => setIsPerfModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePerf} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الموظف المعني *</label>
                <select
                  value={perfEmpId}
                  onChange={(e) => setPerfEmpId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white"
                >
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.role === 'manager' ? 'المدير' : 'كاشير'})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">نوع الإجراء *</label>
                  <select
                    value={perfType}
                    onChange={(e) => setPerfType(e.target.value as HRPerformanceRecord['type'])}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white"
                  >
                    <option value="bonus">مكافأة تميز (+)</option>
                    <option value="deduction">خصم جزائي (-)</option>
                    <option value="warning">إنذار / لفت نظر</option>
                    <option value="appraisal">تقييم إيجابي</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المبلغ المالي ({currency})</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="اختياري (مثال: 150)"
                    value={perfAmount}
                    onChange={(e) => setPerfAmount(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-black text-left dir-ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">السبب وتفاصيل الملاحظة *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="مثال: مكافأة لسرعة إنهاء الورديات وإتقان مطابقة الخزينة"
                  value={perfNotes}
                  onChange={(e) => setPerfNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsPerfModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-black text-xs shadow"
                >
                  حفظ في الملف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reply to Note Modal */}
      {activeReplyingNote && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <h3 className="font-extrabold text-sm">
                الرد على ملاحظة: {activeReplyingNote.employeeName}
              </h3>
              <button
                onClick={() => setActiveReplyingNote(null)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-slate-700">
                <b className="block text-slate-900 mb-1">رسالة الموظف:</b>
                {activeReplyingNote.message}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">رد الإدارة:</label>
                <textarea
                  rows={3}
                  placeholder="اكتب ردك أو توجيهك هنا..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  onClick={() => setActiveReplyingNote(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSendReply}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow"
                >
                  إرسال الرد
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
