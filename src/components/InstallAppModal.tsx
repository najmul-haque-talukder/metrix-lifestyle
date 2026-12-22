import React from 'react';
import { Download, Share, PlusSquare, Smartphone, X } from 'lucide-react';
import { Lang } from '../utils/i18n';

interface InstallAppModalProps {
  open: boolean;
  lang: Lang;
  canDirectInstall: boolean;
  isIos: boolean;
  onInstallClick: () => void;
  onClose: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  open,
  lang,
  canDirectInstall,
  isIos,
  onInstallClick,
  onClose,
}) => {
  if (!open) return null;
  const isEn = lang === 'en';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[26px] shadow-2xl overflow-hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="bg-forest-900 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/favicon.png"
              alt="Metrix App"
              className="h-11 w-11 rounded-xl bg-white p-1.5 object-contain"
            />
            <div>
              <h3 className="font-display text-lg font-bold leading-snug">
                {isEn ? 'Install Metrix App' : 'মেট্রিক্স অ্যাপ ডাউনলোড করুন'}
              </h3>
              <p className="text-[11px] text-gold-300">
                {isEn ? 'Fast, lightweight & full-screen' : 'হালকা, দ্রুত ও ফুল-স্ক্রিন শপিং'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {canDirectInstall ? (
            <>
              <p className="text-sm text-forest-700 leading-relaxed">
                {isEn
                  ? 'Add Metrix Lifestyle directly to your home screen for one-tap shopping, instant order tracking, and app-like speed.'
                  : 'আপনার ফোনের হোম স্ক্রিনে সরাসরি মেট্রিক্স লাইফস্টাইল অ্যাপ ইনস্টল করুন—এক ট্যাপেই শপিং ও দ্রুত অর্ডার ট্র্যাকিং!'}
              </p>
              <button
                onClick={() => {
                  onInstallClick();
                  onClose();
                }}
                className="w-full h-12 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="h-4 w-4" />
                {isEn ? 'Install App Now' : 'এখনই অ্যাপ ইনস্টল করুন'}
              </button>
            </>
          ) : isIos ? (
            <div className="space-y-3 text-sm text-forest-800">
              <p className="font-display font-bold text-forest-900">
                {isEn ? 'Install on iPhone / Safari:' : 'iPhone / Safari-তে ইনস্টল করার নিয়ম:'}
              </p>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-canvas-100 border border-canvas-200">
                <span className="h-8 w-8 rounded-full bg-forest-900 text-gold-300 flex items-center justify-center shrink-0">
                  <Share className="h-4 w-4" />
                </span>
                <p className="text-xs">
                  {isEn
                    ? '1. Tap the Share button at the bottom of Safari.'
                    : '১. Safari ব্রাউজারের নিচে Share (↑) আইকনে ট্যাপ করুন।'}
                </p>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-canvas-100 border border-canvas-200">
                <span className="h-8 w-8 rounded-full bg-forest-900 text-gold-300 flex items-center justify-center shrink-0">
                  <PlusSquare className="h-4 w-4" />
                </span>
                <p className="text-xs">
                  {isEn
                    ? '2. Tap "Add to Home Screen" and confirm.'
                    : '২. "Add to Home Screen" সিলেক্ট করে Add চাপুন।'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-sm text-forest-800">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-canvas-100 border border-canvas-200">
                <Smartphone className="h-5 w-5 text-crimson-500 shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">
                  {isEn
                    ? 'Open the browser menu (⋮ in Chrome) and tap "Install app" or "Add to Home screen" to install Metrix Lifestyle on your device.'
                    : 'আপনার ব্রাউজারের মেনু (Chrome-এ ⋮) খুলে "Install app" অথবা "Add to Home screen" ট্যাপ করলেই অ্যাপটি ফোনে ইনস্টল হয়ে যাবে!'}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-2 text-xs font-bold text-forest-600 hover:text-forest-900"
          >
            {isEn ? 'Close' : 'বন্ধ করুন'}
          </button>
        </div>
      </div>
    </div>
  );
};
