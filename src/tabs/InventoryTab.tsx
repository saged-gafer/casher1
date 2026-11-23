import React, { useState, useMemo } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  AlertTriangle, 
  Edit2, 
  Trash2, 
  Scale, 
  Box, 
  SlidersHorizontal, 
  Check, 
  X,
  TrendingUp,
  Tag,
  DollarSign,
  Camera
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Product, UnitType } from '../types';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';

export const InventoryTab: React.FC = () => {
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    addCategory,
    updateCategory,
    deleteCategory,
    settings,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showLowStockOnly, setShowLowStockOnly] = useState<boolean>(false);

  // Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [isStockAdjustModalOpen, setIsStockAdjustModalOpen] = useState(false);
  const [stockTargetProduct, setStockTargetProduct] = useState<Product | null>(null);
  const [adjustedStockValue, setAdjustedStockValue] = useState<string>('');

  // Barcode Scanner Modal
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);
  const [scannerTarget, setScannerTarget] = useState<'search' | 'form'>('form');

  // Product Form State
  const [prodName, setProdName] = useState('');
  const [prodBarcode, setProdBarcode] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodUnitType, setProdUnitType] = useState<UnitType>('piece');
  const [prodCostPrice, setProdCostPrice] = useState<string>('');
  const [prodSellingPrice, setProdSellingPrice] = useState<string>('');
  const [prodCurrentStock, setProdCurrentStock] = useState<string>('');
  const [prodMinStock, setProdMinStock] = useState<string>('5');
  const [formError, setFormError] = useState('');

  const currency = settings?.currency || 'ج.م';

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.barcode && p.barcode.includes(searchTerm));
      const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
      const matchesLowStock = !showLowStockOnly || p.currentStock <= p.minStockThreshold;

      return matchesSearch && matchesCategory && matchesLowStock;
    });
  }, [products, searchTerm, selectedCategory, showLowStockOnly]);

  const lowStockCount = products.filter(p => p.currentStock <= p.minStockThreshold).length;

  // Open modal for new product
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdBarcode('');
    setProdCategory(categories[0]?.id || '');
    setProdUnitType('piece');
    setProdCostPrice('');
    setProdSellingPrice('');
    setProdCurrentStock('');
    setProdMinStock('5');
    setFormError('');
    setIsProductModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdBarcode(p.barcode || '');
    setProdCategory(p.categoryId);
    setProdUnitType(p.unitType);
    setProdCostPrice(p.costPrice.toString());
    setProdSellingPrice(p.sellingPrice.toString());
    setProdCurrentStock(p.currentStock.toString());
    setProdMinStock(p.minStockThreshold.toString());
    setFormError('');
    setIsProductModalOpen(true);
  };

  // Save Product (Add or Edit)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) {
      setFormError('يرجى إدخال اسم المنتج');
      return;
    }
    const cost = parseFloat(prodCostPrice) || 0;
    const selling = parseFloat(prodSellingPrice) || 0;
    const stock = parseFloat(prodCurrentStock) || 0;
    const minThreshold = parseFloat(prodMinStock) || 0;

    if (selling <= 0) {
      setFormError('سعر البيع يجب أن يكون أكبر من الصفر');
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: prodName.trim(),
        barcode: prodBarcode.trim(),
        categoryId: prodCategory || categories[0]?.id || 'cat-1',
        unitType: prodUnitType,
        costPrice: cost,
        sellingPrice: selling,
        currentStock: stock,
        minStockThreshold: minThreshold,
      });
    } else {
      addProduct({
        name: prodName.trim(),
        barcode: prodBarcode.trim(),
        categoryId: prodCategory || categories[0]?.id || 'cat-1',
        unitType: prodUnitType,
        costPrice: cost,
        sellingPrice: selling,
        currentStock: stock,
        minStockThreshold: minThreshold,
      });
    }

    setIsProductModalOpen(false);
  };

  // Quick Stock Adjustment
  const handleOpenStockAdjust = (p: Product) => {
    setStockTargetProduct(p);
    setAdjustedStockValue(p.currentStock.toString());
    setIsStockAdjustModalOpen(true);
  };

  const handleSaveStockAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockTargetProduct) return;
    const val = parseFloat(adjustedStockValue);
    if (!isNaN(val)) {
      adjustStock(stockTargetProduct.id, val);
    }
    setIsStockAdjustModalOpen(false);
  };

  // Calculated profit margin for preview in form
  const previewCost = parseFloat(prodCostPrice) || 0;
  const previewSelling = parseFloat(prodSellingPrice) || 0;
  const previewProfit = previewSelling - previewCost;
  const previewMargin = previewSelling > 0 ? ((previewProfit / previewSelling) * 100).toFixed(1) : '0';

  return (
    <div className="pb-24 pt-3 px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
      
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-800 flex items-center gap-2">
            <Package className="w-6 h-6 text-emerald-600" />
            <span>إدارة المخزون والأصناف</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            متابعة دقيقة للكميات، أسعار التكلفة والبيع، وتنبيهات النواقص التلقائية
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
          >
            <Tag className="w-4 h-4 text-slate-500" />
            <span>إدارة الأقسام</span>
          </button>
          
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md shadow-emerald-200 transition flex items-center gap-1.5 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة صنف جديد</span>
          </button>
        </div>
      </div>

      {/* Low Stock Alert Highlight Box */}
      {lowStockCount > 0 && (
        <div className="bg-gradient-to-r from-rose-50 to-orange-50 border border-rose-200 p-3.5 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold shadow-md shadow-rose-200">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="font-extrabold text-rose-900 text-sm">
                تنبيه نواقص المخزون: {lowStockCount} أصناف وصلت أو هبطت عن الحد الأدنى!
              </div>
              <div className="text-xs text-rose-700 font-medium">
                يرجى التواصل مع الموردين لإعادة التوريد قبل نفاد الكمية بالكامل
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              showLowStockOnly 
                ? 'bg-rose-600 text-white border-rose-600' 
                : 'bg-white text-rose-700 border-rose-300 hover:bg-rose-100'
            }`}
          >
            {showLowStockOnly ? 'عرض كل الأصناف' : 'عرض النواقص فقط'}
          </button>
        </div>
      )}

      {/* Filters & Search */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
            <input
              type="text"
              placeholder="ابحث باسم المنتج أو الباركود..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3 pr-9 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute left-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Low Stock Toggle button */}
          <button
            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
              showLowStockOnly
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            <span>النواقص ({lowStockCount})</span>
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              selectedCategory === 'all'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            جميع الأقسام ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter(p => p.categoryId === cat.id).length;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Products Grid / Cards */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <h3 className="font-extrabold text-slate-700 text-sm">لا توجد أصناف تطابق البحث</h3>
          <p className="text-xs text-slate-400 mt-1">جرّب تغيير كلمات البحث أو استعراض قسم آخر</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredProducts.map((p) => {
            const isLowStock = p.currentStock <= p.minStockThreshold;
            const isCriticalZero = p.currentStock <= 0;
            const categoryName = categories.find(c => c.id === p.categoryId)?.name || 'عام';
            const profitPerUnit = p.sellingPrice - p.costPrice;

            return (
              <div
                key={p.id}
                className={`bg-white rounded-2xl p-4 border transition hover:shadow-md relative overflow-hidden flex flex-col justify-between ${
                  isCriticalZero
                    ? 'border-rose-400 bg-rose-50/20'
                    : isLowStock
                    ? 'border-amber-300 bg-amber-50/15'
                    : 'border-slate-200'
                }`}
              >
                {/* Status Badge */}
                {isLowStock && (
                  <div className={`absolute top-0 left-0 px-2.5 py-0.5 rounded-br-xl text-[10px] font-black tracking-wide text-white flex items-center gap-1 ${
                    isCriticalZero ? 'bg-rose-600' : 'bg-amber-600'
                  }`}>
                    <AlertTriangle className="w-3 h-3" />
                    <span>{isCriticalZero ? 'نفد تماماً' : 'نقص حاد'}</span>
                  </div>
                )}

                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg">
                        {categoryName}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-lg flex items-center gap-1 ${
                        p.unitType === 'kg' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {p.unitType === 'kg' ? <Scale className="w-3 h-3" /> : <Box className="w-3 h-3" />}
                        <span>{p.unitType === 'kg' ? 'بالكيلو' : 'بالقطعة'}</span>
                      </span>
                    </div>

                    {p.barcode && (
                      <span className="text-[10px] font-mono text-slate-400 dir-ltr">
                        #{p.barcode}
                      </span>
                    )}
                  </div>

                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 mb-2 leading-tight">
                    {p.name}
                  </h3>

                  {/* Pricing grid */}
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs mb-3">
                    <div>
                      <div className="text-[10px] text-slate-400 font-semibold">سعر البيع</div>
                      <div className="font-black text-emerald-700 text-sm">
                        {p.sellingPrice} {currency}
                        <span className="text-[10px] font-medium text-slate-500 mr-0.5">
                          /{p.unitType === 'kg' ? 'كجم' : 'ق'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 font-semibold">سعر التكلفة</div>
                      <div className="font-bold text-slate-700 text-xs">
                        {p.costPrice} {currency}
                      </div>
                      <div className="text-[9px] text-emerald-600 font-bold">
                        ربح: +{profitPerUnit.toFixed(1)} {currency}
                      </div>
                    </div>
                  </div>

                  {/* Stock Quantity Bar */}
                  <div className="space-y-1 mb-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-600">المخزون الحالي:</span>
                      <span className={`font-black ${
                        isLowStock ? 'text-rose-600' : 'text-slate-900'
                      }`}>
                        {p.currentStock} {p.unitType === 'kg' ? 'كجم' : 'قطعة'}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isCriticalZero
                            ? 'bg-rose-600 w-0'
                            : isLowStock
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(5, (p.currentStock / (p.minStockThreshold * 2.5 || 10)) * 100))}%`
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 flex justify-between">
                      <span>الحد الأدنى للتنبيه: {p.minStockThreshold}</span>
                      {isLowStock && <span className="text-rose-600 font-bold">مطلوب توريد فوراً</span>}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => handleOpenStockAdjust(p)}
                    className="text-xs font-bold text-slate-700 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-slate-200 transition flex items-center gap-1"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تعديل الجرد</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(p)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                      title="تعديل بيانات الصنف"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`هل أنت متأكد من حذف الصنف "${p.name}"؟`)) {
                          deleteProduct(p.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="حذف الصنف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 sm:p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                <h3 className="font-black text-base sm:text-lg">
                  {editingProduct ? 'تعديل بيانات الصنف' : 'إضافة صنف جديد للمخزن'}
                </h3>
              </div>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="bg-rose-50 text-rose-700 text-xs font-bold p-2.5 rounded-xl border border-rose-200">
                  {formError}
                </div>
              )}

              {/* Product Name & Barcode */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم الصنف *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: طماطم بلدي، زيت زيتون 1 لتر"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">القسم *</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">الباركود / الكود</label>
                    <button
                      type="button"
                      onClick={() => {
                        setScannerTarget('form');
                        setIsBarcodeScannerOpen(true);
                      }}
                      className="text-[10px] text-emerald-700 font-extrabold hover:text-emerald-800 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200"
                    >
                      <Camera className="w-3 h-3 text-emerald-600" />
                      <span>مسح بالكاميرا</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="امسح أو اكتب الباركود..."
                    value={prodBarcode}
                    onChange={(e) => setProdBarcode(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-mono text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Unit Type Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">وحدة البيع *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setProdUnitType('piece')}
                    className={`p-3 rounded-xl border text-xs font-black flex items-center justify-center gap-2 transition ${
                      prodUnitType === 'piece'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Box className="w-4 h-4 text-emerald-600" />
                    <span>بالقطعة / العدد (Piece)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProdUnitType('kg')}
                    className={`p-3 rounded-xl border text-xs font-black flex items-center justify-center gap-2 transition ${
                      prodUnitType === 'kg'
                        ? 'bg-blue-50 border-blue-500 text-blue-800 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Scale className="w-4 h-4 text-blue-600" />
                    <span>بالكيلو / الوزن (Weight / Kg)</span>
                  </button>
                </div>
              </div>

              {/* Pricing Section (Cost & Selling) */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-3">
                <div className="text-xs font-black text-slate-800 flex items-center justify-between">
                  <span>الأسعار وحساب الربح التلقائي</span>
                  {previewSelling > 0 && (
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-lg">
                      هامش الربح: {previewMargin}% (+{previewProfit.toFixed(1)} {currency})
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      سعر الشراء / التكلفة ({currency}) *
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="0.00"
                      value={prodCostPrice}
                      onChange={(e) => setProdCostPrice(e.target.value)}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-black text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                    />
                    <span className="text-[9px] text-slate-400 mt-0.5 block">ضروري لحساب صافي الأرباح</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      سعر البيع ({currency}) *
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="0.00"
                      value={prodSellingPrice}
                      onChange={(e) => setProdSellingPrice(e.target.value)}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-black text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                    />
                    <span className="text-[9px] text-slate-400 mt-0.5 block">
                      {prodUnitType === 'kg' ? 'سعر الكيلو الواحد' : 'سعر القطعة الواحدة'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stock and Threshold */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الكمية المتوفرة حالياً *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="0"
                    value={prodCurrentStock}
                    onChange={(e) => setProdCurrentStock(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-bold text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {prodUnitType === 'kg' ? 'بالكيلوجرام (مثلاً 15.5)' : 'عدد القطع'}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الحد الأدنى للتنبيه *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="5"
                    value={prodMinStock}
                    onChange={(e) => setProdMinStock(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-bold text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    يطلق إنذار إذا قل المخزون عنه
                  </span>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md shadow-emerald-200 transition"
                >
                  حفظ الصنف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Stock Adjustment Modal */}
      {isStockAdjustModalOpen && stockTargetProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <h3 className="font-extrabold text-sm">
                تعديل جرد: {stockTargetProduct.name}
              </h3>
              <button
                onClick={() => setIsStockAdjustModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStockAdjust} className="p-5 space-y-4">
              <div className="text-xs text-slate-600">
                الرصيد المسجل بالسيستم حالياً: <b className="text-emerald-700">{stockTargetProduct.currentStock} {stockTargetProduct.unitType === 'kg' ? 'كجم' : 'قطعة'}</b>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  أدخل الكمية الفعلية بعد الجرد ({stockTargetProduct.unitType === 'kg' ? 'كجم' : 'قطعة'})
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={adjustedStockValue}
                  onChange={(e) => setAdjustedStockValue(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-black text-base text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsStockAdjustModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow transition"
                >
                  حفظ الكمية الجديدة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-400" />
                <h3 className="font-extrabold text-sm">إدارة أقسام وتصنيفات المتجر</h3>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Add category form */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="اسم القسم الجديد (مثال: مجمدات)"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newCategoryName.trim()) {
                      addCategory(newCategoryName.trim());
                      setNewCategoryName('');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة</span>
                </button>
              </div>

              {/* Categories list */}
              <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                {categories.map((cat) => {
                  const itemsCount = products.filter(p => p.categoryId === cat.id).length;
                  return (
                    <div key={cat.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="font-bold text-slate-800">
                        {cat.name}
                        <span className="text-[10px] text-slate-400 mr-2 font-normal">
                          ({itemsCount} أصناف)
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          if (itemsCount > 0) {
                            alert(`لا يمكن حذف هذا القسم لأنه يحتوي على ${itemsCount} صنف. يرجى نقل الأصناف أو حذفها أولاً.`);
                            return;
                          }
                          if (confirm(`هل تريد حذف قسم "${cat.name}"؟`)) {
                            deleteCategory(cat.id);
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 transition"
                        title="حذف القسم"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 text-left">
                <button
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Camera Barcode Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isBarcodeScannerOpen}
        onClose={() => setIsBarcodeScannerOpen(false)}
        onScan={(code) => {
          if (scannerTarget === 'form') {
            setProdBarcode(code);
          } else {
            setSearchTerm(code);
          }
        }}
        title="قراءة باركود الصنف بالكاميرا"
        subtitle="امسح باركود المنتج لملء حقل الكود تلقائياً"
      />

    </div>
  );
};
