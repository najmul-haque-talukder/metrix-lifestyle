import React, { useEffect, useState } from 'react';
import {
  X,
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { CartItem, Order, StoreSettings, User } from '../types';
import { formatTaka, toBnNumber } from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSettings;
  currentUser: User | null;
  onClose: () => void;
  onUpdateQty: (idx: number, delta: number) => void;
  onRemoveItem: (idx: number) => void;
  onPlaceOrder: (orderData: Omit<Order, 'id' | 'status' | 'createdAt'>) => Order;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  settings,
  currentUser,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [couponError, setCouponError] = useState('');

  // Checkout fields
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('ঢাকা');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'dhaka' | 'outside'>('dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad'>('cod');
  const [trxId, setTrxId] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (currentUser) {
      if (!customerName) setCustomerName(currentUser.name);
      if (!email) setEmail(currentUser.email);
      if (!phone) setPhone(currentUser.phone);
      if (!city) setCity(currentUser.city);
      if (!address) setAddress(currentUser.address);
      setDeliveryZone(currentUser.city.includes('ঢাকা') ? 'dhaka' : 'outside');
    }
  }, [currentUser, open]);

  if (!open) return null;

  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const deliveryCharge =
    subtotal === 0
      ? 0
      : subtotal >= settings.freeDeliveryMin
      ? 0
      : deliveryZone === 'dhaka'
      ? settings.dhakaDelivery
      : settings.outsideDelivery;
  const discount = appliedCoupon ? Math.round((subtotal * appliedCoupon.percent) / 100) : 0;
  const total = Math.max(0, subtotal + deliveryCharge - discount);

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    const found = settings.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!found) {
      setCouponError('সঠিক কুপন কোড দিন (যেমন: METRIX10)');
      return;
    }
    if (subtotal < found.minOrder) {
      setCouponError(`ন্যূনতম ${formatTaka(found.minOrder)} অর্ডারে এই কোডটি প্রযোজ্য`);
      return;
    }
    setAppliedCoupon({ code: found.code, percent: found.percent });
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) return;
    const order = onPlaceOrder({
      userId: currentUser?.id,
      customerName: customerName.trim(),
      email: email.trim() || undefined,
      phone: phone.trim(),
      city: city.trim() || (deliveryZone === 'dhaka' ? 'ঢাকা' : 'বাংলাদেশ'),
      address: address.trim(),
      deliveryZone,
      paymentMethod,
      trxId: paymentMethod !== 'cod' ? trxId.trim() : undefined,
      items: [...items],
      subtotal,
      deliveryCharge,
      discount,
      total,
    });
    setPlacedOrder(order);
    setStep('success');
  };

  const handleClose = () => {
    onClose();
    if (step === 'success') {
      setTimeout(() => {
        setStep('cart');
        setPlacedOrder(null);
      }, 200);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-forest-950/60 backdrop-blur-sm animate-fade-in"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-forest-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                onClick={() => setStep('cart')}
                className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <ShoppingBag className="h-5 w-5 text-gold-400" />
            <h3 className="font-display text-xl font-bold">
              {step === 'cart'
                ? `আপনার ব্যাগ (${toBnNumber(items.reduce((s, i) => s + i.qty, 0))})`
                : step === 'checkout'
                ? 'অর্ডার সম্পন্ন করুন'
                : 'অর্ডার সফল হয়েছে!'}
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {step === 'success' && placedOrder ? (
            <div className="py-10 text-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h4 className="font-display text-3xl font-bold text-forest-900">
                ধন্যবাদ, {placedOrder.customerName}!
              </h4>
              <p className="text-sm text-forest-600">
                আপনার অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে। আমাদের প্রতিনিধি শীঘ্রই আপনাকে কল করে কনফার্ম করবেন।
              </p>
              <div className="bg-canvas-100 rounded-2xl p-5 text-left space-y-2 border border-canvas-200">
                <div className="flex justify-between text-sm">
                  <span className="text-forest-600">অর্ডার আইডি</span>
                  <span className="font-bold text-crimson-600">{placedOrder.id}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-forest-600">মোট বিল</span>
                  <span className="font-display font-bold text-lg text-forest-900">
                    {formatTaka(placedOrder.total)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-forest-600">পেমেন্ট পদ্ধতি</span>
                  <span className="font-medium text-forest-900">
                    {placedOrder.paymentMethod === 'cod'
                      ? 'ক্যাশ অন ডেলিভারি'
                      : placedOrder.paymentMethod === 'bkash'
                      ? 'বিকাশ'
                      : 'নগদ'}
                  </span>
                </div>
              </div>
              <p className="text-xs text-forest-600/80">
                এই অর্ডারটি এখনই অ্যাডমিন প্যানেলের <strong>অর্ডারসমূহ</strong> ট্যাবে দেখতে পারবেন!
              </p>
              <button
                onClick={handleClose}
                className="w-full py-3 rounded-full bg-forest-900 text-gold-300 font-display font-bold text-sm"
              >
                কেনাকাটা চালিয়ে যান
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="h-16 w-16 rounded-full bg-canvas-100 text-forest-600/50 mx-auto flex items-center justify-center">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="font-display text-2xl font-bold text-forest-900">আপনার ব্যাগ খালি</p>
              <p className="text-sm text-forest-600/80">
                পছন্দের পোশাক বেছে ব্যাগে যোগ করুন।
              </p>
            </div>
          ) : step === 'cart' ? (
            <>
              {/* Free delivery progress */}
              <div className="bg-canvas-100 rounded-xl p-3 border border-canvas-200 text-xs text-forest-800">
                {subtotal >= settings.freeDeliveryMin ? (
                  <p className="font-bold text-emerald-700">
                    🎉 অভিনন্দন! আপনি সম্পূর্ণ ফ্রি ডেলিভারি পাচ্ছেন।
                  </p>
                ) : (
                  <p>
                    আরো{' '}
                    <strong className="text-crimson-600">
                      {formatTaka(settings.freeDeliveryMin - subtotal)}
                    </strong>{' '}
                    যোগ করলেই ফ্রি ডেলিভারি!
                  </p>
                )}
              </div>

              {items.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-3.5 p-3 rounded-2xl border border-canvas-200 bg-white"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-16 rounded-xl object-cover shrink-0 bg-canvas-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display font-bold text-base text-forest-900 truncate">
                        {item.name}
                      </h4>
                      <button
                        onClick={() => onRemoveItem(idx)}
                        className="text-canvas-300 hover:text-crimson-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-forest-600/80 mt-0.5">
                      সাইজ: {item.size} · রঙ: {item.color}
                    </p>
                    <div className="flex items-center justify-between mt-2.5">
                      <div className="inline-flex items-center border border-canvas-200 rounded-full h-7 px-0.5">
                        <button
                          onClick={() => onUpdateQty(idx, -1)}
                          className="h-6 w-6 rounded-full hover:bg-canvas-100 flex items-center justify-center"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-xs font-bold">{toBnNumber(item.qty)}</span>
                        <button
                          onClick={() => onUpdateQty(idx, 1)}
                          className="h-6 w-6 rounded-full hover:bg-canvas-100 flex items-center justify-center"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-display font-bold text-crimson-600">
                        {formatTaka(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Promo Code */}
              <div className="pt-2">
                <label className="text-xs font-bold text-forest-900 mb-1.5 flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5 text-gold-600" /> কুপন কোড (যেমন: METRIX10)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="কোড লিখুন"
                    className="flex-1 h-10 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900 uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 h-10 rounded-xl bg-forest-900 text-gold-300 font-display font-bold text-xs"
                  >
                    প্রয়োগ
                  </button>
                </div>
                {couponError && <p className="text-xs text-crimson-600 mt-1">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-xs text-emerald-700 mt-1">
                    ✓ {appliedCoupon.code} ({toBnNumber(appliedCoupon.percent)}% ছাড়) যুক্ত হয়েছে!
                  </p>
                )}
              </div>
            </>
          ) : (
            /* Checkout Form */
            <form id="checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">আপনার নাম *</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="সম্পূর্ণ নাম লিখুন"
                  className="w-full h-11 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">মোবাইল নম্বর *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full h-11 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  ইমেইল (কনফার্মেশন ইমেইলের জন্য)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="w-full h-11 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDeliveryZone('dhaka');
                    setCity('ঢাকা');
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold text-left transition-all ${
                    deliveryZone === 'dhaka'
                      ? 'border-forest-900 bg-forest-900 text-gold-300'
                      : 'border-canvas-300 text-forest-800'
                  }`}
                >
                  ঢাকার ভিতরে ({formatTaka(settings.dhakaDelivery)})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeliveryZone('outside');
                    setCity('');
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold text-left transition-all ${
                    deliveryZone === 'outside'
                      ? 'border-forest-900 bg-forest-900 text-gold-300'
                      : 'border-canvas-300 text-forest-800'
                  }`}
                >
                  ঢাকার বাইরে ({formatTaka(settings.outsideDelivery)})
                </button>
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">জেলা / শহর</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="যেমন: ঢাকা, চট্টগ্রাম, সিলেট"
                  className="w-full h-11 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  সম্পূর্ণ ডেলিভারি ঠিকানা *
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাসা নং, রোড, এলাকা..."
                  className="w-full p-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-2">পেমেন্ট পদ্ধতি</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cod', label: 'ক্যাশ অন ডেলিভারি' },
                    { id: 'bkash', label: 'বিকাশ' },
                    { id: 'nagad', label: 'নগদ' },
                  ].map((pm) => (
                    <button
                      type="button"
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id as any)}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all ${
                        paymentMethod === pm.id
                          ? 'border-crimson-500 bg-crimson-500/10 text-crimson-600'
                          : 'border-canvas-300 text-forest-800'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
              {paymentMethod !== 'cod' && (
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    ট্রানজেকশন আইডি (ঐচ্ছিক)
                  </label>
                  <input
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="যেমন: BKS98234KL"
                    className="w-full h-10 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && step !== 'success' && (
          <div className="p-5 border-t border-canvas-200 bg-canvas-50 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-forest-700">
                <span>সাবটোটাল</span>
                <span>{formatTaka(subtotal)}</span>
              </div>
              <div className="flex justify-between text-forest-700">
                <span>ডেলিভারি চার্জ</span>
                <span>{deliveryCharge === 0 ? 'ফ্রি' : formatTaka(deliveryCharge)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>ডিসকাউন্ট</span>
                  <span>-{formatTaka(discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-display font-bold text-xl text-forest-950 pt-2 border-t border-canvas-200">
                <span>সর্বমোট</span>
                <span className="text-crimson-600">{formatTaka(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                onClick={() => setStep('checkout')}
                className="w-full h-12 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                চেকআউট করুন <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full h-12 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                অর্ডার কনফার্ম করুন · {formatTaka(total)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
