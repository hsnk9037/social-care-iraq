/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { HomepageConfig, DEFAULT_HOMEPAGE_CONFIG } from '../defaultHomeConfig';
import { 
  FileSpreadsheet, 
  Search, 
  CreditCard, 
  ArrowLeft, 
  FileText, 
  CheckCircle, 
  Clock, 
  HelpCircle,
  Building,
  Users,
  ChevronDown,
  ShieldCheck,
  Zap,
  Lock,
  Smartphone,
  Calendar,
  UserCheck,
  ClipboardCheck,
  FileUp,
  Send,
  BellRing,
  Sparkles,
  FileMinus,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  RefreshCcw,
  Save,
  Undo2,
  X,
  Edit2,
  Layout,
  Layers,
  Sliders,
  Megaphone,
  HelpCircle as QuestionIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { saveLocalToSheets } from '../lib/googleSheets';

// Predefined lists for icons and colors
const AVAILABLE_ICONS = [
  { value: 'FileSpreadsheet', label: 'استمارة / تقديم' },
  { value: 'Search', label: 'بحث / استعلام' },
  { value: 'CreditCard', label: 'بطاقة دفع / كي كارد' },
  { value: 'FileText', label: 'ملف / مستند' },
  { value: 'CheckCircle', label: 'علامة صح / موافقة' },
  { value: 'Clock', label: 'وقت / تاريخ' },
  { value: 'HelpCircle', label: 'سؤال / استفسار' },
  { value: 'Building', label: 'وزارة / دائرة حكومية' },
  { value: 'Users', label: 'مستخدمون / عائلية' },
  { value: 'ShieldCheck', label: 'حماية / أمن' },
  { value: 'Zap', label: 'سرعة / طاقة' },
  { value: 'Lock', label: 'قفل / سرية' },
  { value: 'Smartphone', label: 'موبايل / هاتف' },
  { value: 'Calendar', label: 'تقويم / موعد' },
  { value: 'UserCheck', label: 'موافقة مستخدم' },
  { value: 'ClipboardCheck', label: 'تدقيق البيانات' },
  { value: 'FileUp', label: 'تحميل ملف' },
  { value: 'Send', label: 'إرسال / إطلاق' },
  { value: 'BellRing', label: 'تنبيه / إشعار' },
  { value: 'Sparkles', label: 'مميز / أيتام' },
  { value: 'Heart', label: 'رعاية / صحة' },
  { value: 'MapPin', label: 'موقع جغرافي' },
  { value: 'Activity', label: 'نشاط / حركة' },
  { value: 'Award', label: 'جائزة / استحقاق' },
  { value: 'BookOpen', label: 'تعليم / دراسة' }
];

const AVAILABLE_COLORS = [
  { value: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400', label: 'زمردي / أخضر' },
  { value: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30 dark:text-blue-400', label: 'أزرق رئاسي' },
  { value: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400', label: 'ذهبي / برونزي' },
  { value: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 dark:text-indigo-400', label: 'نيلي حديث' },
  { value: 'text-rose-600 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-400', label: 'عنابي / وردي' },
  { value: 'text-purple-600 bg-purple-50 dark:bg-purple-950/30 dark:text-purple-400', label: 'بنفسجي' },
  { value: 'text-slate-600 bg-slate-50 dark:bg-slate-950/30 dark:text-slate-400', label: 'رمادي كلاسيك' }
];

// Helper to render dynamic lucide icons
export function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const IconComp = (Icons as any)[name];
  if (!IconComp) {
    return <HelpCircle className={className} />;
  }
  return <IconComp className={className} />;
}

export default function HomeManagementTab() {
  const [config, setConfig] = useState<HomepageConfig>(() => {
    try {
      const saved = localStorage.getItem('gov_homepage_config');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading homepage config', e);
    }
    return DEFAULT_HOMEPAGE_CONFIG;
  });

  const [draft, setDraft] = useState<HomepageConfig>(() => JSON.parse(JSON.stringify(config)));
  const [activeSubSection, setActiveSubSection] = useState<string>('order');
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Sync draft if global config changes
  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(config)));
  }, [config]);

  // Handle saving to localStorage
  const handleSave = async () => {
    try {
      localStorage.setItem('gov_homepage_config', JSON.stringify(draft));
      // Save permanently to Google Sheets Pages sheet
      await saveLocalToSheets('gov_homepage_config', JSON.stringify(draft));
      
      // Dispatch event so Home.tsx can update in real-time
      window.dispatchEvent(new Event('admin_config_updated'));
      setConfig(JSON.parse(JSON.stringify(draft)));
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 4000);
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 4000);
      alert('فشل في حفظ التغييرات على Google Sheets.');
    }
  };

  // Restore defaults
  const handleRestoreDefaults = () => {
    if (window.confirm('هل أنت متأكد من استعادة كافة بيانات الصفحة الرئيسية وإعداداتها وتنسيقاتها الافتراضية؟')) {
      try {
        localStorage.setItem('gov_homepage_config', JSON.stringify(DEFAULT_HOMEPAGE_CONFIG));
        window.dispatchEvent(new Event('admin_config_updated'));
        setConfig(JSON.parse(JSON.stringify(DEFAULT_HOMEPAGE_CONFIG)));
        setDraft(JSON.parse(JSON.stringify(DEFAULT_HOMEPAGE_CONFIG)));
        setSaveStatus('success');
        setTimeout(() => setSaveStatus('idle'), 4000);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Cancel edit
  const handleCancel = () => {
    setDraft(JSON.parse(JSON.stringify(config)));
    alert('تم إلغاء التغييرات واستعادة النسخة المحفوظة الأخيرة.');
  };

  // Generic list up/down sorting helper
  const moveItemInArray = (arr: any[], index: number, direction: 'up' | 'down') => {
    const newArr = [...arr];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx >= 0 && targetIdx < newArr.length) {
      const temp = newArr[index];
      newArr[index] = newArr[targetIdx];
      newArr[targetIdx] = temp;
    }
    return newArr;
  };

  // Base64 file converter with size limit safeguard (1MB max to be completely safe)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, onComplete: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1.2 * 1024 * 1024) {
        alert('حجم الصورة كبير جداً! يرجى اختيار صورة أقل من 1.2 ميغابايت لتجنب تجاوز سعة التخزين بالمتصفح.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        onComplete(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Section names map for visual reordering
  const SECTION_NAMES: Record<string, string> = {
    hero: 'قسم البطل (الرئيسي)',
    about: 'قسم نبذة عن الهيئة',
    services: 'قسم الخدمات الرئيسية',
    beneficiaries: 'قسم الفئات المستفيدة',
    steps: 'قسم خطوات التقديم',
    features: 'قسم المميزات والتحول الرقمي',
    stats: 'قسم الإحصائيات والأرقام',
    news: 'قسم الأخبار والإعلانات',
    faqs: 'قسم الأسئلة الشائعة'
  };

  return (
    <div className="space-y-6 font-sans text-right" dir="rtl">
      
      {/* 1. Header & Controls */}
      <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          
          <div className="space-y-1 text-right">
            <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400">
              <Layout className="h-6 w-6" />
              <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">إدارة الصفحة الرئيسية</h3>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              تعديل وترتيب وتخصيص محتوى واجهات ومكونات الصفحة الرئيسية بالكامل.
            </p>
          </div>

          {/* Master buttons */}
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {/* Live Preview Toggle */}
            <button
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer border ${
                isPreviewMode 
                  ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600' 
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-gray-200 dark:bg-slate-950 dark:text-gray-300 dark:border-gray-850'
              }`}
            >
              {isPreviewMode ? <Edit2 className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span>{isPreviewMode ? 'العودة لوضع التعديل' : 'معاينة مباشرة'}</span>
            </button>

            <button
              onClick={handleRestoreDefaults}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 hover:border-red-200 bg-white hover:bg-red-50/50 px-3.5 py-2 text-xs font-bold text-gray-600 hover:text-red-600 transition-all cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400"
            >
              <RefreshCcw className="h-4 w-4" />
              <span>استعادة الافتراضي</span>
            </button>

            <button
              onClick={handleCancel}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition-all cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400"
            >
              <Undo2 className="h-4 w-4" />
              <span>إلغاء</span>
            </button>

            <button
              onClick={handleSave}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>حفظ التعديلات</span>
            </button>
          </div>

        </div>

        {saveStatus === 'success' && (
          <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-150 text-xs font-bold dark:bg-emerald-950/20 dark:border-emerald-800 dark:text-emerald-400">
            تم حفظ وتحديث الصفحة الرئيسية بنجاح! ستظهر التعديلات لكافة المستخدمين فوراً.
          </div>
        )}
        {saveStatus === 'error' && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-50 text-red-800 border border-red-150 text-xs font-bold dark:bg-red-950/20 dark:border-red-800 dark:text-red-400">
            عذراً، حدث خطأ أثناء الحفظ. يرجى مراجعة أحجام الصور المرفوعة (يُفضل استخدام صور صغيرة الحجم).
          </div>
        )}
      </div>

      {/* Main Panel Content */}
      <AnimatePresence mode="wait">
        {isPreviewMode ? (
          
          /* LIVE PREVIEW COMPONENT */
          <motion.div
            key="live-preview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-3xl border border-dashed border-amber-300 p-2 sm:p-4 bg-amber-50/20 dark:border-amber-700 space-y-12"
          >
            <div className="flex items-center justify-between border-b border-amber-200 pb-3 text-amber-800 dark:text-amber-400">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                وضع المعاينة الفورية والتحقق (تعديلات غير محفوظة بعد)
              </span>
              <button
                onClick={() => setIsPreviewMode(false)}
                className="text-xs font-bold underline hover:text-amber-600"
              >
                العودة للتعديل
              </button>
            </div>

            {/* RENDER DYNAMIC HOME PAGE MODULES */}
            <div className="space-y-24 py-4" dir="rtl">
              {draft.sectionsOrder.map((sectionId) => {
                const isVisible = draft.sectionsVisibility[sectionId];
                if (!isVisible) return null;

                switch (sectionId) {
                  case 'hero':
                    return (
                      <section key="hero" className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-2xl dark:bg-gray-950 border border-slate-800">
                        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]"></div>
                        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-600/10 blur-3xl"></div>
                        <div className="absolute -left-24 -bottom-24 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl"></div>

                        <div className="relative mx-auto max-w-7xl px-6 py-12 sm:px-12 sm:py-20 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                          <div className="lg:col-span-7 space-y-6 text-right">
                            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4.5 py-1.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20 backdrop-blur-md">
                              <Building className="h-4 w-4 text-emerald-400" />
                              <span>{draft.hero.subtitle || 'جمهورية العراق • وزارة العمل والشؤون الاجتماعية'}</span>
                            </div>
                            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight text-white">
                              {draft.hero.title}
                            </h1>
                            <p className="font-sans text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                              {draft.hero.description}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-start">
                              <button className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-600 px-8 py-4 text-base font-bold text-white shadow-xl shadow-emerald-600/30 hover:bg-emerald-700 w-full sm:w-auto">
                                <FileSpreadsheet className="h-5.5 w-5.5 shrink-0" />
                                <span>التقديم على الرعاية الاجتماعية</span>
                              </button>
                            </div>
                          </div>
                          <div className="lg:col-span-5 flex justify-center">
                            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-2 shadow-2xl">
                              <img
                                src={draft.hero.image || "/src/assets/images/iraqi_family_illustration_1784289318720.jpg"}
                                alt="الرعاية الاجتماعية العراقية"
                                className="h-auto max-h-[340px] w-full rounded-xl object-cover"
                              />
                            </div>
                          </div>
                        </div>
                      </section>
                    );

                  case 'about':
                    return (
                      <section key="about" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="rounded-3xl border border-slate-100 bg-slate-50/50 p-8 sm:p-12 shadow-xs dark:border-gray-850 dark:bg-gray-900/40">
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                            <div className="lg:col-span-7 space-y-5 text-right">
                              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block">نبذة تعريفية رسمية</span>
                              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl leading-snug">
                                {draft.about.title}
                              </h2>
                              <p className="font-sans text-sm text-gray-600 leading-relaxed dark:text-gray-400">
                                {draft.about.description1}
                              </p>
                              {draft.about.description2 && (
                                <p className="font-sans text-sm text-gray-600 leading-relaxed dark:text-gray-400">
                                  {draft.about.description2}
                                </p>
                              )}
                            </div>
                            <div className="lg:col-span-5 rounded-2xl border border-gray-100 bg-white p-6 dark:border-gray-850 dark:bg-gray-900 space-y-4 shadow-xs">
                              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white border-r-3 border-emerald-500 pr-2.5">مرتكزات هيئتنا القانونية</h4>
                              <ul className="space-y-3 font-sans text-xs text-gray-500 dark:text-gray-450">
                                {draft.about.points.map((pt, i) => (
                                  <li key={i} className="flex items-start gap-2.5">
                                    <CheckCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5 dark:text-emerald-400" />
                                    <span>{pt}</span>
                                  </li>
                                ))}
                              </ul>
                              {draft.about.image && (
                                <div className="mt-4 rounded-xl overflow-hidden border border-gray-100">
                                  <img src={draft.about.image} alt="نبذة عن الهيئة" className="w-full h-32 object-cover" />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </section>
                    );

                  case 'services':
                    const visibleServices = draft.services.filter(s => s.visible);
                    if (visibleServices.length === 0) return null;
                    return (
                      <section key="services" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="text-center space-y-2">
                          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                            ماذا تقدم المنصة للمواطنين؟
                          </h2>
                          <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                            بوابة رقمية مدمجة تتيح لك إنجاز وتتبع معاملات الحماية الاجتماعية بيسر وسرعة دون تكرار أو تعقيد.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                          {visibleServices.map((srv, idx) => (
                            <div key={srv.id || idx} className="flex flex-col justify-start rounded-2xl border border-gray-100 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                              <div className="space-y-4">
                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${srv.color || 'bg-slate-50 text-slate-700'}`}>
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
                    const visibleBens = draft.beneficiaries.filter(b => b.visible);
                    if (visibleBens.length === 0) return null;
                    return (
                      <section key="beneficiaries" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="text-center space-y-2">
                          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                            الفئات المشمولة والمستهدفة بالرعاية
                          </h2>
                          <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                            تستهدف برامج الحماية الاجتماعية الفئات والشرائح الاجتماعية الضعيفة بموجب الضوابط والقوانين الرسمية النافذة.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
                          {visibleBens.map((ben, idx) => (
                            <div key={ben.id || idx} className="rounded-2xl border border-gray-100 bg-white p-5 space-y-3.5 shadow-xs dark:border-gray-850 dark:bg-gray-900 flex flex-col justify-between">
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
                              <div className="pt-2 border-t border-gray-50 dark:border-gray-800 text-[10px] font-sans font-bold text-emerald-600 dark:text-emerald-400">
                                {ben.badge}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    );

                  case 'steps':
                    const visibleSteps = draft.steps.filter(s => s.visible);
                    if (visibleSteps.length === 0) return null;
                    return (
                      <section key="steps" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="text-center space-y-2">
                          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                            آلية وخطوات التقديم الموحدة
                          </h2>
                          <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                            تتم عملية تسجيل الطلب بالكامل إلكترونياً عبر اتباع خطوات بسيطة ومباشرة.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-4 relative">
                          {visibleSteps.map((st, idx) => (
                            <div key={st.id || idx} className="relative rounded-2xl border border-gray-100 bg-white p-6 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900 text-right">
                              <div className="flex items-center justify-between">
                                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${st.bg || 'bg-slate-50 text-slate-600'}`}>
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
                    const visibleFeats = draft.features.filter(f => f.visible);
                    if (visibleFeats.length === 0) return null;
                    return (
                      <section key="features" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="text-center space-y-2">
                          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                            لماذا نعتمد التقديم الإلكتروني؟
                          </h2>
                          <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                            تهدف المنصة إلى تحسين جودة الخدمات وتبسيط الإجراءات تماشياً مع خطة التحول الرقمي الحكومية بالعراق.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
                          {visibleFeats.map((feat, idx) => (
                            <div key={feat.id || idx} className="rounded-2xl border border-gray-150 bg-white p-6 space-y-4 shadow-xs dark:border-gray-850 dark:bg-gray-900">
                              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${feat.color || 'bg-slate-50'}`}>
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
                    if (!draft.stats.visible) return null;
                    const visibleStats = draft.stats.items.filter(s => s.visible);
                    if (visibleStats.length === 0) return null;
                    return (
                      <section key="stats" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="text-center space-y-2">
                          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                            إحصائيات الإنجاز والعمل الميداني
                          </h2>
                          <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                            مؤشرات حية وشفافة تعكس حجم الاستيعاب وسرعة معالجة ملفات الأسر العراقية المشمولة بالشبكة.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                          {visibleStats.map((stat, idx) => (
                            <div key={stat.id || idx} className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900 text-right">
                              <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${stat.color || 'bg-emerald-50 text-emerald-600'}`}>
                                <DynamicIcon name={stat.icon} className="h-7 w-7" />
                              </div>
                              <div className="space-y-1">
                                <span className="block font-display text-2xl font-black text-slate-950 dark:text-white" dir="ltr">
                                  {stat.number}
                                </span>
                                <span className="block font-sans text-xs text-gray-500 dark:text-gray-400">
                                  {stat.title}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    );

                  case 'news':
                    const visibleNews = draft.news.filter(n => n.visible);
                    if (visibleNews.length === 0) return null;
                    // Sort featured first
                    const sortedNews = [...visibleNews].sort((a, b) => (a.featured === b.featured ? 0 : a.featured ? -1 : 1));
                    return (
                      <section key="news" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="text-center space-y-2">
                          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                            آخر الأخبار والإعلانات الرسمية
                          </h2>
                          <p className="font-sans text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                            تابع التوجيهات الرسمية وتاريخ وجبات الشمول والقرارات الوزارية الصادرة عن هيئة الحماية الاجتماعية أولاً بأول.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                          {sortedNews.map((ann, idx) => (
                            <div key={ann.id || idx} className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900 relative">
                              {ann.featured && (
                                <span className="absolute top-3 left-3 flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                                </span>
                              )}
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[9px] font-bold ${ann.badgeColor || 'bg-blue-50 text-blue-700'}`}>
                                    {ann.badge} {ann.featured && '(خبر هام)'}
                                  </span>
                                  <span className="flex items-center gap-1 text-[10px] text-gray-400 font-sans">
                                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                                    {ann.date}
                                  </span>
                                </div>
                                {ann.image && (
                                  <div className="rounded-xl overflow-hidden h-36 w-full border border-gray-100 dark:border-gray-850">
                                    <img src={ann.image} alt={ann.title} className="w-full h-full object-cover" />
                                  </div>
                                )}
                                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                                  {ann.title}
                                </h3>
                                <p className="font-sans text-xs text-gray-500 leading-relaxed dark:text-gray-400">
                                  {ann.summary}
                                </p>
                              </div>
                              <div className="mt-6 pt-4 border-t border-gray-50 dark:border-gray-800">
                                <button className="font-sans text-xs font-semibold text-blue-600 dark:text-blue-400 opacity-80" disabled>
                                  تفاصيل الخبر الكاملة (قريباً)
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    );

                  case 'faqs':
                    const visibleFaqs = draft.faqs.filter(f => f.visible);
                    if (visibleFaqs.length === 0) return null;
                    return (
                      <section key="faqs" className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="text-center space-y-2">
                          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl flex items-center justify-center gap-2">
                            <HelpCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-500" />
                            الأسئلة الشائعة والاستفسارات العامة
                          </h2>
                          <p className="font-sans text-sm text-gray-500 dark:text-gray-400 text-center">
                            أجوبة رسمية واضحة على أهم الاستفسارات التي تشغل بال مقدمي الطلبات وعائلات الحماية الاجتماعية.
                          </p>
                        </div>
                        <div className="space-y-3.5">
                          {visibleFaqs.map((faq, index) => (
                            <div key={faq.id || index} className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xs dark:border-gray-850 dark:bg-gray-900">
                              <div className="flex w-full items-center justify-between p-5 text-right font-display text-sm font-bold text-slate-900 dark:text-white hover:bg-slate-50/50">
                                <span className="flex items-center gap-2.5">
                                  <span className="text-emerald-600 dark:text-emerald-400">س.</span>
                                  {faq.q}
                                </span>
                              </div>
                              <div className="border-t border-gray-50 p-5 font-sans text-xs text-gray-500 leading-relaxed dark:border-gray-850 dark:text-gray-450 bg-gray-50/20">
                                {faq.a}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    );

                  default:
                    return null;
                }
              })}
            </div>
          </motion.div>
        ) : (
          
          /* ACTIVE CONFIG EDITOR */
          <motion.div
            key="config-editor"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            
            {/* Sidebar Navigation inside editor (4 cols) */}
            <div className="lg:col-span-3 space-y-2 rounded-2xl border border-gray-150 bg-white p-3 shadow-xs dark:border-gray-800 dark:bg-gray-900">
              <span className="block px-3 py-1.5 font-display text-[10px] font-black text-gray-400 tracking-widest uppercase">أقسام ومكونات الصفحة</span>
              
              <div className="space-y-1">
                {[
                  { id: 'order', label: 'ترتيب وإظهار الأقسام', icon: Layers },
                  { id: 'hero', label: 'قسم البطل (الرئيسي)', icon: Layout },
                  { id: 'about', label: 'قسم نبذة عن الهيئة', icon: Building },
                  { id: 'services', label: 'الخدمات الرئيسية (البطاقات)', icon: Sliders },
                  { id: 'beneficiaries', label: 'الفئات المستفيدة', icon: Users },
                  { id: 'steps', label: 'خطوات التقديم الموحدة', icon: ClipboardCheck },
                  { id: 'features', label: 'مميزات التقديم الإلكتروني', icon: Zap },
                  { id: 'stats', label: 'إحصائيات الإنجاز والأرقام', icon: Clock },
                  { id: 'news', label: 'الأخبار والإعلانات الوزارية', icon: Megaphone },
                  { id: 'faqs', label: 'الأسئلة الشائعة والاستفسارات', icon: QuestionIcon }
                ].map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSubSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => setActiveSubSection(sec.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 font-sans text-xs font-semibold transition-all cursor-pointer ${
                        isActive 
                          ? 'bg-emerald-600 text-white shadow-sm' 
                          : 'text-gray-600 hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-850'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{sec.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editor Workspace Panel (9 cols) */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* SECTION 0: SECTIONS ORDER AND MASTER STATUS */}
              {activeSubSection === 'order' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="border-b border-gray-100 pb-3 text-right">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">ترتيب ومفاتيح تشغيل أقسام الصفحة الرئيسية</h4>
                    <p className="text-xs text-gray-500 mt-1">تحكم في تشغيل وإخفاء الأقسام، وأعد ترتيب ظهورها في الصفحة الرئيسية بالكامل بالسحب والترتيب (باستخدام أزرار الترتيب).</p>
                  </div>

                  <div className="space-y-3">
                    {draft.sectionsOrder.map((sectionId, idx) => {
                      const isVisible = draft.sectionsVisibility[sectionId];
                      return (
                        <div key={sectionId} className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 bg-gray-50/50 dark:border-gray-800 dark:bg-gray-950/20">
                          
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                              <span className="font-mono text-xs font-bold">{idx + 1}</span>
                            </div>
                            <span className="text-xs font-bold text-slate-800 dark:text-gray-200">
                              {SECTION_NAMES[sectionId] || sectionId}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            {/* Reordering Controls */}
                            <div className="flex gap-1.5">
                              <button
                                disabled={idx === 0}
                                onClick={() => {
                                  setDraft(prev => ({
                                    ...prev,
                                    sectionsOrder: moveItemInArray(prev.sectionsOrder, idx, 'up')
                                  }));
                                }}
                                className="p-1.5 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                title="تحريك لأعلى"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                disabled={idx === draft.sectionsOrder.length - 1}
                                onClick={() => {
                                  setDraft(prev => ({
                                    ...prev,
                                    sectionsOrder: moveItemInArray(prev.sectionsOrder, idx, 'down')
                                  }));
                                }}
                                className="p-1.5 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                title="تحريك لأسفل"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            {/* Visibility Switch */}
                            <button
                              onClick={() => {
                                setDraft(prev => ({
                                  ...prev,
                                  sectionsVisibility: {
                                    ...prev.sectionsVisibility,
                                    [sectionId]: !isVisible
                                  }
                                }));
                              }}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                isVisible 
                                  ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' 
                                  : 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                              }`}
                            >
                              {isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                              <span>{isVisible ? 'نشط ومظهر' : 'مخفي حالياً'}</span>
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SECTION 1: HERO SECTION */}
              {activeSubSection === 'hero' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="border-b border-gray-100 pb-3 text-right">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">إعدادات قسم البطل (Hero Section)</h4>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1 text-right">
                      <label className="text-xs font-bold text-gray-500">العنوان الرئيسي للترحيب</label>
                      <input 
                        type="text"
                        value={draft.hero.title}
                        onChange={(e) => setDraft(prev => ({ ...prev, hero: { ...prev.hero, title: e.target.value } }))}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs text-slate-800 dark:border-gray-850 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                        placeholder="العنوان الرئيسي للمنصة..."
                      />
                    </div>

                    <div className="space-y-1 text-right">
                      <label className="text-xs font-bold text-gray-500">العنوان الفرعي للجهة (الحاضنة)</label>
                      <input 
                        type="text"
                        value={draft.hero.subtitle}
                        onChange={(e) => setDraft(prev => ({ ...prev, hero: { ...prev.hero, subtitle: e.target.value } }))}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs text-slate-800 dark:border-gray-850 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                        placeholder="مثال: وزارة العمل والشؤون الاجتماعية..."
                      />
                    </div>

                    <div className="space-y-1 text-right">
                      <label className="text-xs font-bold text-gray-500">النص التعريفي المساعد</label>
                      <textarea 
                        value={draft.hero.description}
                        onChange={(e) => setDraft(prev => ({ ...prev, hero: { ...prev.hero, description: e.target.value } }))}
                        rows={4}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs text-slate-800 dark:border-gray-850 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500 leading-relaxed resize-none"
                        placeholder="نبذة تعريفية سريعة تظهر أسفل العنوان الرئيسي للترحيب..."
                      />
                    </div>

                    {/* Image Upload / Remove */}
                    <div className="space-y-2 text-right">
                      <label className="text-xs font-bold text-gray-500">صورة البطل (Cover Image)</label>
                      
                      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-gray-200 dark:border-gray-850">
                        <div className="h-28 w-44 rounded-xl overflow-hidden bg-slate-100 border border-gray-100 shrink-0 relative flex items-center justify-center">
                          {draft.hero.image ? (
                            <img src={draft.hero.image} alt="البطل" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px] text-gray-400 font-sans">الافتراضية الحالية</span>
                          )}
                        </div>

                        <div className="flex-1 space-y-2 text-right">
                          <span className="block text-[10px] text-gray-400">تحميل ملف صورة جديد (JPG/PNG، الحد الأقصى 1 ميجابايت)</span>
                          
                          <div className="flex gap-2">
                            <label className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition-all cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300">
                              <FileUp className="h-4 w-4 text-emerald-500" />
                              <span>رفع صورة جديدة</span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => handleImageChange(e, (b64) => setDraft(prev => ({ ...prev, hero: { ...prev.hero, image: b64 } })))} 
                              />
                            </label>

                            {draft.hero.image && (
                              <button
                                onClick={() => setDraft(prev => ({ ...prev, hero: { ...prev.hero, image: '' } }))}
                                className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50/50 px-3 py-2 text-xs font-bold cursor-pointer dark:border-red-950/30 dark:bg-gray-950"
                              >
                                <Trash2 className="h-4 w-4" />
                                <span>حذف الصورة</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: ABOUT THE AGENCY */}
              {activeSubSection === 'about' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="border-b border-gray-100 pb-3 text-right">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">إعدادات قسم نبذة عن الهيئة (About Us)</h4>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1 text-right">
                      <label className="text-xs font-bold text-gray-500">عنوان نبذة الهيئة الرئيسي</label>
                      <input 
                        type="text"
                        value={draft.about.title}
                        onChange={(e) => setDraft(prev => ({ ...prev, about: { ...prev.about, title: e.target.value } }))}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs text-slate-800 dark:border-gray-850 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                        placeholder="العنوان المطور..."
                      />
                    </div>

                    <div className="space-y-1 text-right">
                      <label className="text-xs font-bold text-gray-500">الوصف التعريفي الأول (الفقرة الأولى)</label>
                      <textarea 
                        value={draft.about.description1}
                        onChange={(e) => setDraft(prev => ({ ...prev, about: { ...prev.about, description1: e.target.value } }))}
                        rows={3}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs text-slate-800 dark:border-gray-850 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500 leading-relaxed resize-none"
                        placeholder="الفقرة التعريفية الأولى..."
                      />
                    </div>

                    <div className="space-y-1 text-right">
                      <label className="text-xs font-bold text-gray-500">الوصف التعريفي الثاني (الفقرة الثانية - اختياري)</label>
                      <textarea 
                        value={draft.about.description2}
                        onChange={(e) => setDraft(prev => ({ ...prev, about: { ...prev.about, description2: e.target.value } }))}
                        rows={3}
                        className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs text-slate-800 dark:border-gray-850 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500 leading-relaxed resize-none"
                        placeholder="الفقرة التعريفية الثانية لتفاصيل الشمول..."
                      />
                    </div>

                    {/* Points Bullet Management */}
                    <div className="space-y-3 text-right">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-gray-500">النقاط التعريفية والمرتكزات القانونية</label>
                        <button
                          onClick={() => {
                            setDraft(prev => ({
                              ...prev,
                              about: {
                                ...prev.about,
                                points: [...prev.about.points, 'نقطة تعريفية جديدة تمت إضافتها']
                              }
                            }));
                          }}
                          className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 hover:underline"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>إضافة مرتكز جديد</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {draft.about.points.map((pt, index) => (
                          <div key={index} className="flex gap-2 items-center">
                            <input 
                              type="text"
                              value={pt}
                              onChange={(e) => {
                                const nextPoints = [...draft.about.points];
                                nextPoints[index] = e.target.value;
                                setDraft(prev => ({ ...prev, about: { ...prev.about, points: nextPoints } }));
                              }}
                              className="flex-1 rounded-xl border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-850 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                            />
                            <button
                              onClick={() => {
                                setDraft(prev => ({
                                  ...prev,
                                  about: {
                                    ...prev.about,
                                    points: prev.about.points.filter((_, i) => i !== index)
                                  }
                                }));
                              }}
                              className="p-2 rounded-xl text-red-500 hover:bg-red-50 cursor-pointer"
                              title="حذف"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Cover image about */}
                    <div className="space-y-2 text-right">
                      <label className="text-xs font-bold text-gray-500">صورة توضيحية لمرتكزات الهيئة (اختياري)</label>
                      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-gray-200 dark:border-gray-850">
                        {draft.about.image && (
                          <div className="h-20 w-32 rounded-xl overflow-hidden bg-slate-100 border shrink-0">
                            <img src={draft.about.image} alt="نبذة عن الهيئة" className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex-1 text-right space-y-2">
                          <span className="block text-[10px] text-gray-400">تحميل صورة تظهر في العمود الثاني بجانب المرتكزات القانونية</span>
                          <div className="flex gap-2">
                            <label className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300">
                              <FileUp className="h-4 w-4 text-emerald-500" />
                              <span>رفع صورة</span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => handleImageChange(e, (b64) => setDraft(prev => ({ ...prev, about: { ...prev.about, image: b64 } })))} 
                              />
                            </label>
                            {draft.about.image && (
                              <button
                                onClick={() => setDraft(prev => ({ ...prev, about: { ...prev.about, image: '' } }))}
                                className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                              >
                                حذف
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* SECTION 3: SERVICES (الخدمات الرئيسية) */}
              {activeSubSection === 'services' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">إدارة بطاقات الخدمات الرئيسية</h4>
                    <button
                      onClick={() => {
                        const newSrv = {
                          id: `srv-${Date.now()}`,
                          title: 'خدمة حكومية جديدة',
                          desc: 'وصف توضيحي متكامل لتقديم ومميزات وضوابط هذه الخدمة الوطنية للمواطنين المشمولين برعايتنا.',
                          icon: 'FileText',
                          color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400',
                          visible: true
                        };
                        setDraft(prev => ({ ...prev, services: [...prev.services, newSrv] }));
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>إضافة بطاقة خدمة</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.services.map((srv, idx) => (
                      <div key={srv.id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 dark:border-gray-800 dark:bg-gray-950/20 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 dark:border-gray-850 pb-2">
                          <span className="text-xs font-bold text-emerald-600">بطاقة الخدمة #{idx + 1}</span>
                          
                          <div className="flex items-center gap-2">
                            {/* Reordering */}
                            <button
                              disabled={idx === 0}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, services: moveItemInArray(prev.services, idx, 'up') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              disabled={idx === draft.services.length - 1}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, services: moveItemInArray(prev.services, idx, 'down') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>

                            {/* Visibility */}
                            <button
                              onClick={() => {
                                const nextSrv = [...draft.services];
                                nextSrv[idx] = { ...srv, visible: !srv.visible };
                                setDraft(prev => ({ ...prev, services: nextSrv }));
                              }}
                              className={`p-1.5 rounded-lg border ${srv.visible ? 'bg-emerald-50 text-emerald-600 border-emerald-150' : 'bg-rose-50 text-rose-600 border-rose-150'}`}
                            >
                              {srv.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => {
                                if (window.confirm('هل أنت متأكد من رغبتك في حذف بطاقة الخدمة هذه بالكامل؟')) {
                                  setDraft(prev => ({ ...prev, services: prev.services.filter(s => s.id !== srv.id) }));
                                }
                              }}
                              className="p-1.5 rounded-lg border border-red-150 hover:bg-red-50 text-red-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {/* Input details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">اسم الخدمة الرئيسي</label>
                            <input 
                              type="text"
                              value={srv.title}
                              onChange={(e) => {
                                const nextSrv = [...draft.services];
                                nextSrv[idx] = { ...srv, title: e.target.value };
                                setDraft(prev => ({ ...prev, services: nextSrv }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">الرمز / الأيقونة</label>
                            <select
                              value={srv.icon}
                              onChange={(e) => {
                                const nextSrv = [...draft.services];
                                nextSrv[idx] = { ...srv, icon: e.target.value };
                                setDraft(prev => ({ ...prev, services: nextSrv }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                            >
                              {AVAILABLE_ICONS.map(ic => (
                                <option key={ic.value} value={ic.value}>{ic.label}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">لون خلفية ونقش البطاقة</label>
                            <select
                              value={srv.color}
                              onChange={(e) => {
                                const nextSrv = [...draft.services];
                                nextSrv[idx] = { ...srv, color: e.target.value };
                                setDraft(prev => ({ ...prev, services: nextSrv }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                            >
                              {AVAILABLE_COLORS.map(col => (
                                <option key={col.value} value={col.value}>{col.label}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1 text-right sm:col-span-2">
                            <label className="text-[11px] font-bold text-gray-400">الوصف التعريفي للخدمة</label>
                            <textarea 
                              value={srv.desc}
                              onChange={(e) => {
                                const nextSrv = [...draft.services];
                                nextSrv[idx] = { ...srv, desc: e.target.value };
                                setDraft(prev => ({ ...prev, services: nextSrv }));
                              }}
                              rows={2}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500 leading-normal resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 4: BENEFICIARIES (الفئات المستفيدة) */}
              {activeSubSection === 'beneficiaries' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">إدارة فئات المستفيدين بالرعاية</h4>
                    <button
                      onClick={() => {
                        const newBen = {
                          id: `ben-${Date.now()}`,
                          title: 'فئة مستهدفة جديدة',
                          desc: 'وصف قانوني للحد الأدنى للمعيشة والتقارير أو الضوابط اللازمة لقبول هذه الفئة من الأسر العراقية.',
                          icon: 'Users',
                          badge: 'الضابط القانوني',
                          visible: true
                        };
                        setDraft(prev => ({ ...prev, beneficiaries: [...prev.beneficiaries, newBen] }));
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>إضافة فئة</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.beneficiaries.map((ben, idx) => (
                      <div key={ben.id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 dark:border-gray-800 dark:bg-gray-950/20 space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-850 pb-2">
                          <span className="text-xs font-bold text-emerald-600">الفئة المستهدفة #{idx + 1}</span>
                          
                          <div className="flex items-center gap-2">
                            {/* Sorting */}
                            <button
                              disabled={idx === 0}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, beneficiaries: moveItemInArray(prev.beneficiaries, idx, 'up') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              disabled={idx === draft.beneficiaries.length - 1}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, beneficiaries: moveItemInArray(prev.beneficiaries, idx, 'down') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>

                            {/* Visibility */}
                            <button
                              onClick={() => {
                                const nextBens = [...draft.beneficiaries];
                                nextBens[idx] = { ...ben, visible: !ben.visible };
                                setDraft(prev => ({ ...prev, beneficiaries: nextBens }));
                              }}
                              className={`p-1 rounded-lg border ${ben.visible ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}
                            >
                              {ben.visible ? <Eye className="h-4.5 w-4.5" /> : <EyeOff className="h-4.5 w-4.5" />}
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => {
                                if (window.confirm('هل أنت متأكد من رغبتك في حذف هذه الفئة؟')) {
                                  setDraft(prev => ({ ...prev, beneficiaries: prev.beneficiaries.filter(b => b.id !== ben.id) }));
                                }
                              }}
                              className="p-1 rounded-lg border border-red-150 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">اسم الفئة</label>
                            <input 
                              type="text"
                              value={ben.title}
                              onChange={(e) => {
                                const nextBens = [...draft.beneficiaries];
                                nextBens[idx] = { ...ben, title: e.target.value };
                                setDraft(prev => ({ ...prev, beneficiaries: nextBens }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">الأيقونة المعبرة</label>
                            <select
                              value={ben.icon}
                              onChange={(e) => {
                                const nextBens = [...draft.beneficiaries];
                                nextBens[idx] = { ...ben, icon: e.target.value };
                                setDraft(prev => ({ ...prev, beneficiaries: nextBens }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            >
                              {AVAILABLE_ICONS.map(ic => (
                                <option key={ic.value} value={ic.value}>{ic.label}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">وسم المستمسك أو الضابط</label>
                            <input 
                              type="text"
                              value={ben.badge}
                              onChange={(e) => {
                                const nextBens = [...draft.beneficiaries];
                                nextBens[idx] = { ...ben, badge: e.target.value };
                                setDraft(prev => ({ ...prev, beneficiaries: nextBens }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                              placeholder="مثال: الضابط المعيشي"
                            />
                          </div>

                          <div className="space-y-1 text-right sm:col-span-3">
                            <label className="text-[11px] font-bold text-gray-400">الوصف التعريفي للشروط والمستحقات</label>
                            <textarea 
                              value={ben.desc}
                              onChange={(e) => {
                                const nextBens = [...draft.beneficiaries];
                                nextBens[idx] = { ...ben, desc: e.target.value };
                                setDraft(prev => ({ ...prev, beneficiaries: nextBens }));
                              }}
                              rows={2}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 leading-normal resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 5: STEPS SECTION (خطوات التقديم الموحدة) */}
              {activeSubSection === 'steps' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">إدارة آلية وخطوات التقديم الموحدة</h4>
                    <button
                      onClick={() => {
                        const newStep = {
                          id: `step-${Date.now()}`,
                          number: `${draft.steps.length + 1}`,
                          title: 'خطوة تقديمية جديدة',
                          desc: 'وصف مفصل للخطوة وكيفية التعامل مع المنصة في هذا الإجراء.',
                          icon: 'Send',
                          bg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/35 dark:text-emerald-400',
                          visible: true
                        };
                        setDraft(prev => ({ ...prev, steps: [...prev.steps, newStep] }));
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>إضافة خطوة</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.steps.map((st, idx) => (
                      <div key={st.id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 dark:border-gray-800 dark:bg-gray-950/20 space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-850 pb-2">
                          <span className="text-xs font-bold text-emerald-600">الخطوة التقديمية #{idx + 1}</span>
                          
                          <div className="flex items-center gap-2">
                            {/* Reordering */}
                            <button
                              disabled={idx === 0}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, steps: moveItemInArray(prev.steps, idx, 'up') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              disabled={idx === draft.steps.length - 1}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, steps: moveItemInArray(prev.steps, idx, 'down') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>

                            {/* Visibility */}
                            <button
                              onClick={() => {
                                const nextSteps = [...draft.steps];
                                nextSteps[idx] = { ...st, visible: !st.visible };
                                setDraft(prev => ({ ...prev, steps: nextSteps }));
                              }}
                              className={`p-1 rounded-lg border ${st.visible ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}
                            >
                              {st.visible ? <Eye className="h-4.5 w-4.5" /> : <EyeOff className="h-4.5 w-4.5" />}
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => {
                                if (window.confirm('هل أنت متأكد من حذف هذه الخطوة؟')) {
                                  setDraft(prev => ({ ...prev, steps: prev.steps.filter(s => s.id !== st.id) }));
                                }
                              }}
                              className="p-1.5 rounded-lg border border-red-150 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">رقم الترتيب (بالأرقام أو الحروف)</label>
                            <input 
                              type="text"
                              value={st.number}
                              onChange={(e) => {
                                const nextSteps = [...draft.steps];
                                nextSteps[idx] = { ...st, number: e.target.value };
                                setDraft(prev => ({ ...prev, steps: nextSteps }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 text-center"
                              placeholder="مثال: ١"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">اسم الخطوة</label>
                            <input 
                              type="text"
                              value={st.title}
                              onChange={(e) => {
                                const nextSteps = [...draft.steps];
                                nextSteps[idx] = { ...st, title: e.target.value };
                                setDraft(prev => ({ ...prev, steps: nextSteps }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">الأيقونة</label>
                            <select
                              value={st.icon}
                              onChange={(e) => {
                                const nextSteps = [...draft.steps];
                                nextSteps[idx] = { ...st, icon: e.target.value };
                                setDraft(prev => ({ ...prev, steps: nextSteps }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            >
                              {AVAILABLE_ICONS.map(ic => (
                                <option key={ic.value} value={ic.value}>{ic.label}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1 text-right sm:col-span-3">
                            <label className="text-[11px] font-bold text-gray-400">توصيف الإجراء المتبع في هذه الخطوة</label>
                            <textarea 
                              value={st.desc}
                              onChange={(e) => {
                                const nextSteps = [...draft.steps];
                                nextSteps[idx] = { ...st, desc: e.target.value };
                                setDraft(prev => ({ ...prev, steps: nextSteps }));
                              }}
                              rows={2}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 leading-normal resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 6: Why Digital Submission / FEATURES */}
              {activeSubSection === 'features' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">إدارة ميزات وأهداف التحول الرقمي</h4>
                    <button
                      onClick={() => {
                        const newFeat = {
                          id: `feat-${Date.now()}`,
                          title: 'ميزة جديدة',
                          desc: 'وصف موجز للميزة ودورها الفعال في خدمة المواطن وتسهيل البيروقراطية الرقابية.',
                          icon: 'Zap',
                          color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-150/40',
                          visible: true
                        };
                        setDraft(prev => ({ ...prev, features: [...prev.features, newFeat] }));
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>إضافة ميزة</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.features.map((feat, idx) => (
                      <div key={feat.id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 dark:border-gray-800 dark:bg-gray-950/20 space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-850 pb-2">
                          <span className="text-xs font-bold text-emerald-600">الميزة #{idx + 1}</span>
                          
                          <div className="flex items-center gap-2">
                            {/* Sorting */}
                            <button
                              disabled={idx === 0}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, features: moveItemInArray(prev.features, idx, 'up') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              disabled={idx === draft.features.length - 1}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, features: moveItemInArray(prev.features, idx, 'down') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>

                            {/* Visibility */}
                            <button
                              onClick={() => {
                                const nextFeats = [...draft.features];
                                nextFeats[idx] = { ...feat, visible: !feat.visible };
                                setDraft(prev => ({ ...prev, features: nextFeats }));
                              }}
                              className={`p-1 rounded-lg border ${feat.visible ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}
                            >
                              {feat.visible ? <Eye className="h-4.5 w-4.5" /> : <EyeOff className="h-4.5 w-4.5" />}
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => {
                                if (window.confirm('هل تريد حذف هذه الميزة؟')) {
                                  setDraft(prev => ({ ...prev, features: prev.features.filter(f => f.id !== feat.id) }));
                                }
                              }}
                              className="p-1 rounded-lg border border-red-150 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">عنوان الميزة</label>
                            <input 
                              type="text"
                              value={feat.title}
                              onChange={(e) => {
                                const nextFeats = [...draft.features];
                                nextFeats[idx] = { ...feat, title: e.target.value };
                                setDraft(prev => ({ ...prev, features: nextFeats }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">الأيقونة</label>
                            <select
                              value={feat.icon}
                              onChange={(e) => {
                                const nextFeats = [...draft.features];
                                nextFeats[idx] = { ...feat, icon: e.target.value };
                                setDraft(prev => ({ ...prev, features: nextFeats }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            >
                              {AVAILABLE_ICONS.map(ic => (
                                <option key={ic.value} value={ic.value}>{ic.label}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">تنسيق اللون</label>
                            <select
                              value={feat.color}
                              onChange={(e) => {
                                const nextFeats = [...draft.features];
                                nextFeats[idx] = { ...feat, color: e.target.value };
                                setDraft(prev => ({ ...prev, features: nextFeats }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            >
                              {AVAILABLE_COLORS.map(col => (
                                <option key={col.value} value={col.value}>{col.label}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1 text-right sm:col-span-3">
                            <label className="text-[11px] font-bold text-gray-400">الوصف التعريفي التفصيلي للميزة</label>
                            <textarea 
                              value={feat.desc}
                              onChange={(e) => {
                                const nextFeats = [...draft.features];
                                nextFeats[idx] = { ...feat, desc: e.target.value };
                                setDraft(prev => ({ ...prev, features: nextFeats }));
                              }}
                              rows={2}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 leading-normal resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 7: STATISTICS SECTION */}
              {activeSubSection === 'stats' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">إدارة وإعدادات قسم الإحصائيات (الأرقام الحية)</h4>
                    
                    <button
                      onClick={() => {
                        setDraft(prev => ({
                          ...prev,
                          stats: {
                            ...prev.stats,
                            visible: !prev.stats.visible
                          }
                        }));
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        draft.stats.visible 
                          ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' 
                          : 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                      }`}
                    >
                      {draft.stats.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      <span>{draft.stats.visible ? 'القسم مظهر في الواجهة' : 'القسم مخفي من الواجهة'}</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.stats.items.map((stat, idx) => (
                      <div key={stat.id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 dark:border-gray-800 dark:bg-gray-950/20 space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-850 pb-2">
                          <span className="text-xs font-bold text-emerald-600">بطاقة إحصائية #{idx + 1}</span>
                          
                          <button
                            onClick={() => {
                              const nextItems = [...draft.stats.items];
                              nextItems[idx] = { ...stat, visible: !stat.visible };
                              setDraft(prev => ({
                                ...prev,
                                stats: {
                                  ...prev.stats,
                                  items: nextItems
                                }
                              }));
                            }}
                            className={`p-1 rounded-lg border ${stat.visible ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {stat.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">الرقم التوضيحي (النسبة أو الكمية)</label>
                            <input 
                              type="text"
                              value={stat.number}
                              onChange={(e) => {
                                const nextItems = [...draft.stats.items];
                                nextItems[idx] = { ...stat, number: e.target.value };
                                setDraft(prev => ({
                                  ...prev,
                                  stats: {
                                    ...prev.stats,
                                    items: nextItems
                                  }
                                }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 text-center font-mono"
                              placeholder="مثال: +١,٥٠٠,٠٠٠"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">العنوان المعبر للإحصائية</label>
                            <input 
                              type="text"
                              value={stat.title}
                              onChange={(e) => {
                                const nextItems = [...draft.stats.items];
                                nextItems[idx] = { ...stat, title: e.target.value };
                                setDraft(prev => ({
                                  ...prev,
                                  stats: {
                                    ...prev.stats,
                                    items: nextItems
                                  }
                                }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                              placeholder="مثال: مستفيد مسجل بالشبكة"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">الأيقونة</label>
                            <select
                              value={stat.icon}
                              onChange={(e) => {
                                const nextItems = [...draft.stats.items];
                                nextItems[idx] = { ...stat, icon: e.target.value };
                                setDraft(prev => ({
                                  ...prev,
                                  stats: {
                                    ...prev.stats,
                                    items: nextItems
                                  }
                                }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            >
                              {AVAILABLE_ICONS.map(ic => (
                                <option key={ic.value} value={ic.value}>{ic.label}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">تنسيق اللون</label>
                            <select
                              value={stat.color}
                              onChange={(e) => {
                                const nextItems = [...draft.stats.items];
                                nextItems[idx] = { ...stat, color: e.target.value };
                                setDraft(prev => ({
                                  ...prev,
                                  stats: {
                                    ...prev.stats,
                                    items: nextItems
                                  }
                                }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            >
                              {AVAILABLE_COLORS.map(col => (
                                <option key={col.value} value={col.value}>{col.label}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 8: NEWS & ANNOUNCEMENTS (قسم الأخبار) */}
              {activeSubSection === 'news' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">إدارة الأخبار والإعلانات الوزارية</h4>
                    <button
                      onClick={() => {
                        const newNews = {
                          id: `news-${Date.now()}`,
                          title: 'عنوان خبر وزاري رسمي جديد',
                          date: '١٧ تموز ٢٠٢٦',
                          summary: 'تفاصيل الخبر وتوصيات الهيئة المكتوبة بصيغة صحفية متطورة لتنشر لعامة المواطنين مباشرة.',
                          badge: 'أخبار الوزارة',
                          badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
                          image: '',
                          featured: false,
                          visible: true
                        };
                        setDraft(prev => ({ ...prev, news: [...prev.news, newNews] }));
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>إضافة خبر جديد</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.news.map((ann, idx) => (
                      <div key={ann.id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 dark:border-gray-800 dark:bg-gray-950/20 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 dark:border-gray-850 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-emerald-600">الخبر #{idx + 1}</span>
                            {ann.featured && (
                              <span className="rounded bg-rose-50 border border-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">مميّز / يظهر أولاً</span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {/* Toggle featured */}
                            <button
                              onClick={() => {
                                const nextNews = draft.news.map((n, i) => i === idx ? { ...n, featured: !n.featured } : { ...n, featured: false });
                                setDraft(prev => ({ ...prev, news: nextNews }));
                              }}
                              className={`px-2 py-1 rounded-lg border text-[10px] font-bold transition-all cursor-pointer ${ann.featured ? 'bg-rose-50 text-rose-600 border-rose-150' : 'bg-slate-50 text-gray-500 border-gray-200'}`}
                            >
                              تمييز الخبر
                            </button>

                            {/* Visibility */}
                            <button
                              onClick={() => {
                                const nextNews = [...draft.news];
                                nextNews[idx] = { ...ann, visible: !ann.visible };
                                setDraft(prev => ({ ...prev, news: nextNews }));
                              }}
                              className={`p-1 rounded-lg border ${ann.visible ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}
                            >
                              {ann.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => {
                                if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا الخبر؟')) {
                                  setDraft(prev => ({ ...prev, news: prev.news.filter(n => n.id !== ann.id) }));
                                }
                              }}
                              className="p-1 rounded-lg border border-red-150 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1 text-right sm:col-span-2">
                            <label className="text-[11px] font-bold text-gray-400">عنوان الخبر الوزاري</label>
                            <input 
                              type="text"
                              value={ann.title}
                              onChange={(e) => {
                                const nextNews = [...draft.news];
                                nextNews[idx] = { ...ann, title: e.target.value };
                                setDraft(prev => ({ ...prev, news: nextNews }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">تاريخ النشر</label>
                            <input 
                              type="text"
                              value={ann.date}
                              onChange={(e) => {
                                const nextNews = [...draft.news];
                                nextNews[idx] = { ...ann, date: e.target.value };
                                setDraft(prev => ({ ...prev, news: nextNews }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                              placeholder="مثال: ١٧ تموز ٢٠٢٦"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">التصنيف / الوسم</label>
                            <input 
                              type="text"
                              value={ann.badge}
                              onChange={(e) => {
                                const nextNews = [...draft.news];
                                nextNews[idx] = { ...ann, badge: e.target.value };
                                setDraft(prev => ({ ...prev, news: nextNews }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                              placeholder="مثال: تنبيهات هامة"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">لون خلفية الوسم</label>
                            <select
                              value={ann.badgeColor}
                              onChange={(e) => {
                                const nextNews = [...draft.news];
                                nextNews[idx] = { ...ann, badgeColor: e.target.value };
                                setDraft(prev => ({ ...prev, news: nextNews }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            >
                              <option value="bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400">أزرق ناعم</option>
                              <option value="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">أخضر زمردي</option>
                              <option value="bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400">ذهبي / برونزي</option>
                              <option value="bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400">أحمر عنابي</option>
                            </select>
                          </div>

                          {/* Cover photo news */}
                          <div className="space-y-2 text-right">
                            <label className="text-[11px] font-bold text-gray-400">صورة مرفقة للخبر</label>
                            <div className="flex items-center gap-3">
                              {ann.image && (
                                <div className="h-10 w-16 rounded overflow-hidden bg-slate-100 shrink-0">
                                  <img src={ann.image} alt="الخبر" className="w-full h-full object-cover" />
                                </div>
                              )}
                              <label className="flex items-center justify-center gap-1 px-3 py-1.5 rounded border text-[10px] bg-white font-bold text-slate-600 hover:bg-slate-50 cursor-pointer">
                                <span>رفع</span>
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  className="hidden" 
                                  onChange={(e) => handleImageChange(e, (b64) => {
                                    const nextNews = [...draft.news];
                                    nextNews[idx] = { ...ann, image: b64 };
                                    setDraft(prev => ({ ...prev, news: nextNews }));
                                  })} 
                                />
                              </label>
                              {ann.image && (
                                <button
                                  onClick={() => {
                                    const nextNews = [...draft.news];
                                    nextNews[idx] = { ...ann, image: '' };
                                    setDraft(prev => ({ ...prev, news: nextNews }));
                                  }}
                                  className="text-[10px] text-red-500 hover:underline"
                                >
                                  حذف
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-1 text-right sm:col-span-3">
                            <label className="text-[11px] font-bold text-gray-400">نص الخبر وموجز البيان الصحفي</label>
                            <textarea 
                              value={ann.summary}
                              onChange={(e) => {
                                const nextNews = [...draft.news];
                                nextNews[idx] = { ...ann, summary: e.target.value };
                                setDraft(prev => ({ ...prev, news: nextNews }));
                              }}
                              rows={2.5}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 leading-normal resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 9: FAQs SECTION */}
              {activeSubSection === 'faqs' && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">إدارة وتعديل الأسئلة الشائعة</h4>
                    <button
                      onClick={() => {
                        const newFaq = {
                          id: `faq-${Date.now()}`,
                          q: 'أكتب هنا السؤال الشائع المطروح بشكل متكرر؟',
                          a: 'هنا يتم كتابة الإجابة الرسمية والواضحة لخدمة كافة المواطنين بالوزارة.',
                          visible: true
                        };
                        setDraft(prev => ({ ...prev, faqs: [...prev.faqs, newFaq] }));
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>إضافة سؤال وجواب</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.faqs.map((faq, idx) => (
                      <div key={faq.id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 dark:border-gray-800 dark:bg-gray-950/20 space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-850 pb-2">
                          <span className="text-xs font-bold text-emerald-600">السؤال #{idx + 1}</span>
                          
                          <div className="flex items-center gap-2">
                            {/* Sorting */}
                            <button
                              disabled={idx === 0}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, faqs: moveItemInArray(prev.faqs, idx, 'up') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              disabled={idx === draft.faqs.length - 1}
                              onClick={() => {
                                setDraft(prev => ({ ...prev, faqs: moveItemInArray(prev.faqs, idx, 'down') }));
                              }}
                              className="p-1 rounded-lg border border-gray-200 hover:bg-white text-gray-500 disabled:opacity-40"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>

                            {/* Visibility */}
                            <button
                              onClick={() => {
                                const nextFaqs = [...draft.faqs];
                                nextFaqs[idx] = { ...faq, visible: !faq.visible };
                                setDraft(prev => ({ ...prev, faqs: nextFaqs }));
                              }}
                              className={`p-1 rounded-lg border ${faq.visible ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}
                            >
                              {faq.visible ? <Eye className="h-4.5 w-4.5" /> : <EyeOff className="h-4.5 w-4.5" />}
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => {
                                if (window.confirm('هل أنت متأكد من حذف هذا السؤال؟')) {
                                  setDraft(prev => ({ ...prev, faqs: prev.faqs.filter(f => f.id !== faq.id) }));
                                }
                              }}
                              className="p-1 rounded-lg border border-red-150 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">صيغة السؤال</label>
                            <input 
                              type="text"
                              value={faq.q}
                              onChange={(e) => {
                                const nextFaqs = [...draft.faqs];
                                nextFaqs[idx] = { ...faq, q: e.target.value };
                                setDraft(prev => ({ ...prev, faqs: nextFaqs }));
                              }}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100"
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-gray-400">الإجابة التفصيلية الرسمية</label>
                            <textarea 
                              value={faq.a}
                              onChange={(e) => {
                                const nextFaqs = [...draft.faqs];
                                nextFaqs[idx] = { ...faq, a: e.target.value };
                                setDraft(prev => ({ ...prev, faqs: nextFaqs }));
                              }}
                              rows={3}
                              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 leading-normal resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
