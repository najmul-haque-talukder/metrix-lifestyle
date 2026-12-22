import React, { useState } from 'react';
import {
  X,
  Ruler,
  PackageSearch,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  Phone,
  MapPin,
} from 'lucide-react';
import { Order, Product, SizeChartRow } from '../types';
import {
  formatNumber,
  formatTaka,
  getOrderStatusLabel,
  ORDER_STATUS_META,
} from '../utils/format';
import { Lang } from '../utils/i18n';

/* ======================== SIZE GUIDE MODAL ======================== */
const DEFAULT_SIZE_ROWS: SizeChartRow[] = [
  { size: 'S', chest: '৩৮ ইঞ্চি', length: '২৭ ইঞ্চি', shoulder: '১৭ ইঞ্চি' },
  { size: 'M', chest: '৪০ ইঞ্চি', length: '২৮ ইঞ্চি', shoulder: '১৮ ইঞ্চি' },
  { size: 'L', chest: '৪২ ইঞ্চি', length: '২৯ ইঞ্চি', shoulder: '১৯ ইঞ্চি' },
  { size: 'XL', chest: '৪৪ ইঞ্চি', length: '৩০ ইঞ্চি', shoulder: '২০ ইঞ্চি' },
  { size: 'XXL', chest: '৪৬ ইঞ্চি', length: '৩১ ইঞ্চি', shoulder: '২১ ইঞ্চি' },
];

export const SizeGuideModal: React.FC<{
  open: boolean;
  rows?: SizeChartRow[];
  onClose: () => void;
}> = ({ open, rows, onClose }) => {
  if (!open) return null;
  const displayRows = rows && rows.length > 0 ? rows : DEFAULT_SIZE_ROWS;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-[26px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-forest-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Ruler className="h-5 w-5 text-gold-400" />
            <h3 className="font-display text-xl font-bold">সাইজ গাইড (ইঞ্চি)</h3>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">
          <p className="text-xs text-forest-600 mb-4">
            সব মাপ সাধারণ রেগুলার ও পোলো ফিটের জন্য। ওভারসাইজ টি-শার্টের ক্ষেত্রে বুক ২ ইঞ্চি বেশি হতে পারে।
          </p>
          <div className="overflow-hidden rounded-2xl border border-canvas-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-canvas-100 text-forest-900 font-display font-bold">
                <tr>
                  <th className="py-3 px-4">সাইজ</th>
                  <th className="py-3 px-4">বুক (Chest)</th>
                  <th className="py-3 px-4">দৈর্ঘ্য (Length)</th>
                  <th className="py-3 px-4">কাঁধ (Shoulder)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-canvas-200">
                {displayRows.map((r) => (
                  <tr key={r.size} className="hover:bg-canvas-50">
                    <td className="py-2.5 px-4 font-bold text-crimson-600">{r.size}</td>
                    <td className="py-2.5 px-4">{r.chest}</td>
                    <td className="py-2.5 px-4">{r.length}</td>
                    <td className="py-2.5 px-4">{r.shoulder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ======================== ORDER TRACKING MODAL ======================== */
export const TrackOrderModal: React.FC<{
  open: boolean;
  orders: Order[];
  lang?: Lang;
  supportPhone?: string;
  onClose: () => void;
}> = ({ open, orders, lang = 'bn', supportPhone = '01796759637', onClose }) => {
  const isEn = lang === 'en';
  const [orderIdInput, setOrderIdInput] = useState(orders[0]?.id || 'MX-1002');
  const [searched, setSearched] = useState(false);

  if (!open) return null;

  const cleanInput = orderIdInput.trim().toLowerCase();
  const cleanDigits = orderIdInput.trim().replace(/\D/g, '');

  const matchedOrder = orders.find(
    (o) =>
      o.id.toLowerCase() === cleanInput ||
      (cleanDigits.length >= 6 && o.phone.replace(/\D/g, '').includes(cleanDigits))
  );

  const steps = ['pending', 'confirmed', 'shipped', 'delivered'];
  const currentStepIdx = matchedOrder ? steps.indexOf(matchedOrder.status) : -1;
  const primaryTel = supportPhone.split('/')[0].trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-[26px] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-forest-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <PackageSearch className="h-5 w-5 text-gold-400" />
            <h3 className="font-display text-xl font-bold">
              {isEn ? 'Live Order Tracker' : 'লাইভ অর্ডার ট্র্যাকার'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearched(true);
            }}
            className="flex gap-2"
          >
            <input
              value={orderIdInput}
              onChange={(e) => {
                setOrderIdInput(e.target.value);
                setSearched(true);
              }}
              placeholder={
                isEn
                  ? 'Order ID (e.g. MX-1004) or Phone...'
                  : 'অর্ডার আইডি (যেমন: MX-1004) অথবা মোবাইল নম্বর...'
              }
              className="flex-1 h-11 px-4 rounded-full border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
            />
            <button
              type="submit"
              className="px-5 h-11 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-sm transition-colors"
            >
              {isEn ? 'Track' : 'খুঁজুন'}
            </button>
          </form>

          {/* Quick-select recent order chips */}
          {orders.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-forest-600 font-medium">
                {isEn ? 'Recent IDs:' : 'সাম্প্রতিক অর্ডার:'}
              </span>
              {orders.slice(0, 4).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setOrderIdInput(o.id);
                    setSearched(true);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                    matchedOrder?.id === o.id
                      ? 'bg-forest-900 border-forest-900 text-gold-300'
                      : 'bg-canvas-100 border-canvas-200 text-forest-800 hover:border-forest-700'
                  }`}
                >
                  {o.id}
                </button>
              ))}
            </div>
          )}

          {matchedOrder ? (
            <div className="bg-canvas-100 rounded-2xl p-5 border border-canvas-200 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-2xl text-forest-900">
                    #{matchedOrder.id}
                  </p>
                  <p className="text-xs text-forest-700 font-medium mt-0.5">
                    {matchedOrder.customerName} · {matchedOrder.phone}
                  </p>
                  <p className="text-[11px] text-forest-600 inline-flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3 text-crimson-500" />
                    {matchedOrder.address}, {matchedOrder.city}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full border text-xs font-bold shrink-0 ${
                    ORDER_STATUS_META[matchedOrder.status].badgeClass
                  }`}
                >
                  {getOrderStatusLabel(matchedOrder.status, lang)}
                </span>
              </div>

              {/* 4-Step Live Progress Timeline */}
              {matchedOrder.status !== 'cancelled' ? (
                <div className="grid grid-cols-4 gap-2 pt-2 pb-1">
                  {[
                    { key: 'pending', label: isEn ? 'Pending' : 'পেন্ডিং', icon: Clock },
                    { key: 'confirmed', label: isEn ? 'Confirmed' : 'কনফার্মড', icon: CheckCircle2 },
                    { key: 'shipped', label: isEn ? 'Shipped' : 'শিপড', icon: Truck },
                    { key: 'delivered', label: isEn ? 'Delivered' : 'ডেলিভারড', icon: CheckCircle2 },
                  ].map((st, idx) => {
                    const Icon = st.icon;
                    const done = idx <= currentStepIdx;
                    return (
                      <div key={st.key} className="text-center">
                        <div
                          className={`mx-auto h-9 w-9 rounded-full flex items-center justify-center mb-1 transition-colors ${
                            done
                              ? 'bg-forest-900 text-gold-300 shadow-sm'
                              : 'bg-white border border-canvas-300 text-canvas-300'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <p
                          className={`text-[11px] font-bold ${
                            done ? 'text-forest-900' : 'text-forest-600/45'
                          }`}
                        >
                          {st.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="px-4 py-2.5 rounded-xl bg-crimson-500/10 border border-crimson-500/30 text-crimson-700 text-xs font-bold text-center">
                  {isEn ? 'This order was cancelled.' : 'এই অর্ডারটি বাতিল করা হয়েছে।'}
                </div>
              )}

              {/* Ordered Items */}
              <div className="pt-3 border-t border-canvas-200 space-y-2">
                <p className="text-xs font-bold text-forest-900">
                  {isEn
                    ? `Ordered Items (${formatNumber(matchedOrder.items.length, 'en')})`
                    : `অর্ডারকৃত পণ্য (${formatNumber(matchedOrder.items.length, 'bn')}টি)`}
                </p>
                {matchedOrder.items.map((it, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-white rounded-xl p-2 border border-canvas-200"
                  >
                    <img
                      src={it.image}
                      alt={it.name}
                      className="h-11 w-9 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-xs text-forest-900 truncate">
                        {it.name}
                      </p>
                      <p className="text-[11px] text-forest-600">
                        {it.size} · {it.color} × {formatNumber(it.qty, lang)}
                      </p>
                    </div>
                    <span className="font-display font-bold text-xs text-crimson-600">
                      {formatTaka(it.price * it.qty, lang)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Summary */}
              <div className="pt-3 border-t border-canvas-200 space-y-1 text-xs">
                <div className="flex justify-between text-forest-700">
                  <span>{isEn ? 'Payment' : 'পেমেন্ট পদ্ধতি'}</span>
                  <span className="font-bold uppercase">
                    {matchedOrder.paymentMethod === 'cod'
                      ? isEn
                        ? 'Cash on Delivery'
                        : 'ক্যাশ অন ডেলিভারি'
                      : matchedOrder.paymentMethod}
                    {matchedOrder.trxId ? ` (${matchedOrder.trxId})` : ''}
                  </span>
                </div>
                <div className="flex justify-between text-forest-700">
                  <span>{isEn ? 'Delivery Charge' : 'ডেলিভারি চার্জ'}</span>
                  <span>
                    {matchedOrder.deliveryCharge === 0
                      ? isEn
                        ? 'Free'
                        : 'ফ্রি'
                      : formatTaka(matchedOrder.deliveryCharge, lang)}
                  </span>
                </div>
                <div className="flex justify-between font-display font-bold text-base text-forest-950 pt-1">
                  <span>{isEn ? 'Total Payable' : 'সর্বমোট বিল'}</span>
                  <span className="text-crimson-600">
                    {formatTaka(matchedOrder.total, lang)}
                  </span>
                </div>
              </div>

              {/* Support Call */}
              <a
                href={`tel:${primaryTel}`}
                className="w-full py-2.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                {isEn
                  ? `Need Help? Call ${primaryTel}`
                  : `সহায়তার জন্য কল করুন: ${primaryTel}`}
              </a>
            </div>
          ) : searched ? (
            <p className="text-sm text-crimson-600 text-center py-4">
              {isEn
                ? 'No order found with this ID or phone number.'
                : 'এই আইডি বা মোবাইল নম্বর দিয়ে কোনো অর্ডার পাওয়া যায়নি।'}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/* ======================== QUICK SEARCH MODAL ======================== */
export const QuickSearchModal: React.FC<{
  open: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (p: Product) => void;
  onSearchAll: (q: string) => void;
}> = ({ open, products, onClose, onSelectProduct, onSearchAll }) => {
  const [q, setQ] = useState('');
  if (!open) return null;

  const matches = products
    .filter((p) => {
      const s = q.trim().toLowerCase();
      return !s || p.name.toLowerCase().includes(s) || p.subtitle.toLowerCase().includes(s);
    })
    .slice(0, 5);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-forest-950/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-[24px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchAll(q.trim());
            onClose();
          }}
          className="flex items-center gap-3 px-5 py-4 border-b border-canvas-200"
        >
          <Search className="h-5 w-5 text-forest-700 shrink-0" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="পণ্য খুঁজুন (পোলো, পাঞ্জাবি, হুডি, শার্ট...)"
            className="flex-1 text-base text-forest-950 placeholder:text-forest-600/50 focus:outline-none"
          />
          <button type="button" onClick={onClose} className="text-forest-600 hover:text-crimson-500">
            <X className="h-5 w-5" />
          </button>
        </form>
        <div className="p-3 divide-y divide-canvas-100 max-h-[380px] overflow-y-auto">
          {matches.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                onSelectProduct(p);
                onClose();
              }}
              className="w-full flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-canvas-100 text-left transition-colors"
            >
              <img src={p.image} alt={p.name} className="h-12 w-10 rounded-lg object-cover bg-canvas-100" />
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-base text-forest-900 truncate">{p.name}</p>
                <p className="text-xs text-forest-600/75 truncate">{p.subtitle}</p>
              </div>
              <span className="font-display font-bold text-crimson-600">{formatTaka(p.price)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
