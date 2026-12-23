import React, { useState } from 'react';
import { ArrowRight, Download, Facebook, Instagram, Mail, MapPin, Phone, Youtube, X, Globe, MessageCircle } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CategorySlug, SocialPlatform, StoreSettings, ViewMode } from '../types';
import { Lang, TRANSLATIONS } from '../utils/i18n';
import { toBnNumber } from '../utils/format';

interface FooterProps {
  settings: StoreSettings;
  lang: Lang;
  onNavigate: (view: ViewMode, category?: CategorySlug | 'all') => void;
  onOpenSizeGuide: () => void;
  onOpenTrackOrder: () => void;
  onOpenInstallApp?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  lang,
  onNavigate,
  onOpenSizeGuide,
  onOpenTrackOrder,
  onOpenInstallApp,
}) => {
  const t = TRANSLATIONS[lang];
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="relative mt-6">
      {/* Illustrated Landscape Silhouette Transition */}
      <div className="relative w-full overflow-hidden leading-none pointer-events-none select-none bg-canvas-100">
        <svg
          viewBox="0 0 1440 160"
          className="w-full h-24 sm:h-36 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0,120 Q180,40 360,95 T760,65 T1140,88 T1440,52 L1440,160 L0,160 Z"
            fill="#1f493f"
            opacity="0.55"
          />
          <path
            d="M0,132 Q240,68 480,115 T940,86 T1440,108 L1440,160 L0,160 Z"
            fill="#14332c"
          />
          <path
            d="M0,148 Q320,104 680,134 T1220,122 T1440,136 L1440,160 L0,160 Z"
            fill="#0d1f1b"
          />
        </svg>
      </div>

      {/* Main Dark Pine Footer */}
      <div className="bg-forest-900 text-canvas-200/85 pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <BrandLogo variant="light" customSrc={settings.logoWhiteUrl} />
              <p className="text-sm text-canvas-300/75 leading-relaxed max-w-sm">
                {t.footerDesc}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => onNavigate('shop', 'all')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-sm transition-colors"
                >
                  {t.ctaBtn} <ArrowRight className="h-4 w-4" />
                </button>
                {onOpenInstallApp && (
                  <button
                    onClick={onOpenInstallApp}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-display font-bold text-sm transition-colors"
                  >
                    <Download className="h-4 w-4 text-gold-300" />
                    {lang === 'en' ? 'Get App' : 'অ্যাপ ডাউনলোড'}
                  </button>
                )}
              </div>
              <div className="flex items-center flex-wrap gap-2.5 pt-2">
                {(() => {
                  const list =
                    settings.socialLinks && settings.socialLinks.length > 0
                      ? settings.socialLinks
                      : [
                          { id: 'f-fb', platform: 'facebook' as SocialPlatform, label: 'Facebook', url: settings.facebookUrl, active: !!settings.facebookUrl },
                          { id: 'f-ig', platform: 'instagram' as SocialPlatform, label: 'Instagram', url: settings.instagramUrl || '', active: !!settings.instagramUrl },
                          { id: 'f-yt', platform: 'youtube' as SocialPlatform, label: 'YouTube', url: settings.youtubeUrl || '', active: !!settings.youtubeUrl },
                          { id: 'f-wa', platform: 'whatsapp' as SocialPlatform, label: 'WhatsApp', url: settings.whatsappUrl || '', active: !!settings.whatsappUrl },
                        ];
                  return list
                    .filter((s) => s.active && s.url)
                    .map((s) => {
                      const renderIcon = () => {
                        if (s.platform === 'facebook') return <Facebook className="h-4 w-4" />;
                        if (s.platform === 'instagram') return <Instagram className="h-4 w-4" />;
                        if (s.platform === 'youtube') return <Youtube className="h-4 w-4" />;
                        if (s.platform === 'whatsapp') return <MessageCircle className="h-4 w-4" />;
                        return <Globe className="h-4 w-4" />;
                      };
                      return (
                        <a
                          key={s.id}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.label}
                          title={s.label}
                          className="h-9 w-9 rounded-full bg-white/10 hover:bg-gold-400 hover:text-forest-950 flex items-center justify-center transition-colors"
                        >
                          {renderIcon()}
                        </a>
                      );
                    });
                })()}
              </div>
            </div>

            {/* Links Column 1 */}
            <div className="lg:col-span-2">
              <h4 className="font-display font-bold text-gold-300 text-sm mb-4">{t.footerCol1}</h4>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'প্রিমিয়াম পোলো', cat: 'polo' as const },
                  { label: 'ওভারসাইজ টি-শার্ট', cat: 'tshirt' as const },
                  { label: 'পাঞ্জাবি ও কুর্তা', cat: 'panjabi' as const },
                  { label: 'ক্যাজুয়াল শার্ট', cat: 'shirt' as const },
                  { label: 'হুডি ও উইন্টার', cat: 'hoodie' as const },
                ].map((link) => (
                  <li key={link.cat}>
                    <button
                      onClick={() => onNavigate('shop', link.cat)}
                      className="hover:text-gold-300 transition-colors"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Links Column 2 */}
            <div className="lg:col-span-3">
              <h4 className="font-display font-bold text-gold-300 text-sm mb-4">{t.footerCol2}</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button onClick={onOpenTrackOrder} className="hover:text-gold-300 transition-colors">
                    {t.utilTrack}
                  </button>
                </li>
                <li>
                  <button onClick={onOpenSizeGuide} className="hover:text-gold-300 transition-colors">
                    {t.utilSize}
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setLegalModal('privacy')}
                    className="hover:text-gold-300 transition-colors"
                  >
                    {t.privacyLabel}
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setLegalModal('terms')}
                    className="hover:text-gold-300 transition-colors"
                  >
                    {t.termsLabel}
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('admin')}
                    className="text-gold-300/90 hover:text-gold-400 transition-colors"
                  >
                    {t.adminPanelLink}
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact Column */}
            <div className="lg:col-span-3">
              <h4 className="font-display font-bold text-gold-300 text-sm mb-4">{t.footerCol3}</h4>
              <div className="space-y-3 text-sm">
                <a
                  href="tel:01796759637"
                  className="flex items-start gap-2.5 hover:text-gold-300 transition-colors"
                >
                  <Phone className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                  <div className="leading-snug">
                    <p>01796759637</p>
                    <p>01687897681</p>
                  </div>
                </a>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 hover:text-gold-300 transition-colors"
                >
                  <Mail className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>{settings.email}</span>
                </a>
                <a
                  href={settings.facebookUrl || 'https://www.facebook.com/metrixlifestyle'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-gold-300 transition-colors"
                >
                  <Facebook className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>facebook.com/metrixlifestyle</span>
                </a>
                <a
                  href={settings.mapUrl || 'https://maps.app.goo.gl/YTs7kVkEty1bNJjo8'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 text-xs text-canvas-300/85 hover:text-gold-300 pt-1 leading-relaxed transition-colors"
                >
                  <MapPin className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                  <span>
                    {settings.address || 'রাজাবাড়ি চৌরাস্তা, কামারপাড়া, উত্তরা'}
                    <br />
                    <span className="text-gold-300 underline">{t.openMap} →</span>
                    <br />
                    {t.footerHours}
                  </span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-canvas-300/65">
            <p>
              © {lang === 'en' ? new Date().getFullYear() : toBnNumber(new Date().getFullYear())}{' '}
              {settings.brandName}। {t.copyrightSuffix}
            </p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setLegalModal('privacy')}
                className="hover:text-gold-300 transition-colors"
              >
                Privacy Policy
              </button>
              <span className="text-white/20">|</span>
              <button
                onClick={() => setLegalModal('terms')}
                className="hover:text-gold-300 transition-colors"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy Policy / Terms & Conditions Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-[26px] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-forest-900 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">
                {legalModal === 'privacy'
                  ? 'প্রাইভেসি পলিসি (Privacy Policy)'
                  : 'টার্মস ও কন্ডিশনস (Terms & Conditions)'}
              </h3>
              <button
                onClick={() => setLegalModal(null)}
                className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto text-sm text-forest-800 space-y-4 leading-relaxed">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    <strong>মেট্রিক্স লাইফস্টাইল (Metrix Lifestyle)</strong> আপনার ব্যক্তিগত তথ্যের গোপনীয়তা রক্ষায় সম্পূর্ণ প্রতিশ্রুতিবদ্ধ।
                  </p>
                  <div>
                    <h4 className="font-display font-bold text-base text-forest-900 mb-1">
                      ১. আমরা কী তথ্য সংগ্রহ করি
                    </h4>
                    <p>
                      অর্ডার সম্পন্ন ও ডেলিভারি নিশ্চিত করার জন্য আপনার নাম, মোবাইল নম্বর, ইমেইল ঠিকানা এবং ডেলিভারি ঠিকানা সংগ্রহ করা হয়।
                    </p>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base text-forest-900 mb-1">
                      ২. তথ্যের ব্যবহার
                    </h4>
                    <p>
                      আপনার তথ্য কেবল অর্ডার প্রসেসিং, কুরিয়ার ডেলিভারি, অর্ডার আপডেট এবং কাস্টমার সাপোর্টের জন্য ব্যবহৃত হয়। আমরা কোনো তৃতীয় পক্ষের কাছে আপনার ব্যক্তিগত তথ্য বিক্রি বা শেয়ার করি না।
                    </p>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base text-forest-900 mb-1">
                      ৩. যোগাযোগ
                    </h4>
                    <p>
                      প্রাইভেসি সংক্রান্ত যেকোনো প্রশ্নে যোগাযোগ করুন: <strong>metrixjerseys@gmail.com</strong> অথবা কল করুন <strong>01796759637 / 01687897681</strong>।
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    <strong>মেট্রিক্স লাইফস্টাইল</strong> ওয়েবসাইট থেকে অর্ডার করার মাধ্যমে আপনি নিচের শর্তাবলীর সাথে সম্মত হচ্ছেন:
                  </p>
                  <div>
                    <h4 className="font-display font-bold text-base text-forest-900 mb-1">
                      ১. অর্ডার ও কনফার্মেশন
                    </h4>
                    <p>
                      সকল অর্ডার ফোনে বা মেসেজে কনফার্মেশনের পর প্রক্রিয়াজাত করা হয়। স্টকের প্রাপ্যতা অনুযায়ী অর্ডার ডেলিভারি দেওয়া হবে।
                    </p>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base text-forest-900 mb-1">
                      ২. ডেলিভারি ও পেমেন্ট
                    </h4>
                    <p>
                      সারা বাংলাদেশে ক্যাশ অন ডেলিভারি, বিকাশ এবং নগদের মাধ্যমে পেমেন্ট গ্রহণ করা হয়। ঢাকায় সাধারণত ২৪–৪৮ ঘণ্টা এবং ঢাকার বাইরে ২–৪ কার্যদিবসে ডেলিভারি সম্পন্ন হয়।
                    </p>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base text-forest-900 mb-1">
                      ৩. এক্সচেঞ্জ ও রিটার্ন নীতি
                    </h4>
                    <p>
                      পণ্য গ্রহণের <strong>৭ দিনের মধ্যে</strong> অব্যবহৃত ও ট্যাগসহ অবস্থায় সাইজ বা ত্রুটিজনিত কারণে এক্সচেঞ্জ করা যাবে। বিস্তারিত জানতে কল করুন: <strong>01796759637</strong>।
                    </p>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-base text-forest-900 mb-1">
                      ৪. ঠিকানা
                    </h4>
                    <p>রাজাবাড়ি চৌরাস্তা, কামারপাড়া, উত্তরা, ঢাকা।</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
