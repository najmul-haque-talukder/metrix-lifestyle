import React, { useState } from 'react';
import { X, Ruler, PackageSearch, Search, CheckCircle2, Clock, Truck } from 'lucide-react';
import { Order, Product } from '../types';
import { formatTaka, ORDER_STATUS_META, toBnNumber } from '../utils/format';

/* ======================== SIZE GUIDE MODAL ======================== */
export const SizeGuideModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;
  const rows = [
    { size: 'S', chest: '৩৮ ইঞ্চি', length: '২৭ ইঞ্চি', shoulder: '১৭ ইঞ্চি' },
    { size: 'M', chest: '৪০ ইঞ্চি', length: '২৮ ইঞ্চি', shoulder: '১৮ ইঞ্চি' },
    { size: 'L', chest: '৪২ ইঞ্চি', length: '২৯ ইঞ্চি', shoulder: '১৯ ইঞ্চি' },
    { size: 'XL', chest: '৪৪ ইঞ্চি', length: '৩০ ইঞ্চি', shoulder: '২০ ইঞ্চি' },
    { size: 'XXL', chest: '৪৬ ইঞ্চি', length: '৩১ ইঞ্চি', shoulder: '২১ ইঞ্চি' },
  ];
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
                {rows.map((r) => (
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
  onClose: () => void;
}> = ({ open, orders, onClose }) => {
  const [orderIdInput, setOrderIdInput] = useState('MX-1002');
  const [searched, setSearched] = useState(false);

  if (!open) return null;

  const matchedOrder = orders.find(
    (o) =>
      o.id.toLowerCase() === orderIdInput.trim().toLowerCase() ||
      o.phone.replace(/\D/g, '') === orderIdInput.trim().replace(/\D/g, '')
  );

  const steps = ['pending', 'confirmed', 'shipped', 'delivered'];
  const currentStepIdx = matchedOrder ? steps.indexOf(matchedOrder.status) : -1;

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
            <PackageSearch className="h-5 w-5 text-gold-400" />
            <h3 className="font-display text-xl font-bold">অর্ডার ট্র্যাক করুন</h3>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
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
              placeholder="অর্ডার আইডি (যেমন: MX-1002)"
              className="flex-1 h-11 px-4 rounded-full border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
            />
            <button
              type="submit"
              className="px-5 h-11 rounded-full bg-crimson-500 text-white font-display font-bold text-sm"
            >
              খুঁজুন
            </button>
          </form>

          {matchedOrder ? (
            <div className="bg-canvas-100 rounded-2xl p-5 border border-canvas-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display font-bold text-xl text-forest-900">
                    {matchedOrder.id}
                  </p>
                  <p className="text-xs text-forest-600">
                    {matchedOrder.customerName} · {matchedOrder.city}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full border text-xs font-bold ${
                    ORDER_STATUS_META[matchedOrder.status].badgeClass
                  }`}
                >
                  {ORDER_STATUS_META[matchedOrder.status].label}
                </span>
              </div>

              {matchedOrder.status !== 'cancelled' && (
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {[
                    { key: 'pending', label: 'পেন্ডিং', icon: Clock },
                    { key: 'confirmed', label: 'কনফার্মড', icon: CheckCircle2 },
                    { key: 'shipped', label: 'শিপড', icon: Truck },
                    { key: 'delivered', label: 'ডেলিভারড', icon: CheckCircle2 },
                  ].map((st, idx) => {
                    const Icon = st.icon;
                    const done = idx <= currentStepIdx;
                    return (
                      <div key={st.key} className="text-center">
                        <div
                          className={`mx-auto h-9 w-9 rounded-full flex items-center justify-center mb-1 ${
                            done
                              ? 'bg-forest-900 text-gold-300'
                              : 'bg-white border border-canvas-300 text-canvas-300'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <p className={`text-[11px] font-medium ${done ? 'text-forest-900' : 'text-forest-600/50'}`}>
                          {st.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-3 border-t border-canvas-200 flex justify-between text-sm">
                <span className="text-forest-600">মোট {toBnNumber(matchedOrder.items.length)}টি আইটেম</span>
                <span className="font-display font-bold text-crimson-600">
                  {formatTaka(matchedOrder.total)}
                </span>
              </div>
            </div>
          ) : searched ? (
            <p className="text-sm text-crimson-600 text-center py-4">
              এই আইডি দিয়ে কোনো অর্ডার পাওয়া যায়নি। উদাহরণ: MX-1001, MX-1002, MX-1004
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
