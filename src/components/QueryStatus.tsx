/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  FileText,
  MapPin,
  ClipboardList,
  ShieldCheck,
  Award,
  ArrowRight,
  Printer,
  Copy,
  Check,
  User,
  History,
  Info,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { getAccessToken, googleSignIn } from '../lib/googleAuth';
import { readSheet, initializeDatabase, getAppsScriptUrl, publicGetApplication } from '../lib/googleSheets';

// Enum for the 6 requested statuses
enum RequestStatus {
  RECEIVED = 'RECEIVED',
  AUDITING = 'AUDITING',
  FIELD_VISIT = 'FIELD_VISIT',
  COMMITTEE = 'COMMITTEE',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

interface StatusDetails {
  title: string;
  desc: string;
  notes: string;
  colorClass: string;
  icon: React.ComponentType<any>;
  stepIndex: number; // For progress timeline (0 to 4)
}

export default function QueryStatus() {
  const [queryInput, setQueryInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [validatedId, setValidatedId] = useState('');
  const [currentStatus, setCurrentStatus] = useState<RequestStatus>(RequestStatus.RECEIVED);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isGoogleConnected, setIsGoogleConnected] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [foundAppDetails, setFoundAppDetails] = useState({
    name: '',
    province: '',
    submissionDate: '',
    lastUpdate: '',
    notes: '',
    images: {} as Record<string, string>,
    logs: [] as any[]
  });

  useEffect(() => {
    setIsGoogleConnected(true);
  }, []);

  const handleConnectGoogle = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        await initializeDatabase();
        setIsGoogleConnected(true);
      }
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'فشل الاتصال بحساب Google وتجهيز قاعدة البيانات. يرجى المحاولة ثانيةً.');
    } finally {
      setLoading(false);
    }
  };

  const statusConfig: Record<RequestStatus, StatusDetails> = {
    [RequestStatus.RECEIVED]: {
      title: 'تم استلام الطلب',
      desc: 'تم استلام معلومات طلبكم الإلكتروني بنجاح عبر البوابة الإلكترونية الموحدة لهيئة الحماية الاجتماعية، وهو الآن بانتظار البدء في مرحلة التدقيق والمطابقة الوظيفية.',
      notes: 'المعاملة مسجلة ومحفوظة بانتظام في النظام السحابي لشبكة الرعاية. لا توجد ملاحظات تدقيقية حتى الآن.',
      colorClass: 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/20 dark:border-indigo-900 dark:text-indigo-400',
      icon: FileText,
      stepIndex: 0
    },
    [RequestStatus.AUDITING]: {
      title: 'قيد التدقيق والتقاطع',
      desc: 'تخضع بياناتكم حالياً لعملية التقاطع الوظيفي والمطابقة مع قواعد البيانات الوطنية الموحدة لوزارة العمل والهيئات الحكومية الأخرى لضمان استحقاق الأسرة.',
      notes: 'يجري التحقق من خلو السجلات المدنية من أي رواتب أو عقارات تجارية مسجلة تمنع شمول الأسرة قانونياً.',
      colorClass: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900 dark:text-amber-400',
      icon: ShieldCheck,
      stepIndex: 1
    },
    [RequestStatus.FIELD_VISIT]: {
      title: 'بانتظار الزيارة الميدانية',
      desc: 'تم قبول ملفكم في مرحلة التدقيق الأولي بنجاح، وتمت إحالته رسمياً إلى قسم البحث الاجتماعي لجدولة زيارة باحث ميداني إلى محل السكن لتسجيل واقع المعيشة.',
      notes: 'يرجى التأكد من دقة العنوان وتواجد المعيل أو أحد أفراد الأسرة البالغين مع تهيئة المستمسكات الثبوتية الأصلية لتقديمها للباحث عند زيارته.',
      colorClass: 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-950/20 dark:border-purple-900 dark:text-purple-400',
      icon: MapPin,
      stepIndex: 2
    },
    [RequestStatus.COMMITTEE]: {
      title: 'قيد دراسة اللجنة الفرعية',
      desc: 'تم استلام تقرير البحث الاجتماعي الميداني والواقع المعيشي للأسرة بنجاح، ويتم حالياً دراسته وتدقيقه من قبل اللجنة الفرعية المختصة لتقييم الاحتياج ومستوى الفقر.',
      notes: 'التقرير الميداني في طور المراجعة الدقيقة لإعداد القرار النهائي بشأن مدى استحقاق الأسرة لراتب الحماية الاجتماعية.',
      colorClass: 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/20 dark:border-blue-900 dark:text-blue-400',
      icon: ClipboardList,
      stepIndex: 3
    },
    [RequestStatus.APPROVED]: {
      title: 'تمت الموافقة والشمول',
      desc: 'تهانينا الحارة! صدرت الموافقة النهائية للشمول براتب الحماية الاجتماعية وصرف الإعانة المالية لأسرتكم. يجري حالياً جدولتها ضمن الوجبة القادمة وإصدار بطاقة كي كارد.',
      notes: 'يرجى الانتظار لحين استلام رسالة نصية قصيرة (SMS) عبر الهاتف المسجل تتضمن موعد وتفاصيل مراجعة أقرب مركز لإصدار وتسلم بطاقتكم الذكية.',
      colorClass: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-400',
      icon: Award,
      stepIndex: 4
    },
    [RequestStatus.REJECTED]: {
      title: 'تم رفض الطلب',
      desc: 'نعتذر منكم، تم رفض طلب الشمول بالحماية الاجتماعية نظراً لعدم استيفاء الشروط القانونية المعتمدة أو لوجود موانع قانونية للشمول كشفت عنها تقاطعات البيانات.',
      notes: 'سبب الرفض: تبين وجود دخل شهري ثابت أو سجل تجاري نشط باسم رب الأسرة، مما يخرج الحالة عن معايير الاستحقاق لخط الفقر المعتمدة لدى الوزارة.',
      colorClass: 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900 dark:text-rose-400',
      icon: XCircle,
      stepIndex: 4
    }
  };

  const parseNumToEnglish = (str: string) => {
    const arabicRules = [/٠/g, /١/g, /٢/g, /٣/g, /٤/g, /٥/g, /٦/g, /٧/g, /٨/g, /٩/g];
    let converted = str;
    for (let i = 0; i < 10; i++) {
      converted = converted.replace(arabicRules[i], i.toString());
    }
    return converted;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setHasSearched(false);
    
    let cleaned = parseNumToEnglish(queryInput.trim()).toUpperCase();
    const formatRegex = /^SC-2026-\d{6}$/;
    
    if (!formatRegex.test(cleaned)) {
      setErrorMsg('عذراً، تنسيق رقم الطلب غير صحيح. يجب أن يكون بالشكل تماماً: SC-2026-000001');
      return;
    }
    
    setLoading(true);
    try {
      const appsScriptUrl = getAppsScriptUrl();
      let foundApp: any = null;

      if (appsScriptUrl) {
        // Query using public Apps Script Web App unauthenticated
        foundApp = await publicGetApplication(cleaned);
      } else {
        // Fallback: Query direct Sheets (requires admin logged-in token)
        const apps = await readSheet('Applications');
        foundApp = apps.find((a: any) => String(a.ID).toUpperCase() === cleaned);
      }
      
      if (!foundApp) {
        setErrorMsg('عذراً، رقم الطلب المدخل غير مسجل في قاعدة البيانات حالياً. يرجى التأكد من كتابة الرقم بشكل صحيح.');
        return;
      }
      
      const statusKeyMap: Record<string, RequestStatus> = {
        'RECEIVED': RequestStatus.RECEIVED,
        'AUDITING': RequestStatus.AUDITING,
        'FIELD_VISIT': RequestStatus.FIELD_VISIT,
        'COMMITTEE': RequestStatus.COMMITTEE,
        'APPROVED': RequestStatus.APPROVED,
        'REJECTED': RequestStatus.REJECTED,
      };
      
      const appStatusKey = foundApp.StatusKey || 'RECEIVED';
      const mappedStatus = statusKeyMap[appStatusKey] || RequestStatus.RECEIVED;
      
      // Parse attachments if available
      let parsedImages = {};
      let parsedLogs = [] as any[];
      if (foundApp.Attachments) {
        try {
          const parsed = typeof foundApp.Attachments === 'string' 
            ? JSON.parse(foundApp.Attachments) 
            : foundApp.Attachments;
          parsedImages = parsed.imageUrls || {};
          parsedLogs = parsed.logs || [];
        } catch (err) {
          console.warn('Could not parse attachments column JSON', err);
        }
      }

      setCurrentStatus(mappedStatus);
      setFoundAppDetails({
        name: foundApp.HusbandName || foundApp.Name || 'غير متوفر',
        province: foundApp.Province || 'غير متوفر',
        submissionDate: foundApp.Date || 'غير متوفر',
        lastUpdate: foundApp.Date || 'غير متوفر',
        notes: foundApp.Notes || 'لا توجد ملاحظات إدارية مدونة لهذه المعاملة حتى الآن.',
        images: parsedImages,
        logs: parsedLogs
      });
      setValidatedId(cleaned);
      setHasSearched(true);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'حدث خطأ أثناء البحث في قاعدة البيانات. يرجى التأكد من جودة الإنترنت.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(validatedId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const currentDetails = statusConfig[currentStatus];
  const CurrentIcon = currentDetails.icon;

  const timelineSteps = [
    { title: 'استلام الطلب', key: RequestStatus.RECEIVED },
    { title: 'التدقيق والتقاطع', key: RequestStatus.AUDITING },
    { title: 'الزيارة الميدانية', key: RequestStatus.FIELD_VISIT },
    { title: 'دراسة اللجنة', key: RequestStatus.COMMITTEE },
    { title: 'القرار النهائي', key: RequestStatus.APPROVED }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-4xl mx-auto space-y-10 py-8 px-4 sm:px-6 text-right"
      dir="rtl"
    >
      {/* Official Top Title */}
      <div className="space-y-4 border-b border-slate-100 pb-6 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-600 animate-pulse" />
          <span className="text-[11px] font-sans font-extrabold text-emerald-800 dark:text-emerald-450 uppercase tracking-widest">
            جمهورية العراق • وزارة العمل والشؤون الاجتماعية
          </span>
        </div>
        <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
          الاستعلام عن حالة طلب الرعاية الاجتماعية
        </h2>
        <p className="font-sans text-sm text-gray-500 dark:text-gray-400 leading-relaxed max-w-3xl">
          أدخل رقم طلب التقديم الإلكتروني الخاص بك المطبوع على إيصال الاستلام لمتابعة حالة شمول أسرتك بمظلة الحماية الاجتماعية لحظة بلحظة.
        </p>
      </div>

      {!isGoogleConnected ? (
        <div className="max-w-xl mx-auto text-center space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6 dark:border-amber-900/30 dark:bg-amber-950/20 text-amber-900 dark:text-amber-400 space-y-2">
            <AlertCircle className="h-10 w-10 text-amber-600 dark:text-amber-400 mx-auto" />
            <h3 className="font-display text-base font-bold">يرجى ربط حساب Google لبدء البحث</h3>
            <p className="font-sans text-xs leading-relaxed">
              تعتمد هذه الخدمة على البحث الحقيقي والمباشر داخل قاعدة بيانات Google Sheets. يرجى ربط حساب Google الخاص بك بالمنصة أولاً.
            </p>
          </div>

          {authError && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-red-200 bg-red-50/50 p-5 dark:border-red-900/30 dark:bg-red-950/20 text-red-700 dark:text-red-400 font-sans text-xs text-right max-w-xl mx-auto leading-relaxed space-y-1.5"
            >
              <div className="font-bold flex items-center gap-1.5">
                <span>⚠️ خطأ في الاتصال:</span>
              </div>
              <p>{authError}</p>
            </motion.div>
          )}

          <button
            onClick={handleConnectGoogle}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3.5 font-sans text-sm font-bold shadow-lg shadow-emerald-600/20 cursor-pointer mx-auto"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>ربط التطبيق بحساب Google</span>}
          </button>
        </div>
      ) : !hasSearched ? (
        <div className="max-w-xl mx-auto">
          <div className="rounded-3xl border border-gray-150 bg-white p-6 sm:p-8 shadow-xl dark:border-gray-800 dark:bg-gray-900 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="font-display text-base font-bold text-slate-800 dark:text-gray-250">
                بيانات الاستعلام المباشر
              </h3>
              <p className="text-xs font-sans text-gray-400 dark:text-gray-500">
                تأكد من إدخال الرمز مسبوقاً بـ <span className="font-mono">SC-2026-</span>
              </p>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
              <div className="space-y-2">
                <label className="block font-sans text-xs font-bold text-gray-700 dark:text-gray-300">
                  رقم طلب التقديم الإلكتروني الموحد
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    placeholder="مثال: SC-2026-000001"
                    dir="ltr"
                    className="w-full rounded-xl border border-gray-250 bg-white px-4 py-3.5 font-mono text-sm font-bold text-slate-900 outline-none transition-all focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-gray-800 dark:bg-slate-950 dark:text-white placeholder-gray-350 text-center"
                  />
                </div>
                {errorMsg && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-sans font-bold flex items-center gap-2"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 font-sans text-sm font-bold shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : (
                  <>
                    <Search className="h-4 w-4" />
                    <span>بحث واستعلام عن الحالة</span>
                  </>
                )}
              </button>
            </form>

            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 dark:bg-amber-950/10 dark:border-amber-900/30 text-amber-900 dark:text-amber-400 text-xs font-sans leading-relaxed flex gap-3">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <p>
                إذا لم تكن تملك رقم طلب، يرجى مراجعة إيصال التقديم الإلكتروني الخاص بأسرتكم أو تقديم طلب جديد من القائمة الرئيسية.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Results Section */
        <div className="space-y-8">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              onClick={() => {
                setHasSearched(false);
                setQueryInput('');
              }}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-emerald-700 dark:text-gray-300 dark:hover:text-emerald-400 cursor-pointer self-start"
            >
              <ArrowRight className="h-4 w-4" />
              <span>العودة لشاشة الاستعلام والبحث</span>
            </button>

            <div className="text-xs font-sans text-gray-400 dark:text-gray-500">
              مستند معتمد إلكترونياً
            </div>
          </div>

          <div className="rounded-3xl border border-gray-150 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
            
            <div className={`p-6 sm:p-8 border-b transition-colors duration-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 ${currentDetails.colorClass}`}>
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-2xl bg-white/90 dark:bg-slate-900/95 flex items-center justify-center shadow-md shrink-0">
                  <CurrentIcon className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-sans font-black tracking-widest uppercase opacity-75">
                    الحالة الحالية للطلب
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-black">
                    {currentDetails.title}
                  </h3>
                </div>
              </div>

              <div className="flex flex-col items-start sm:items-end gap-1 font-mono text-xs">
                <span className="opacity-70">رقم التتبع للرعاية</span>
                <div className="flex items-center gap-1.5 bg-white/40 dark:bg-slate-900/40 px-3 py-1 rounded-lg border border-white/20 font-bold">
                  <span>{validatedId}</span>
                  <button onClick={handleCopyId} className="hover:text-emerald-900 dark:hover:text-emerald-400 cursor-pointer">
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 bg-slate-50/50 dark:bg-slate-950/20 border-b border-gray-100 dark:border-gray-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-1">
                <span className="block text-[10px] font-sans font-bold text-gray-400 dark:text-gray-500">
                  اسم مقدم الطلب
                </span>
                <span className="block text-sm font-bold text-slate-800 dark:text-gray-200">
                  {foundAppDetails.name}
                </span>
              </div>

              <div className="space-y-1">
                <span className="block text-[10px] font-sans font-bold text-gray-400 dark:text-gray-500">
                  المحافظة المسجلة
                </span>
                <span className="block text-sm font-bold text-slate-800 dark:text-gray-200">
                  {foundAppDetails.province}
                </span>
              </div>

              <div className="space-y-1">
                <span className="block text-[10px] font-sans font-bold text-gray-400 dark:text-gray-500">
                  تاريخ تقديم الطلب
                </span>
                <span className="block text-sm font-bold text-slate-800 dark:text-gray-200 text-right font-mono">
                  {foundAppDetails.submissionDate}
                </span>
              </div>

              <div className="space-y-1">
                <span className="block text-[10px] font-sans font-bold text-gray-400 dark:text-gray-500">
                  آخر تحديث للحالة
                </span>
                <span className="block text-sm font-bold text-emerald-800 dark:text-emerald-450">
                  {foundAppDetails.lastUpdate}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <h4 className="text-xs font-sans font-black text-gray-400 dark:text-gray-500">
                  تفاصيل الموقف الرسمي للمعاملة
                </h4>
                <p className="font-sans text-sm text-slate-700 dark:text-gray-300 leading-relaxed font-medium">
                  {currentDetails.desc}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-gray-200 dark:bg-slate-950 dark:border-gray-800/80 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-gray-200">
                  <ClipboardList className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>ملاحظات لجنة الرعاية الاجتماعية والتدقيق الفني:</span>
                </div>
                <p className="font-sans text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  {foundAppDetails.notes}
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 border-t border-gray-100 dark:border-gray-800 space-y-6">
              <div className="flex items-center gap-2">
                <History className="h-4.5 w-4.5 text-emerald-600" />
                <h4 className="font-display text-sm font-bold text-slate-800 dark:text-gray-200">
                  مراحل ومسار تدقيق المعاملة الإلكترونية
                </h4>
              </div>

              <div className="relative pt-4 pb-8">
                <div className="hidden md:block absolute top-[2.2rem] right-8 left-8 h-1 bg-slate-100 dark:bg-slate-800 -z-0" />
                
                <div 
                  className="hidden md:block absolute top-[2.2rem] right-8 h-1 bg-emerald-600 transition-all duration-500 -z-0" 
                  style={{ 
                    width: `${Math.min(100, (currentDetails.stepIndex / 4) * 100)}%`,
                    left: 'auto',
                    right: '32px'
                  }}
                />

                <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-4 relative z-10">
                  {timelineSteps.map((step, idx) => {
                    const isCompleted = idx < currentDetails.stepIndex;
                    const isCurrent = idx === currentDetails.stepIndex;
                    const isRejectedState = currentStatus === RequestStatus.REJECTED;
                    
                    let stepColorClass = 'border-slate-200 bg-white text-slate-400 dark:border-gray-800 dark:bg-slate-900';
                    if (isCompleted) {
                      stepColorClass = 'border-emerald-600 bg-emerald-600 text-white';
                    } else if (isCurrent) {
                      if (isRejectedState && idx === 4) {
                        stepColorClass = 'border-red-600 bg-red-600 text-white ring-4 ring-red-100 dark:ring-red-950/40';
                      } else {
                        stepColorClass = 'border-emerald-600 bg-white text-emerald-600 dark:bg-slate-900 ring-4 ring-emerald-50 dark:ring-emerald-950/40';
                      }
                    }

                    return (
                      <div key={idx} className="flex md:flex-col items-center gap-4 md:text-center text-right">
                        <div className={`h-10 w-10 rounded-full border-2 flex items-center justify-center font-mono text-sm font-black shrink-0 transition-all duration-300 ${stepColorClass}`}>
                          {isCompleted ? <Check className="h-5 w-5" /> : idx + 1}
                        </div>

                        <div className="space-y-1">
                          <span className={`block font-display text-xs font-bold transition-all duration-300 ${
                            isCurrent 
                              ? isRejectedState && idx === 4 ? 'text-red-600 font-extrabold' : 'text-emerald-600 font-extrabold' 
                              : isCompleted ? 'text-slate-800 dark:text-gray-200' : 'text-slate-400 dark:text-gray-600'
                          }`}>
                            {idx === 4 && isCurrent && isRejectedState ? 'مرفوض' : step.title}
                          </span>
                          <span className="block text-[10px] font-sans text-gray-400 dark:text-gray-500">
                            {idx === 0 && 'اكتمال التقديم'}
                            {idx === 1 && 'تقاطع البيانات'}
                            {idx === 2 && 'التحقق المعيشي'}
                            {idx === 3 && 'المطابقة النهائية'}
                            {idx === 4 && (isRejectedState ? 'تم استبعاد الملف' : isCompleted || isCurrent ? 'شمول الرعاية' : 'بانتظار القرار')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
