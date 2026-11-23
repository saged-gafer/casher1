import React, { useState, useMemo } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Scale, 
  Box, 
  CreditCard, 
  Banknote, 
  Smartphone, 
  Tag, 
  Check, 
  X, 
  RotateCcw,
  Sparkles,
  Percent,
  Coins,
  AlertTriangle,
  ChevronDown,
  Layers,
  Camera,
  Truck,
  MapPin
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Product, PaymentMethod, UnitType } from '../types';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';

export const POSTab: React.FC = () => {
  const {
    products,
    categories,
    cart,
    addToCart,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,
    completeSale,
    settings,
    currentUser,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Camera Barcode Scanner State
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);

  // Weight Modal State
  const [weightTargetProduct, setWeightTargetProduct] = useState<Product | null>(null);
  const [weightCalcMode, setWeightCalcMode] = useState<'money' | 'weight'>('money');
  const [enteredMoney, setEnteredMoney] = useState<string>('');
  const [enteredWeight, setEnteredWeight] = useState<string>('');

  // Fixed Shipping Service Modal State
  const [isShippingModalOpen, setIsShippingModalOpen] = useState(false);
  const [shippingFee, setShippingFee] = useState<string>('');
  const [shippingNotes, setShippingNotes] = useState<string>('');
  const [shippingError, setShippingError] = useState<string>('');

  // Cart & Checkout State
  const [discountAmount, setDiscountAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [cashGiven, setCashGiven] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  const currency = settings?.currency || 'ج.م';

  // Filter products for POS
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.barcode && p.barcode.includes(searchTerm));
      const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  // Handle Product Card Click
  const handleProductClick = (product: Product) => {
    if (product.currentStock <= 0) {
      alert(`عذراً، الصنف "${product.name}" نفد من المخزون حالياً!`);
      return;
    }

    if (product.unitType === 'piece') {
      addToCart(product, 1);
    } else {
      setWeightTargetProduct(product);
      setWeightCalcMode('money');
      setEnteredMoney('');
      setEnteredWeight('');
    }
  };

  // Handle Barcode Scan from Camera
  const handleBarcodeScanned = (scannedCode: string) => {
    const clean = scannedCode.trim();
    const matched = products.find(p => p.barcode === clean || p.id === clean || p.barcode?.endsWith(clean));

    if (matched) {
      if (matched.currentStock <= 0) {
        alert(`تنبيه: تم قراءة الباركود بنجاح لصنف "${matched.name}" ولكن رصيده بالمخزن نافد (0)!`);
        return;
      }

      if (matched.unitType === 'piece') {
        addToCart(matched, 1);
      } else {
        setWeightTargetProduct(matched);
        setWeightCalcMode('money');
        setEnteredMoney('');
        setEnteredWeight('');
      }
    } else {
      alert(`لم يتم العثور على صنف مطابق للباركود الممسوح: ${clean}\nيمكنك إضافته أو ربطه بالصنف من خانة المخزن.`);
    }
  };

  // Weight calculator logic
  const pricePerKg = weightTargetProduct?.sellingPrice || 1;

  const calculatedWeightFromMoney = useMemo(() => {
    const money = parseFloat(enteredMoney);
    if (!money || money <= 0) return 0;
    return +(money / pricePerKg).toFixed(3);
  }, [enteredMoney, pricePerKg]);

  const calculatedMoneyFromWeight = useMemo(() => {
    const weight = parseFloat(enteredWeight);
    if (!weight || weight <= 0) return 0;
    return +(weight * pricePerKg).toFixed(2);
  }, [enteredWeight, pricePerKg]);

  const getArabicWeightName = (kg: number) => {
    if (kg === 0.125) return 'ثمن كيلو (125 جم)';
    if (kg === 0.25) return 'ربع كيلو (250 جم)';
    if (kg === 0.5) return 'نصف كيلو (500 جم)';
    if (kg === 0.75) return 'إلا ربع (750 جم)';
    if (kg === 1) return 'كيلو واحد (1000 جم)';
    if (kg === 1.5) return 'كيلو ونصف (1500 جم)';
    if (kg === 2) return 'اثنان كيلو (2000 جم)';
    return `${kg} كجم (${Math.round(kg * 1000)} جم)`;
  };

  const handleConfirmWeightAdd = () => {
    if (!weightTargetProduct) return;

    let finalWeight = 0;
    if (weightCalcMode === 'money') {
      finalWeight = calculatedWeightFromMoney;
    } else {
      finalWeight = parseFloat(enteredWeight) || 0;
    }

    if (finalWeight <= 0) {
      alert('يرجى تحديد مبلغ أو وزن صحيح');
      return;
    }

    if (finalWeight > weightTargetProduct.currentStock) {
      alert(`تنبيه: الكمية المطلوبة (${finalWeight} كجم) أكبر من المتوفر في المخزن (${weightTargetProduct.currentStock} كجم)!`);
      return;
    }

    addToCart(weightTargetProduct, finalWeight);
    setWeightTargetProduct(null);
  };

  // Confirm Fixed Shipping Service Add to Invoice
  const handleConfirmShippingAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const fee = parseFloat(shippingFee);
    if (!fee || fee <= 0) {
      setShippingError('يرجى إدخال قيمة الشحن بشكل صحيح');
      return;
    }

    // Create virtual shipping product
    const shippingProduct: Product = {
      id: 'shipping-service',
      name: 'خدمة شحن وتوصيل طلبات',
      categoryId: 'cat-shipping',
      unitType: 'piece',
      costPrice: 0,
      sellingPrice: fee,
      currentStock: 999999,
      minStockThreshold: 0,
      updatedAt: new Date().toISOString(),
    };

    addToCart(shippingProduct, 1, true, shippingNotes.trim() || 'خدمة شحن وتوصيل');
    setIsShippingModalOpen(false);
    setShippingFee('');
    setShippingNotes('');
    setShippingError('');
  };

  // Cart financial calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  }, [cart]);

  const discountVal = parseFloat(discountAmount) || 0;
  const netTotal = Math.max(0, subtotal - discountVal);
  const givenCashVal = parseFloat(cashGiven) || 0;
  const changeDue = paymentMethod === 'cash' && givenCashVal > netTotal ? givenCashVal - netTotal : 0;

  // Checkout Execution
  const handleCheckout = () => {
    if (cart.length === 0) return;

    if (paymentMethod === 'cash' && givenCashVal > 0 && givenCashVal < netTotal) {
      alert('المبلغ المستلم نقداً أقل من إجمالي الفاتورة المطلوبة!');
      return;
    }

    const inv = completeSale(paymentMethod, discountVal, givenCashVal || netTotal, customerNotes);
    if (inv) {
      setDiscountAmount('');
      setCashGiven('');
      setCustomerNotes('');
      setIsMobileCartOpen(false);
    }
  };

  return (
    <div className="pb-24 pt-2 px-2 sm:px-6 max-w-7xl mx-auto">
      
      {/* Main Grid: Desktop/Tablet Split screen, Mobile product focus */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-start">
        
        {/* Products Section (8 Cols on Desktop) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3">
          
          {/* Search, Camera Barcode Scanner & Category Bar */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
            
            {/* Search & Camera Bar */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                <input
                  type="text"
                  placeholder="ابحث باسم الصنف أو امسح الباركود..."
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

              {/* Camera Barcode Scanner Trigger Button */}
              <button
                type="button"
                onClick={() => setIsBarcodeScannerOpen(true)}
                className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-200 transition active:scale-95"
                title="مسح الباركود عبر كاميرا الموبايل"
              >
                <Camera className="w-4 h-4" />
                <span className="hidden sm:inline">مسح بالكاميرا</span>
              </button>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 hide-scrollbar">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  selectedCategory === 'all'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                الكل ({products.length})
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

          {/* Fixed / Static Shipping Item Card (صنف ثابت للشحن في صفحة البيع) */}
          <div className="bg-gradient-to-r from-teal-500 via-teal-600 to-emerald-600 p-3 sm:p-3.5 rounded-2xl text-white shadow-md shadow-teal-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black">
                <Truck className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-sm sm:text-base">خدمة الشحن والتوصيل</h3>
                  <span className="bg-white/20 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    صنف ثابت للفاتورة 🚚
                  </span>
                </div>
                <p className="text-[11px] text-teal-100 font-medium">
                  انقر هنا لإدخال قيمة شحن وتوصيل هذا الطلب وإضافتها للفاتورة مباشرة
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsShippingModalOpen(true)}
              className="px-4 py-2 bg-white text-teal-900 hover:bg-teal-50 rounded-xl font-black text-xs shadow-md transition active:scale-95 flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-teal-700" />
              <span>إضافة شحن للفاتورة</span>
            </button>
          </div>

          {/* Product Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3">
            {filteredProducts.map((p) => {
              const inCart = cart.find(ci => ci.product.id === p.id && !ci.isShipping);
              const isOutOfStock = p.currentStock <= 0;
              const isWeight = p.unitType === 'kg';

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleProductClick(p)}
                  disabled={isOutOfStock}
                  className={`p-3 rounded-2xl border text-right transition-all flex flex-col justify-between relative group active:scale-95 ${
                    isOutOfStock
                      ? 'bg-slate-100/70 border-slate-200 opacity-60 cursor-not-allowed'
                      : inCart
                      ? 'bg-emerald-50/70 border-emerald-400 shadow-sm ring-1 ring-emerald-400'
                      : 'bg-white border-slate-200 hover:border-emerald-300 hover:shadow-md'
                  }`}
                >
                  {inCart && (
                    <div className="absolute -top-1.5 -left-1.5 bg-emerald-600 text-white text-[10px] font-black rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center shadow">
                      {inCart.quantity} {isWeight ? 'كجم' : ''}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                        isWeight ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {isWeight ? <Scale className="w-2.5 h-2.5" /> : <Box className="w-2.5 h-2.5" />}
                        <span>{isWeight ? 'وزن' : 'قطعة'}</span>
                      </span>

                      <span className={`text-[10px] font-bold ${
                        isOutOfStock 
                          ? 'text-rose-600' 
                          : p.currentStock <= p.minStockThreshold 
                          ? 'text-amber-600' 
                          : 'text-slate-400'
                      }`}>
                        {isOutOfStock ? 'نفد' : `${p.currentStock} ${isWeight ? 'كجم' : 'ق'}`}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-xs sm:text-sm text-slate-800 leading-snug line-clamp-2 mb-2">
                      {p.name}
                    </h4>
                  </div>

                  <div className="pt-2 border-t border-slate-100/80 flex items-center justify-between w-full">
                    <div className="text-emerald-700 font-black text-xs sm:text-sm">
                      {p.sellingPrice} <span className="text-[10px] font-medium text-slate-500">{currency}</span>
                    </div>
                    
                    <span className="text-[10px] font-bold text-slate-400 group-hover:text-emerald-700">
                      {isWeight ? '⚖️ احسب' : '+ إضافة'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

        </div>

        {/* Cart & Invoicing Section (5 Cols on Desktop) */}
        <div className="hidden lg:block lg:col-span-5 xl:col-span-4 sticky top-16">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-4 space-y-4">
            
            {/* Cart Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-sm text-slate-800">
                  سلة الفاتورة الحالية ({cart.length})
                </h3>
              </div>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-rose-600 hover:underline font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>تفريغ السلة</span>
                </button>
              )}
            </div>

            {/* Cart Items List */}
            {cart.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs font-semibold space-y-2">
                <ShoppingCart className="w-10 h-10 mx-auto text-slate-300" />
                <p>السلة فارغة. انقر على أي منتج أو أضف شحن</p>
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {cart.map((item) => {
                  const isWeight = item.product.unitType === 'kg';
                  const isShip = item.isShipping;
                  const step = isWeight ? 0.25 : 1;
                  const lineTotal = item.quantity * item.unitPrice;

                  return (
                    <div 
                      key={item.product.id} 
                      className={`p-2.5 rounded-2xl border space-y-1.5 ${
                        isShip ? 'bg-teal-50/70 border-teal-200' : 'bg-slate-50 border-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-slate-800 truncate max-w-[160px]">
                          {isShip && <Truck className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />}
                          <span>{item.product.name}</span>
                        </div>
                        <span className={`font-black ${isShip ? 'text-teal-800' : 'text-emerald-800'}`}>
                          {lineTotal.toFixed(2)} {currency}
                        </span>
                      </div>

                      {isShip && item.shippingNotes && (
                        <div className="text-[10px] text-teal-700 bg-teal-100/60 px-2 py-0.5 rounded-md truncate">
                          {item.shippingNotes}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs">
                        <div className="text-[10px] text-slate-500 font-medium">
                          {item.unitPrice} {currency} × {item.quantity} {isWeight ? 'كجم' : 'ق'}
                        </div>

                        {/* Stepper buttons */}
                        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-0.5 shadow-sm">
                          {!isShip && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateCartItemQuantity(item.product.id, +(item.quantity - step).toFixed(3))}
                                className="p-1 hover:bg-slate-100 rounded text-slate-600"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-black text-xs px-1 min-w-8 text-center text-slate-800">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartItemQuantity(item.product.id, +(item.quantity + step).toFixed(3))}
                                className="p-1 hover:bg-slate-100 rounded text-slate-600"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id)}
                            className="p-1 hover:bg-rose-50 rounded text-rose-500 mr-1"
                            title="حذف من السلة"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Totals & Discounts */}
            {cart.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                
                {/* Subtotal */}
                <div className="flex justify-between text-slate-600 font-bold">
                  <span>المجموع الفرعي:</span>
                  <span>{subtotal.toFixed(2)} {currency}</span>
                </div>

                {/* Discount field */}
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-bold text-slate-600 whitespace-nowrap">
                    خصم ({currency}):
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="0"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs rounded-xl border border-slate-300 font-bold text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Net Total Display */}
                <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 flex justify-between items-center">
                  <span className="font-black text-emerald-900 text-sm">الإجمالي المطلوب:</span>
                  <span className="font-black text-emerald-800 text-lg sm:text-xl">
                    {netTotal.toFixed(2)} {currency}
                  </span>
                </div>

                {/* Payment Methods */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">طريقة الدفع:</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        paymentMethod === 'cash'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Banknote className="w-4 h-4" />
                      <span>نقدي</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('instapay')}
                      className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        paymentMethod === 'instapay'
                          ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>إنستاباي</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        paymentMethod === 'card'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>فيزا/كارت</span>
                    </button>
                  </div>
                </div>

                {/* Cash Drawer Calculator */}
                {paymentMethod === 'cash' && (
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-slate-700">المبلغ المستلم من العميل:</label>
                      <input
                        type="number"
                        step="any"
                        placeholder={netTotal.toFixed(0)}
                        value={cashGiven}
                        onChange={(e) => setCashGiven(e.target.value)}
                        className="w-28 px-2 py-1 text-xs rounded-lg border border-slate-300 font-black text-left dir-ltr focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                      />
                    </div>
                    {changeDue > 0 && (
                      <div className="flex justify-between text-emerald-800 font-black text-xs pt-1 border-t border-slate-200">
                        <span>الباقي للعميل:</span>
                        <span>{changeDue.toFixed(2)} {currency}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Complete Sale Button */}
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2 active:scale-98"
                >
                  <Check className="w-5 h-5" />
                  <span>إتمام البيع وحفظ الفاتورة</span>
                </button>

              </div>
            )}

          </div>
        </div>

      </div>

      {/* Mobile Floating Cart Summary Button */}
      <div className="lg:hidden fixed bottom-14 left-0 right-0 p-3 z-20 pointer-events-none">
        <div className="max-w-md mx-auto pointer-events-auto">
          <button
            onClick={() => setIsMobileCartOpen(true)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-between transition active:scale-98 border border-emerald-500/50"
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-black">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <div className="text-right">
                <div className="font-extrabold text-xs">سلة الفاتورة ({cart.length} أصناف)</div>
                <div className="text-[10px] text-emerald-100">انقر للمراجعة والدفع</div>
              </div>
            </div>

            <div className="font-black text-sm sm:text-base">
              {netTotal.toFixed(2)} {currency} &larr;
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Cart Drawer Modal */}
      {isMobileCartOpen && (
        <div className="lg:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex flex-col justify-end">
          <div className="bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto p-4 space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 font-black text-sm text-slate-800">
                <ShoppingCart className="w-4 h-4 text-emerald-600" />
                <span>مراجعة الفاتورة ({cart.length} أصناف)</span>
              </div>
              <button
                onClick={() => setIsMobileCartOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs font-semibold">
                السلة فارغة
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {cart.map((item) => {
                  const isShip = item.isShipping;
                  return (
                    <div key={item.product.id} className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-800 flex items-center gap-1">
                          {isShip && <Truck className="w-3.5 h-3.5 text-teal-600" />}
                          <span>{item.product.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-400">{item.quantity} × {item.unitPrice} {currency}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-emerald-800">
                          {(item.quantity * item.unitPrice).toFixed(2)} {currency}
                        </span>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-1 text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {cart.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <div className="bg-emerald-50 p-3 rounded-2xl flex justify-between items-center font-black">
                  <span className="text-emerald-900">المطلوب سداده:</span>
                  <span className="text-emerald-800 text-base">{netTotal.toFixed(2)} {currency}</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`py-2 rounded-xl font-bold text-xs ${paymentMethod === 'cash' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                  >
                    نقدي
                  </button>
                  <button
                    onClick={() => setPaymentMethod('instapay')}
                    className={`py-2 rounded-xl font-bold text-xs ${paymentMethod === 'instapay' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                  >
                    إنستاباي
                  </button>
                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`py-2 rounded-xl font-bold text-xs ${paymentMethod === 'card' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                  >
                    بطاقة
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 rounded-2xl bg-emerald-600 text-white font-black text-sm shadow-md"
                >
                  إتمام البيع الآن
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Smart Weight-by-Price Calculator Modal */}
      {weightTargetProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 sm:p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Scale className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base leading-tight">
                    حاسبة الوزن والسعر الذكية
                  </h3>
                  <p className="text-[11px] text-blue-100">
                    الصنف: {weightTargetProduct.name} (سعر الكيلو: {weightTargetProduct.sellingPrice} {currency})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setWeightTargetProduct(null)}
                className="p-1 rounded text-blue-200 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl text-xs font-black">
                <button
                  type="button"
                  onClick={() => {
                    setWeightCalcMode('money');
                    setEnteredWeight('');
                  }}
                  className={`py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
                    weightCalcMode === 'money'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>البيع بالمبلغ (الزبون يدفع مبلغ)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setWeightCalcMode('weight');
                    setEnteredMoney('');
                  }}
                  className={`py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
                    weightCalcMode === 'weight'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>البيع بالوزن (ميزان مباشر)</span>
                </button>
              </div>

              {weightCalcMode === 'money' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">
                      المبلغ الذي يريد الزبون الشراء به ({currency}):
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        placeholder="مثال: 50"
                        value={enteredMoney}
                        onChange={(e) => setEnteredMoney(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-slate-300 font-black text-xl text-left dir-ltr focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                      <span className="absolute right-3.5 top-3.5 text-xs font-bold text-slate-400">
                        {currency}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {[10, 20, 50, 100, 200].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setEnteredMoney(amt.toString())}
                        className="flex-1 py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 font-bold text-xs rounded-xl border border-slate-200 transition"
                      >
                        {amt}
                      </button>
                    ))}
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-3.5 rounded-2xl text-center space-y-1">
                    <div className="text-[11px] font-bold text-blue-700">
                      الوزن المحسوب والمخصوم من المخزون:
                    </div>
                    <div className="text-2xl font-black text-blue-900">
                      {calculatedWeightFromMoney} <span className="text-xs font-bold">كجم</span>
                    </div>
                    <div className="text-xs font-bold text-blue-800">
                      {getArabicWeightName(calculatedWeightFromMoney)}
                    </div>
                  </div>
                </div>
              )}

              {weightCalcMode === 'weight' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">
                      وزن الصنف الفعلي على الميزان (كجم):
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        placeholder="مثال: 0.25 أو 1.5"
                        value={enteredWeight}
                        onChange={(e) => setEnteredWeight(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-slate-300 font-black text-xl text-left dir-ltr focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                      <span className="absolute right-3.5 top-3.5 text-xs font-bold text-slate-400">
                        كجم
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
                    <button
                      type="button"
                      onClick={() => setEnteredWeight('0.125')}
                      className="py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 font-bold rounded-xl border border-slate-200"
                    >
                      ثمن كيلو (125 جم)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEnteredWeight('0.25')}
                      className="py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 font-bold rounded-xl border border-slate-200"
                    >
                      ربع كيلو (250 جم)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEnteredWeight('0.5')}
                      className="py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 font-bold rounded-xl border border-slate-200"
                    >
                      نصف كيلو (500 جم)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEnteredWeight('1')}
                      className="py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 font-bold rounded-xl border border-slate-200"
                    >
                      1 كيلو
                    </button>
                    <button
                      type="button"
                      onClick={() => setEnteredWeight('1.5')}
                      className="py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 font-bold rounded-xl border border-slate-200"
                    >
                      1.5 كيلو
                    </button>
                    <button
                      type="button"
                      onClick={() => setEnteredWeight('2')}
                      className="py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 font-bold rounded-xl border border-slate-200"
                    >
                      2 كيلو
                    </button>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-3.5 rounded-2xl text-center space-y-1">
                    <div className="text-[11px] font-bold text-blue-700">
                      المبلغ المستحق للدفع:
                    </div>
                    <div className="text-2xl font-black text-blue-900">
                      {calculatedMoneyFromWeight} <span className="text-xs font-bold">{currency}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="text-[11px] text-slate-500 font-medium flex items-center justify-between pt-1 border-t border-slate-100">
                <span>المخزون المتوفر في المحل:</span>
                <span className="font-bold text-slate-800">{weightTargetProduct.currentStock} كجم</span>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setWeightTargetProduct(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleConfirmWeightAdd}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md shadow-blue-200 transition"
                >
                  إضافة للفاتورة
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* FIXED SHIPPING ENTRY MODAL (إدخال قيمة خدمة الشحن) */}
      {isShippingModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                <h3 className="font-extrabold text-sm sm:text-base">
                  إضافة خدمة الشحن والتوصيل للفاتورة
                </h3>
              </div>
              <button
                onClick={() => setIsShippingModalOpen(false)}
                className="p-1 rounded text-teal-100 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmShippingAdd} className="p-5 space-y-4">
              {shippingError && (
                <div className="bg-rose-50 text-rose-700 text-xs font-bold p-2.5 rounded-xl border border-rose-200">
                  {shippingError}
                </div>
              )}

              <div>
                <label className="block text-xs font-black text-slate-800 mb-1">
                  قيمة الشحن والتوصيل ({currency}) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="مثال: 30"
                    value={shippingFee}
                    onChange={(e) => setShippingFee(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-300 font-black text-xl text-left dir-ltr focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                  <span className="absolute right-3.5 top-3.5 text-xs font-bold text-slate-400">
                    {currency}
                  </span>
                </div>
              </div>

              {/* Quick Shipping Fee Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {[15, 20, 25, 30, 40, 50, 75, 100].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setShippingFee(amt.toString())}
                    className="flex-1 min-w-[50px] py-1.5 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 font-bold text-xs rounded-xl border border-slate-200 transition"
                  >
                    {amt}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  تفاصيل الشحن / العنوان / المندوب (اختياري)
                </label>
                <input
                  type="text"
                  placeholder="مثال: توصيل لشارع الثورة - مندوب: كريم"
                  value={shippingNotes}
                  onChange={(e) => setShippingNotes(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="p-3 bg-teal-50 rounded-2xl text-[11px] text-teal-800 font-medium leading-relaxed">
                ℹ️ سيتم إضافة خدمة الشحن كبند مستقل بالفاتورة، وسيتم قيد المبلغ في خانة الشحن المستقلة الخاصة بالإدارة لحساب إجمالي المشحون ورأس المال.
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsShippingModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-md shadow-teal-200 transition"
                >
                  إضافة للفاتورة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Camera Barcode Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isBarcodeScannerOpen}
        onClose={() => setIsBarcodeScannerOpen(false)}
        onScan={handleBarcodeScanned}
        title="مسح باركود المنتج بالكاميرا"
        subtitle="وجه كاميرا الموبايل نحو باركود السلعة لإضافتها فورياً للسلة"
      />

    </div>
  );
};
