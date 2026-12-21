import React, { useState } from 'react';
import { X, Copy, Check, ArrowRight, Sparkles } from 'lucide-react';
import { CategorySlug, PromoPopupConfig } from '../types';
import { Lang } from '../utils/i18n';

interface PromoPopupModalProps {
  open: boolean;
  config: PromoPopupConfig;
  lang: Lang;
  onClose: () => void;
  onAction: (category: CategorySlug | 'all') => void;
}

export const PromoPopupModal: React.FC<PromoPopupModalProps> = ({
  open,
  config,
  lang,
  onClose,
  onAction,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const isEn = lang === 'en';
  const eyebrow = isEn ? config.eyebrowEn || config.eyebrow : config.eyebrow;
  const title = isEn ? config.titleEn || config.title : config.title;
  const description = isEn ? config.descriptionEn || config.description : config.description;
  const ctaLabel = isEn ? config.ctaLabelEn || config.ctaLabel : config.ctaLabel;

  const handleCopy = () => {
    if (!config.couponCode) return;
    navigator.clipboard?.writeText(config.couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-white rounded-[28px] shadow-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
      >
        <button
          onClick={onClose}
          aria-label="Close popup"
          className="absolute top-3.5 right-3.5 z-20 h-9 w-9 rounded-full bg-white/90 hover:bg-forest-900 hover:text-white border border-canvas-200 flex items-center justify-center transition-colors shadow-sm"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Image Side */}
        <div className="sm:col-span-5 relative min-h-[200px] sm:min-h-full bg-forest-900">
          <img
            src={config.image}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent" />
          <div className="relative h-full p-5 flex items-end">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400 text-forest-950 text-[11px] font-bold">
              <Sparkles className="h-3 w-3" />
              Metrix Lifestyle
            </span>
          </div>
        </div>

        {/* Content Side */}
        <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <span className="inline-block self-start px-3 py-1 rounded-full bg-crimson-500/10 text-crimson-600 text-xs font-bold">
            {eyebrow}
          </span>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-forest-900 leading-[1.28]">
            {title}
          </h2>

          <p className="text-sm text-forest-700 leading-relaxed">{description}</p>

          {config.couponCode && (
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-canvas-100 border-2 border-dashed border-forest-900/20">
              <div>
                <p className="text-[10px] font-medium text-forest-600">
                  {isEn ? 'PROMO CODE' : 'প্রোমো কোড'}
                </p>
                <p className="font-display text-xl font-bold text-forest-950 tracking-wider">
                  {config.couponCode}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white text-xs font-display font-bold transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? (isEn ? 'Copied!' : 'কপি হয়েছে!') : isEn ? 'Copy' : 'কপি'}
              </button>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={() => {
                onAction(config.targetCategory);
                onClose();
              }}
              className="flex-1 h-11 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="px-4 h-11 rounded-full text-xs font-bold text-forest-600 hover:text-forest-900"
            >
              {isEn ? 'Later' : 'পরে দেখব'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
