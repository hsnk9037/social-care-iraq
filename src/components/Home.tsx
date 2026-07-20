/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppPage } from '../types';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DEFAULT_HOMEPAGE_CONFIG, HomepageConfig } from '../defaultHomeConfig';

interface HomeProps {
  setCurrentPage: (page: AppPage) => void;
}

// Simple helper to render Lucide Icons dynamically by string name
function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = (Icons as any)[name];
  if (!IconComponent) return <Icons.HelpCircle className={className} />;
  return <IconComponent className={className} />;
}

export default function Home({ setCurrentPage }: HomeProps) {
  // Accordion State for FAQ
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [selectedNews, setSelectedNews] = useState<any | null>(null);

  // Core homepage configuration loaded dynamically
  const [homeConfig, setHomeConfig] = useState<HomepageConfig>(() => {
    try {
      const stored = localStorage.getItem('gov_homepage_config');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error reading home config:', e);
    }
    return DEFAULT_HOMEPAGE_CONFIG;
  });

  // Visual Identity settings (synced with platform identity management tab)
  const [agencyName, setAgencyName] = useState(() => {
    try {
      return localStorage.getItem('gov_agency_name') || 'جمهورية العراق • وزارة العمل والشؤون الاجتماعية';
    } catch {
      return 'جمهورية العراق • وزارة العمل والشؤون الاجتماعية';
    }
  });

  const [agencySubtitle, setAgencySubtitle] = useState(() => {
    try {
      return localStorage.getItem('gov_agency_subtitle') || 'هيئة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية';
    } catch {
      return 'هيئة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية';
    }
  });

  useEffect(() => {
    const loadConfig = () => {
      try {
        const stored = localStorage.getItem('gov_homepage_config');
        if (stored) {
          setHomeConfig(JSON.parse(stored));
        } else {
          setHomeConfig(DEFAULT_HOMEPAGE_CONFIG);
        }

        setAgencyName(localStorage.getItem('gov_agency_name') || 'جمهورية العراق • وزارة العمل والشؤون الاجتماعية');
        setAgencySubtitle(localStorage.getItem('gov_agency_subtitle') || 'هيئة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية');
      } catch (e) {
        console.error('Error reloading home config:', e);
      }
    };

    window.addEventListener('storage', loadConfig);
    window.addEventListener('admin_config_updated', loadConfig);

    return () => {
      window.removeEventListener('storage', loadConfig);
      window.removeEventListener('admin_config_updated', loadConfig);
    };
  }, []);

  const toggleFaq = (index: number) => {
    if (openFaqIndex === index) {
      setOpenFaqIndex(null);
    } else {
      setOpenFaqIndex(index);
    }
  };

  // Safe mappings
  const heroData = homeConfig.hero || DEFAULT_HOMEPAGE_CONFIG.hero;
  const aboutData = homeConfig.about || DEFAULT_HOMEPAGE_CONFIG.about;
  const servicesData = (homeConfig.services || DEFAULT_HOMEPAGE_CONFIG.services).filter(s => s.visible !== false);
  const beneficiariesData = (homeConfig.beneficiaries || DEFAULT_HOMEPAGE_CONFIG.beneficiaries).filter(b => b.visible !== false);
  const stepsData = (homeConfig.steps || DEFAULT_HOMEPAGE_CONFIG.steps).filter(s => s.visible !== false);
  const featuresData = (homeConfig.features || DEFAULT_HOMEPAGE_CONFIG.features).filter(f => f.visible !== false);
  const statsData = homeConfig.stats || DEFAULT_HOMEPAGE_CONFIG.stats;
  const statsItems = (statsData.items || DEFAULT_HOMEPAGE_CONFIG.stats.items).filter(s => s.visible !== false);
  const newsData = (homeConfig.news || DEFAULT_HOMEPAGE_CONFIG.news).filter(n => n.visible !== false);
  const faqsData = (homeConfig.faqs || DEFAULT_HOMEPAGE_CONFIG.faqs).filter(f => f.visible !== false);

  const sectionsOrder = homeConfig.sectionsOrder || DEFAULT_HOMEPAGE_CONFIG.sectionsOrder;
  const sectionsVisibility = homeConfig.sectionsVisibility || DEFAULT_HOMEPAGE_CONFIG.sectionsVisibility;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-24 py-6 text-right"
      dir="rtl"
    >
      {sectionsOrder.map((sectionId) => {
        // If section is toggled off, skip rendering
        if (sectionsVisibility[sectionId] === false) {
          return null;
        }

        switch (sectionId) {
          case 'hero':
            return (
              <section 
                key="hero"
                id="home-hero" 
                className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-2xl dark:bg-gray-950 border border-slate-800"
              >
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]"></div>
                <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-600/10 blur-3xl"></div>
                <div className="absolute -left-24 -bottom-24 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl"></div>

                <div className="relative mx-auto max-w-7xl px-6 py-12 sm:px-12 sm:py-20 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  {/* Right Column: Text & Navigation */}
                  <div className="lg:col-span-7 space-y-6 text-right">
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4.5 py-1.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20 backdrop-blur-md"
                    >
                      <Icons.Building className="h-4 w-4 text-emerald-400" />
                      <span>{agencyName}</span>
                    </motion.div>

                    <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight text-white">
                      {heroData.title}
                    </h1>

                    <p className="font-sans text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                      {heroData.description}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-start">
                      <button
                        onClick={() => setCurrentPage(AppPage.SOCIAL_CARE)}
                        className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-600 px-8 py-4 text-base font-bold text-white shadow-xl shadow-emerald-600/30 hover:bg-emerald-700 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer w-full sm:w-auto"
                      >
                        <Icons.FileSpreadsheet className="h-5.5 w-5.5 shrink-0" />
                        <span>التقديم على الرعاية الاجتماعية</span>
                      </button>
                    </div>
                  </div>

                  {/* Left Column: Image Illustration */}
                  <div className="lg:col-span-5 flex justify-center">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 }}
                      className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-2 shadow-2xl"
                    >
                      <img
                        src={heroData.image || "/src/assets/images/iraqi_family_illustration_1784289318720.jpg"}
                        alt="الرعاية الاجتماعية العراقية"
                        referrerPolicy="no-referrer"
                        className="h-auto max-h-[340px] w-full rounded-xl object-cover"
                      />
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-slate-950/60 to-transparent"></div>
                    </motion.div>
                  </div>
                </div>
              </section>
            );

          case 'about':
            return (
              <section key="about" id="about-authority" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="rounded-3xl border border-slate-100 bg-slate-50/50 p-8 sm:p-12 shadow-xs dark:border-gray-850 dark:bg-gray-900/40">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-7 space-y-5 text-right">
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block">نبذة تعريفية رسمية</span>
                      <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl leading-snug">
                        {aboutData.title || agencySubtitle}
                      </h2>
                      <p className="font-sans text-sm text-gray-600 leading-relaxed dark:text-gray-400">
                        {aboutData.description1}
                      </p>
                      <p className="font-sans text-sm text-gray-600 leading-relaxed dark:text-gray-400">
                        {aboutData.description2}
                      </p>
                    </div>

                    <div className="lg:col-span-5 rounded-2xl border border-gray-100 bg-white p-6 dark:border-gray-850 dark:bg-gray-900 space-y-4 shadow-xs">
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white border-r-3 border-emerald-500 pr-2.5">مرتكزات هيئتنا القانونية</h4>
                      <ul className="space-y-3 font-sans text-xs text-gray-500 dark:text-gray-450">
                        {(aboutData.points || []).map((point, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-2.5">
                            <Icons.CheckCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5 dark:text-emerald-400" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </section>
            );

          case 'services':
            if (servicesData.length === 0) return null;
            return (
              <section key="services" id="what-we-offer" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="text-center space-y-2">
                  <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                    ماذا تقدم المنصة للمواطنين؟
                  </h2>
                  <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                    بوابة رقمية مدمجة تتيح لك إنجاز وتتبع معاملات الحماية الاجتماعية بيسر وسرعة دون تكرار أو تعقيد.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {servicesData.map((srv, idx) => (
                    <div
                      key={srv.id || idx}
                      className="flex flex-col justify-start rounded-2xl border border-gray-100 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900 transition-colors"
                    >
                      <div className="space-y-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-700 dark:bg-slate-950/40 dark:text-gray-300">
                          <DynamicIcon name={srv.icon} className="h-6 w-6" />
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                          {srv.title}
                        </h3>
                        <p className="font-sans text-xs text-gray-500 leading-relaxed dark:text-gray-400">
                          {srv.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );

          case 'beneficiaries':
            if (beneficiariesData.length === 0) return null;
            return (
              <section key="beneficiaries" id="beneficiary-categories" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="text-center space-y-2">
                  <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                    الفئات المشمولة والمستهدفة بالرعاية
                  </h2>
                  <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                    تستهدف برامج الحماية الاجتماعية الفئات والشرائح الاجتماعية الضعيفة بموجب الضوابط والقوانين الرسمية النافذة.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
                  {beneficiariesData.map((ben, idx) => (
                    <motion.div
                      key={ben.id || idx}
                      whileHover={{ y: -3 }}
                      className="rounded-2xl border border-gray-100 bg-white p-5 space-y-3.5 shadow-xs dark:border-gray-850 dark:bg-gray-900 flex flex-col justify-between"
                    >
                      <div className="space-y-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                          <DynamicIcon name={ben.icon} className="h-5.5 w-5.5" />
                        </div>
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {ben.title}
                        </h4>
                        <p className="font-sans text-xs text-gray-400 leading-relaxed dark:text-gray-500">
                          {ben.desc}
                        </p>
                      </div>
                      {ben.badge && (
                        <div className="pt-2 border-t border-gray-50 dark:border-gray-800 text-[10px] font-sans font-bold text-emerald-600 dark:text-emerald-400">
                          {ben.badge}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>

                <p className="text-center font-sans text-xs text-gray-400 dark:text-gray-500 max-w-2xl mx-auto">
                  * تذكير هام: يخضع الشمول النهائي واستلام رواتب الحماية الاجتماعية لضوابط التدقيق ومطابقة البيانات الوزارية، متبوعاً بالزيارة السكنية للباحث الميداني.
                </p>
              </section>
            );

          case 'steps':
            if (stepsData.length === 0) return null;
            return (
              <section key="steps" id="application-steps" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="text-center space-y-2">
                  <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                    آلية وخطوات التقديم الموحدة
                  </h2>
                  <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                    تتم عملية تسجيل الطلب بالكامل إلكترونياً عبر اتباع أربع خطوات بسيطة ومباشرة.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-4 relative">
                  {stepsData.map((st, idx) => (
                    <div 
                      key={st.id || idx}
                      className="relative rounded-2xl border border-gray-100 bg-white p-6 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900 text-right"
                    >
                      <div className="flex items-center justify-between">
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${st.bg || 'bg-slate-55 text-slate-700'}`}>
                          <DynamicIcon name={st.icon} className="h-5.5 w-5.5" />
                        </div>
                        <span className="font-display text-2xl font-black text-gray-200 dark:text-gray-850">
                          {st.number}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="font-display text-sm font-bold text-slate-950 dark:text-white">
                          {st.title}
                        </h4>
                        <p className="font-sans text-xs text-gray-500 leading-relaxed dark:text-gray-400">
                          {st.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );

          case 'features':
            if (featuresData.length === 0) return null;
            return (
              <section key="features" id="why-digital" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="text-center space-y-2">
                  <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                    لماذا نعتمد التقديم الإلكتروني؟
                  </h2>
                  <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                    تهدف المنصة إلى تحسين جودة الخدمات وتبسيط الإجراءات تماشياً مع خطة التحول الرقمي الحكومية بالعراق.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
                  {featuresData.map((feat, idx) => (
                    <div 
                      key={feat.id || idx}
                      className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4 shadow-xs dark:border-gray-850 dark:bg-gray-900"
                    >
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${feat.color || 'bg-slate-50 text-slate-600'}`}>
                        <DynamicIcon name={feat.icon} className="h-5.5 w-5.5" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {feat.title}
                        </h4>
                        <p className="font-sans text-xs text-gray-500 leading-relaxed dark:text-gray-400">
                          {feat.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );

          case 'stats':
            if (statsData.visible === false || statsItems.length === 0) return null;
            return (
              <section key="stats" id="platform-stats" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="text-center space-y-2">
                  <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                    إحصائيات ومؤشرات المنصة الرقمية
                  </h2>
                  <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                    مؤشرات حية تعكس الشفافية وحجم الدعم الحقيقي المقدم للأسر الكريمة في عموم العراق.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  {statsItems.map((stat, idx) => (
                    <motion.div 
                      key={stat.id || idx}
                      whileHover={{ y: -3 }}
                      className="flex items-center gap-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-xs dark:border-gray-850 dark:bg-gray-900 text-right"
                    >
                      <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${stat.color || 'bg-slate-50 text-slate-700'}`}>
                        <DynamicIcon name={stat.icon} className="h-7 w-7" />
                      </div>
                      <div className="space-y-1">
                        <span className="block font-display text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                          {stat.number}
                        </span>
                        <span className="block font-sans text-xs font-semibold text-gray-500 dark:text-gray-400">
                          {stat.title}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            );

          case 'news':
            return (
              <section key="news" id="home-announcements" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="text-center space-y-2">
                  <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                    آخر الأخبار والإعلانات الرسمية
                  </h2>
                  <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                    تابع التوجيهات الرسمية وتاريخ وجبات الشمول والقرارات الوزارية الصادرة عن هيئة الحماية الاجتماعية أولاً بأول.
                  </p>
                </div>

                {newsData.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-gray-800 bg-white dark:bg-gray-900 shadow-3xs max-w-lg mx-auto">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-950 text-gray-400">
                      <Icons.Megaphone className="h-5 w-5" />
                    </div>
                    <p className="font-display text-sm font-bold text-slate-800 dark:text-white">لا توجد أخبار حالياً.</p>
                    <p className="font-sans text-xs text-gray-400 mt-1">يرجى مراجعة الصفحة لاحقاً لمتابعة الإعلانات الرسمية الجديدة.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {newsData.map((ann, idx) => {
                      const imageSource = ann.image || ann.imageSrc;
                      return (
                        <motion.div
                          key={ann.id || idx}
                          whileHover={{ y: -3 }}
                          className="flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs dark:border-gray-800 dark:bg-gray-900"
                        >
                          {imageSource && (
                            <div className="relative aspect-video w-full overflow-hidden border-b border-gray-50 dark:border-gray-850">
                              <img 
                                src={imageSource} 
                                alt={ann.title} 
                                className="h-full w-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          )}
                          <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[9px] font-bold ${ann.badgeColor || 'bg-slate-50 text-slate-700'}`}>
                                  {ann.badge || ann.category || 'إعلان رسمي'}
                                </span>
                                <span className="flex items-center gap-1 text-[10px] text-gray-400 font-sans">
                                  <Icons.Calendar className="h-3.5 w-3.5 shrink-0" />
                                  {ann.date}
                                </span>
                              </div>
                              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                                {ann.title}
                              </h3>
                              <p className="font-sans text-xs text-gray-500 leading-relaxed dark:text-gray-400 line-clamp-3">
                                {ann.summary || ann.description}
                              </p>
                            </div>

                            <div className="mt-6 pt-4 border-t border-gray-50 dark:border-gray-800">
                              <button
                                onClick={() => setSelectedNews(ann)}
                                className="font-sans text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer flex items-center gap-1"
                              >
                                <span>اقرأ تفاصيل الخبر الكاملة</span>
                                <Icons.ChevronLeft className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </section>
            );

          case 'faqs':
            if (faqsData.length === 0) return null;
            return (
              <section key="faqs" id="home-faqs" className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="text-center space-y-2">
                  <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl flex items-center justify-center gap-2">
                    <Icons.HelpCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-500" />
                    الأسئلة الشائعة والاستفسارات العامة
                  </h2>
                  <p className="font-sans text-sm text-gray-500 dark:text-gray-400">
                    أجبنا على معظم الأسئلة التي تشغل بال المواطنين بخصوص آلية التقديم والاستحقاق ودفعة الشمول.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {faqsData.map((faq, index) => {
                    const isOpen = openFaqIndex === index;
                    return (
                      <div 
                        key={faq.id || index}
                        className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xs transition-colors dark:border-gray-850 dark:bg-gray-900"
                      >
                        {/* Accordion Trigger */}
                        <button
                          onClick={() => toggleFaq(index)}
                          className="flex w-full items-center justify-between p-5 text-right font-display text-sm font-bold text-slate-900 dark:text-white hover:bg-slate-50/50 dark:hover:bg-gray-850/50 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="text-emerald-600 dark:text-emerald-400">س.</span>
                            {faq.q}
                          </span>
                          <Icons.ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 text-emerald-600' : ''}`} />
                        </button>

                        {/* Accordion Content */}
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <div className="border-t border-gray-50 p-5 font-sans text-xs text-gray-500 leading-relaxed dark:border-gray-850 dark:text-gray-450 bg-gray-50/20 dark:bg-gray-950/20">
                                {faq.a}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </section>
            );

          default:
            return null;
        }
      })}

      {/* Selected News Detail Modal */}
      <AnimatePresence>
        {selectedNews && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans text-right" dir="rtl">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl rounded-2xl border border-gray-150 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900 overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-gray-800">
                <div className="space-y-1">
                  <span className="inline-flex items-center rounded-full px-2.5 py-1 text-[9px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                    {selectedNews.badge || selectedNews.category || 'إعلان رسمي'}
                  </span>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {selectedNews.title}
                  </h3>
                </div>
                <button 
                  onClick={() => setSelectedNews(null)}
                  className="h-8 w-8 flex items-center justify-center rounded-lg bg-slate-50 hover:bg-slate-100 text-gray-500 hover:text-slate-900 dark:bg-gray-950 dark:hover:bg-gray-850 cursor-pointer transition-colors"
                >
                  <Icons.X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-4">
                {(selectedNews.image || selectedNews.imageSrc) && (
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800">
                    <img 
                      src={selectedNews.image || selectedNews.imageSrc} 
                      alt={selectedNews.title} 
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}

                <div className="flex items-center gap-4 text-[11px] text-gray-400 dark:text-gray-500 border-b pb-2">
                  <span className="flex items-center gap-1">
                    <Icons.Calendar className="h-3.5 w-3.5" />
                    <span>تاريخ النشر: {selectedNews.date}</span>
                  </span>
                  {selectedNews.publisher && (
                    <span className="flex items-center gap-1">
                      <Icons.User className="h-3.5 w-3.5" />
                      <span>الناشر: {selectedNews.publisher}</span>
                    </span>
                  )}
                </div>

                <p className="text-xs font-bold text-slate-800 dark:text-white leading-relaxed">
                  {selectedNews.summary || selectedNews.description}
                </p>

                <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap pt-2 border-t border-gray-50 dark:border-gray-850">
                  {selectedNews.content || selectedNews.fullContent || selectedNews.summary || selectedNews.description}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                <button
                  onClick={() => setSelectedNews(null)}
                  className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-5 py-2 text-xs font-bold cursor-pointer transition-colors dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-white"
                >
                  إغلاق النافذة
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
