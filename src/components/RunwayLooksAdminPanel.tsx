import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CategorySlug, Product, RunwayLook, RunwayPin } from '../types';
import { CATEGORY_LABELS, toBnNumber } from '../utils/format';
import { Lang } from '../utils/i18n';
import { convertImageFileToWebP } from '../utils/webp';

interface RunwayLooksAdminPanelProps {
  looks: RunwayLook[];
  products: Product[];
  lang: Lang;
  onUpdateLooks: (looks: RunwayLook[]) => void;
}

const createBlankLook = (index: number, products: Product[]): RunwayLook => {
  const num = String(index + 1).padStart(2, '0');
  const p1 = products[0]?.id || 'mx-p-101';
  const p2 = products[1]?.id || p1;
  const p3 = products[2]?.id || p1;
  return {
    id: `look-${Date.now().toString().slice(-5)}`,
    eyebrow: `লুক ${toBnNumber(num)}`,
    eyebrowEn: `Look ${num}`,
    title: 'নতুন কম্বো লুক',
    titleEn: 'New Combo Look',
    subtitle: 'ডানে-বামে ড্র্যাগ করে ঘোরান, আর পিনে ট্যাপ করে পছন্দের পোশাক বেছে নিন।',
    subtitleEn: 'Drag left or right to rotate the runway. Tap a pin to shop the piece.',
    image: '/images/runway-look-1.png',
    category: 'polo',
    discountPercent: 10,
    active: true,
    pins: [
      { pin: 1, productId: p1, left: 50, top: 34 },
      { pin: 2, productId: p2, left: 50, top: 56 },
      { pin: 3, productId: p3, left: 52, top: 78 },
    ],
  };
};

export const RunwayLooksAdminPanel: React.FC<RunwayLooksAdminPanelProps> = ({
  looks,
  products,
  lang,
  onUpdateLooks,
}) => {
  const isEn = lang === 'en';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<RunwayLook | null>(null);
  const [deleteStepId, setDeleteStepId] = useState<{ id: string; step: 1 | 2 } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStat, setUploadStat] = useState<string>('');

  const openEditor = (look: RunwayLook) => {
    setEditingId(look.id);
    setDraft(JSON.parse(JSON.stringify(look)));
  };

  const handleAddNew = () => {
    const newLook = createBlankLook(looks.length, products);
    const updated = [...looks, newLook];
    onUpdateLooks(updated);
    openEditor(newLook);
  };

  const handleSaveDraft = () => {
    if (!draft) return;
    onUpdateLooks(looks.map((l) => (l.id === draft.id ? draft : l)));
    setEditingId(null);
    setDraft(null);
  };

  const moveLook = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= looks.length) return;
    const copy = [...looks];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onUpdateLooks(copy);
  };

  const toggleActive = (id: string) => {
    onUpdateLooks(looks.map((l) => (l.id === id ? { ...l, active: !l.active } : l)));
  };

  const handleDeleteClick = (id: string) => {
    if (looks.length <= 1) return;
    if (!deleteStepId || deleteStepId.id !== id) {
      setDeleteStepId({ id, step: 1 });
      return;
    }
    if (deleteStepId.step === 1) {
      setDeleteStepId({ id, step: 2 });
      return;
    }
    onUpdateLooks(looks.filter((l) => l.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setDraft(null);
    }
    setDeleteStepId(null);
  };

  const updatePin = (pinIdx: number, patch: Partial<RunwayPin>) => {
    if (!draft) return;
    const nextPins = draft.pins.map((p, i) => (i === pinIdx ? { ...p, ...patch } : p));
    setDraft({ ...draft, pins: nextPins });
  };

  const addPin = () => {
    if (!draft) return;
    const nextNum = draft.pins.length + 1;
    setDraft({
      ...draft,
      pins: [
        ...draft.pins,
        { pin: nextNum, productId: products[0]?.id || '', left: 50, top: 50 },
      ],
    });
  };

  const removePin = (pinIdx: number) => {
    if (!draft || draft.pins.length <= 1) return;
    const filtered = draft.pins
      .filter((_, i) => i !== pinIdx)
      .map((p, i) => ({ ...p, pin: i + 1 }));
    setDraft({ ...draft, pins: filtered });
  };

  const handleUploadImage = async (file: File) => {
    if (!draft) return;
    setUploading(true);
    setUploadStat('');
    try {
      // ALWAYS convert every image (JPG, PNG, etc.) to lightweight WebP (keeps PNG transparency!)
      const res = await convertImageFileToWebP(file, 1100, 0.84);
      setDraft((prev) => (prev ? { ...prev, image: res.dataUrl } : prev));
      setUploadStat(`WebP: ${res.originalKB} KB → ${res.webpKB} KB`);
    } catch {
      setUploadStat('');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-canvas-200">
        <div>
          <h2 className="font-display text-xl font-bold text-forest-900">
            {isEn
              ? '360° Runway Combo Models Manager'
              : '৩৬০° রানওয়ে কম্বো মডেল ম্যানেজার'}
          </h2>
          <p className="text-xs text-forest-600 mt-0.5">
            {isEn
              ? 'Add, reorder, hide, upload cutout PNGs, edit discounts & move interactive product pins'
              : 'সব মডেল ছবি, নাম, ডিসকাউন্ট, ক্রম এবং পোশাকের ওপরের পিনগুলো এখান থেকেই নিয়ন্ত্রণ করুন'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddNew}
          className="h-10 px-4 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>{isEn ? 'Add New Model' : 'নতুন মডেল যোগ করুন'}</span>
        </button>
      </div>

      {/* Model List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {looks.map((look, idx) => {
          const isDel1 = deleteStepId?.id === look.id && deleteStepId.step === 1;
          const isDel2 = deleteStepId?.id === look.id && deleteStepId.step === 2;
          return (
            <div
              key={look.id}
              className={`rounded-2xl border p-3.5 flex items-center gap-3.5 transition-colors ${
                look.active
                  ? 'bg-canvas-50/70 border-canvas-200'
                  : 'bg-canvas-100/70 border-dashed border-canvas-300 opacity-65'
              }`}
            >
              <div className="h-24 w-16 rounded-xl bg-white border border-canvas-200 flex items-end justify-center overflow-hidden shrink-0">
                <img
                  src={look.image}
                  alt={look.title}
                  className="h-full w-full object-contain object-bottom"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-forest-900 text-gold-300 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-bold text-crimson-600">
                    -{look.discountPercent}%
                  </span>
                  <span className="text-[10px] text-forest-600">
                    {look.pins.length} {isEn ? 'pins' : 'পিন'}
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-forest-950 truncate mt-1">
                  {isEn ? look.titleEn : look.title}
                </p>
                <p className="text-[11px] text-forest-600 truncate">
                  {CATEGORY_LABELS[look.category] || look.category}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                  <button
                    type="button"
                    onClick={() => openEditor(look)}
                    className="h-7 px-2.5 rounded-full bg-white border border-canvas-300 hover:bg-forest-900 hover:text-gold-300 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>{isEn ? 'Edit' : 'এডিট'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLook(idx, -1)}
                    disabled={idx === 0}
                    className="h-7 w-7 rounded-full bg-white border border-canvas-300 hover:bg-canvas-200 disabled:opacity-35 flex items-center justify-center"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLook(idx, 1)}
                    disabled={idx === looks.length - 1}
                    className="h-7 w-7 rounded-full bg-white border border-canvas-300 hover:bg-canvas-200 disabled:opacity-35 flex items-center justify-center"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(look.id)}
                    className="h-7 w-7 rounded-full bg-white border border-canvas-300 hover:bg-canvas-200 flex items-center justify-center"
                    title={look.active ? 'Hide' : 'Show'}
                  >
                    {look.active ? (
                      <Eye className="h-3.5 w-3.5 text-emerald-700" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-forest-500" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(look.id)}
                    disabled={looks.length <= 1}
                    onBlur={() => setTimeout(() => setDeleteStepId(null), 2500)}
                    className={`h-7 px-2 rounded-full border text-[10px] font-bold inline-flex items-center gap-1 disabled:opacity-35 transition-colors ${
                      isDel2
                        ? 'bg-crimson-600 border-crimson-600 text-white'
                        : isDel1
                        ? 'bg-gold-400 border-gold-500 text-forest-950'
                        : 'bg-white border-canvas-300 text-crimson-600 hover:bg-crimson-50'
                    }`}
                  >
                    <Trash2 className="h-3 w-3" />
                    {isDel2
                      ? isEn
                        ? 'Sure? Delete'
                        : 'নিশ্চিত মুছুন'
                      : isDel1
                      ? isEn
                        ? 'Confirm?'
                        : 'আবার ক্লিক'
                      : null}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Editor with Live Pin Placement Preview */}
      {editingId && draft && (
        <div
          className="fixed inset-0 z-50 bg-forest-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            setEditingId(null);
            setDraft(null);
          }}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] bg-white rounded-[26px] shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-forest-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {isEn ? 'Edit Runway Model & Pins' : 'মডেল ও পিন এডিট করুন'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setDraft(null);
                }}
                className="h-8 w-8 rounded-full hover:bg-white/15 flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-6">
              {/* Live Visual Pin Preview */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-forest-700">
                  {isEn ? 'Live Pin Preview' : 'লাইভ পিন প্রিভিউ'}
                </p>
                <div className="relative h-[380px] rounded-2xl bg-canvas-100 border border-canvas-200 flex items-end justify-center overflow-hidden">
                  <img
                    src={draft.image}
                    alt={draft.title}
                    className="h-full w-full object-contain object-bottom pointer-events-none"
                  />
                  {draft.pins.map((p) => (
                    <span
                      key={p.pin}
                      style={{ left: `${p.left}%`, top: `${p.top}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-forest-950 text-white border border-white text-[10px] font-bold flex items-center justify-center shadow-lg tabular-nums"
                    >
                      {p.pin}
                    </span>
                  ))}
                </div>
                <label className="w-full h-10 rounded-full bg-canvas-100 hover:bg-canvas-200 border border-canvas-300 text-forest-900 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {uploading
                      ? isEn
                        ? 'Converting to WebP...'
                        : 'WebP কনভার্ট হচ্ছে...'
                      : isEn
                      ? 'Upload Image (Auto WebP)'
                      : 'ছবি আপলোড করুন (Auto WebP)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadImage(file);
                    }}
                  />
                </label>
                {uploadStat && (
                  <p className="text-[11px] font-bold text-emerald-700 text-center">
                    ✓ {uploadStat}
                  </p>
                )}
              </div>

              {/* Fields & Pin Controls */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Image URL / Path' : 'ইমেজ URL / পাথ'}
                  </label>
                  <input
                    value={draft.image}
                    onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-canvas-300 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Title (Bangla)' : 'শিরোনাম (বাংলা)'}
                    </label>
                    <input
                      value={draft.title}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl border border-canvas-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Title (English)' : 'শিরোনাম (ইংরেজি)'}
                    </label>
                    <input
                      value={draft.titleEn}
                      onChange={(e) => setDraft({ ...draft, titleEn: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl border border-canvas-300 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Label (BN)' : 'লেবেল (বাংলা)'}
                    </label>
                    <input
                      value={draft.eyebrow}
                      onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl border border-canvas-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Combo Discount (%)' : 'কম্বো ছাড় (%)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={70}
                      value={draft.discountPercent}
                      onChange={(e) =>
                        setDraft({ ...draft, discountPercent: Number(e.target.value) || 0 })
                      }
                      className="w-full h-9 px-3 rounded-xl border border-canvas-300 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Category' : 'ক্যাটাগরি'}
                    </label>
                    <select
                      value={draft.category}
                      onChange={(e) =>
                        setDraft({ ...draft, category: e.target.value as CategorySlug | 'all' })
                      }
                      className="w-full h-9 px-2.5 rounded-xl border border-canvas-300 text-xs bg-white"
                    >
                      {Object.entries(CATEGORY_LABELS).map(([slug, label]) => (
                        <option key={slug} value={slug}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Hotspot Pins Editor */}
                <div className="pt-2 border-t border-canvas-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-sm text-forest-900">
                      {isEn ? 'Interactive Product Pins' : 'ইন্টারঅ্যাক্টিভ প্রোডাক্ট পিন'}
                    </h4>
                    <button
                      type="button"
                      onClick={addPin}
                      className="text-xs font-bold text-crimson-600 hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {isEn ? 'Add Pin' : 'পিন যোগ করুন'}
                    </button>
                  </div>

                  {draft.pins.map((pin, pIdx) => (
                    <div
                      key={pin.pin}
                      className="p-3 rounded-xl bg-canvas-50 border border-canvas-200 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="h-6 w-6 rounded-full bg-forest-950 text-white text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {pin.pin}
                        </span>
                        <select
                          value={pin.productId}
                          onChange={(e) => updatePin(pIdx, { productId: e.target.value })}
                          className="flex-1 h-8 px-2 rounded-lg border border-canvas-300 text-xs bg-white"
                        >
                          {products.map((prod) => (
                            <option key={prod.id} value={prod.id}>
                              {prod.name} (৳{prod.price})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => removePin(pIdx)}
                          disabled={draft.pins.length <= 1}
                          className="h-8 w-8 rounded-lg border border-canvas-300 text-crimson-600 hover:bg-crimson-50 disabled:opacity-30 flex items-center justify-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-[11px] text-forest-700">
                        <label className="flex items-center gap-2">
                          <span className="w-10 font-bold">X: {pin.left}%</span>
                          <input
                            type="range"
                            min={5}
                            max={95}
                            value={pin.left}
                            onChange={(e) => updatePin(pIdx, { left: Number(e.target.value) })}
                            className="flex-1 accent-forest-900"
                          />
                        </label>
                        <label className="flex items-center gap-2">
                          <span className="w-10 font-bold">Y: {pin.top}%</span>
                          <input
                            type="range"
                            min={5}
                            max={95}
                            value={pin.top}
                            onChange={(e) => updatePin(pIdx, { top: Number(e.target.value) })}
                            className="flex-1 accent-forest-900"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-canvas-50 border-t border-canvas-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setDraft(null);
                }}
                className="h-10 px-5 rounded-full border border-canvas-300 text-xs font-bold text-forest-800 hover:bg-canvas-200"
              >
                {isEn ? 'Cancel' : 'বাতিল'}
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="h-10 px-6 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-xs transition-colors"
              >
                {isEn ? 'Save Model Changes' : 'পরিবর্তন সেভ করুন'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
