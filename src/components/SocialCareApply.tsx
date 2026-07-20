/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { AppPage } from '../types';
import { 
  FileSpreadsheet, 
  User, 
  MapPin, 
  Phone, 
  UploadCloud, 
  Trash2, 
  AlertCircle, 
  CheckCircle,
  RefreshCw,
  ArrowLeft,
  Check,
  Printer,
  Copy,
  Calendar,
  Clock,
  ShieldCheck,
  Award,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { getAccessToken, googleSignIn } from '../lib/googleAuth';
import { 
  readSheet, 
  appendRow, 
  uploadFileToDrive, 
  logAction, 
  initializeDatabase, 
  createApplicationFolder,
  getAppsScriptUrl,
  publicAddApplication,
  publicUploadImage
} from '../lib/googleSheets';

// Iraqi Provinces list
const IRAQI_PROVINCES = [
  'بغداد',
  'نينوى',
  'البصرة',
  'ذي قار',
  'بابل',
  'السليمانية',
  'أربيل',
  'الأنبار',
  'ديالى',
  'كركوك',
  'صلاح الدين',
  'النجف',
  'واسط',
  'كربلاء',
  'القادسية',
  'ميسان',
  'دهوك',
  'المثنى'
];

interface UploadCardProps {
  id: string;
  title: string;
  imageSrc: string | null;
  onImageSelect: (id: string, base64: string | null) => void;
  error?: boolean;
}

function DocumentUploadCard({ id, title, imageSrc, onImageSelect, error }: UploadCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelect(id, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelect(id, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageSelect(id, null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div 
      className={`relative group flex flex-col justify-between rounded-2xl border-2 border-dashed p-4 transition-all duration-200 bg-white dark:bg-gray-900 ${
        imageSrc 
          ? 'border-emerald-500 bg-emerald-50/5 dark:bg-emerald-950/5' 
          : error 
            ? 'border-red-400 bg-red-50/5 dark:bg-red-950/5 animate-pulse' 
            : 'border-gray-200 hover:border-emerald-500/55 dark:border-gray-800 dark:hover:border-emerald-500/40'
      }`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {imageSrc ? (
        <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950 border border-emerald-100 dark:border-emerald-950 flex items-center justify-center">
          <img 
            src={imageSrc} 
            alt={title} 
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-bold text-gray-800 hover:bg-white transition-colors cursor-pointer shadow-sm"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>تغيير</span>
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="flex items-center gap-1.5 rounded-lg bg-red-650 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 transition-colors cursor-pointer shadow-sm"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>حذف</span>
            </button>
          </div>
        </div>
      ) : (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="aspect-video w-full rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-850 flex flex-col items-center justify-center p-4 cursor-pointer hover:bg-slate-100/60 dark:hover:bg-slate-900/60 transition-colors"
        >
          <UploadCloud className={`h-8 w-8 mb-2.5 ${error ? 'text-red-400' : 'text-gray-400 dark:text-gray-500 group-hover:text-emerald-500'}`} />
          <span className="font-sans text-xs font-semibold text-gray-700 dark:text-gray-300 text-center">اسحب الصورة هنا أو اضغط للرفع</span>
          <p className="font-sans text-[10px] text-gray-400 dark:text-gray-500 text-center mt-1">صورة واضحة للمستمسك الرسمي</p>
        </div>
      )}

      <span className="block text-xs font-bold text-slate-800 dark:text-gray-200 mt-3 text-center">{title}</span>
    </div>
  );
}

interface SocialCareApplyProps {
  setCurrentPage?: (page: AppPage) => void;
}

export default function SocialCareApply({ setCurrentPage }: SocialCareApplyProps) {
  // Check if Google Connected (Citizens are auto-bypassed, admin can use token)
  const [isGoogleConnected, setIsGoogleConnected] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // We always bypass for public, but keep track of token if admin wants to submit
    setIsGoogleConnected(true);
  }, []);

  const handleConnectGoogle = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        await initializeDatabase();
        setIsGoogleConnected(true);
      }
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'فشل الاتصال بحساب Google وتجهيز قاعدة البيانات. يرجى إعادة المحاولة.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Form states initialized with localStorage if returning within < 2 hours
  const [formData, setFormData] = useState(() => {
    try {
      const saved = localStorage.getItem('user_session_form_data');
      return saved ? JSON.parse(saved) : {
        husbandName: '',
        wifeName: '',
        province: '',
        address: '',
        phone: '',
        childrenCount: '0'
      };
    } catch {
      return {
        husbandName: '',
        wifeName: '',
        province: '',
        address: '',
        phone: '',
        childrenCount: '0'
      };
    }
  });

  const [images, setImages] = useState<Record<string, string | null>>(() => {
    try {
      const saved = localStorage.getItem('user_session_images_data');
      return saved ? JSON.parse(saved) : {
        husbandPhoto: null,
        wifePhoto: null,
        husbandIdFront: null,
        husbandIdBack: null,
        residenceFront: null,
        residenceBack: null,
        wifeIdFront: null,
        wifeIdBack: null
      };
    } catch {
      return {
        husbandPhoto: null,
        wifePhoto: null,
        husbandIdFront: null,
        husbandIdBack: null,
        residenceFront: null,
        residenceBack: null,
        wifeIdFront: null,
        wifeIdBack: null
      };
    }
  });

  // Persist form state on changes
  useEffect(() => {
    try {
      localStorage.setItem('user_session_form_data', JSON.stringify(formData));
    } catch (e) {
      console.warn('Storage quota exceeded for form data:', e);
    }
  }, [formData]);

  useEffect(() => {
    try {
      localStorage.setItem('user_session_images_data', JSON.stringify(images));
    } catch (e) {
      console.warn('Storage quota exceeded for images data:', e);
    }
  }, [images]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [receipt, setReceipt] = useState<{ id: string; timestamp: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitProgress, setSubmitProgress] = useState<{ text: string; percent: number } | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleImageSelect = (id: string, base64: string | null) => {
    setImages(prev => ({ ...prev, [id]: base64 }));
    if (touched[id]) {
      setErrors(prev => {
        const next = { ...prev };
        if (base64) {
          delete next[id];
        } else {
          next[id] = 'هذا المستند مطلوب للمطابقة الفنية.';
        }
        return next;
      });
    }
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const val = (formData as any)[field];
    validateField(field, val);
  };

  const validateField = (field: string, val: string) => {
    const nextErrors = { ...errors };

    if (field === 'husbandName') {
      if (!val.trim()) {
        nextErrors.husbandName = 'الاسم الرباعي للزوج مطلوب قانوناً.';
      } else if (val.trim().split(/\s+/).length < 4) {
        nextErrors.husbandName = 'يرجى إدخال الاسم رباعياً كاملاً كما في الهوية.';
      } else {
        delete nextErrors.husbandName;
      }
    }

    if (field === 'wifeName') {
      if (!val.trim()) {
        nextErrors.wifeName = 'الاسم الرباعي للزوجة مطلوب قانوناً.';
      } else if (val.trim().split(/\s+/).length < 4) {
        nextErrors.wifeName = 'يرجى إدخال الاسم رباعياً كاملاً كما في الهوية.';
      } else {
        delete nextErrors.wifeName;
      }
    }

    if (field === 'province') {
      if (!val) {
        nextErrors.province = 'يرجى اختيار المحافظة السكنية المسجلة.';
      } else {
        delete nextErrors.province;
      }
    }

    if (field === 'address') {
      if (!val.trim()) {
        nextErrors.address = 'العنوان التفصيلي الدقيق مطلوب لزيارة الباحث الاجتماعي.';
      } else {
        delete nextErrors.address;
      }
    }

    if (field === 'phone') {
      const cleanPhone = val.replace(/\s+/g, '');
      if (!cleanPhone) {
        nextErrors.phone = 'رقم الهاتف مطلوب للتواصل وتحديد موعد الزيارة الميدانية.';
      } else if (!/^07[3-9]\d{8}$/.test(cleanPhone)) {
        nextErrors.phone = 'تنسيق رقم الهاتف غير صالح. يجب أن يتكون من 11 رقماً ويبدأ بـ 07.';
      } else {
        delete nextErrors.phone;
      }
    }

    setErrors(nextErrors);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Trigger touched for all inputs
    const allTouched: Record<string, boolean> = {};
    Object.keys(formData).forEach(k => { allTouched[k] = true; });
    Object.keys(images).forEach(k => { allTouched[k] = true; });
    setTouched(allTouched);

    const newErrors: Record<string, string> = {};

    // Validate forms
    if (!formData.husbandName.trim() || formData.husbandName.trim().split(/\s+/).length < 4) {
      newErrors.husbandName = 'يرجى إدخال الاسم رباعياً كاملاً كما في الهوية للزوج.';
    }
    if (!formData.wifeName.trim() || formData.wifeName.trim().split(/\s+/).length < 4) {
      newErrors.wifeName = 'يرجى إدخال الاسم رباعياً كاملاً كما في الهوية للزوجة.';
    }
    if (!formData.province) {
      newErrors.province = 'يرجى اختيار المحافظة السكنية المسجلة.';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'العنوان التفصيلي الدقيق مطلوب لزيارة الباحث الاجتماعي.';
    }
    const cleanPhone = formData.phone.replace(/\s+/g, '');
    if (!cleanPhone || !/^07[3-9]\d{8}$/.test(cleanPhone)) {
      newErrors.phone = 'يرجى كتابة رقم هاتف عراقي صحيح من 11 رقماً يبدأ بـ 07.';
    }

    // Validate images
    Object.keys(images).forEach((key) => {
      if (!images[key]) {
        newErrors[key] = 'هذا المستند مطلوب للمطابقة الفنية وصحة الصدور.';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to first error
      const firstErrorKey = Object.keys(newErrors)[0];
      const element = document.getElementById(`field-${firstErrorKey}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        window.scrollTo({ top: 120, behavior: 'smooth' });
      }
      return;
    }

    setIsReviewMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Helper helper to convert base64 to Blob safely
  const base64ToBlob = (base64: string, mimeType: string): Blob => {
    const parts = base64.split(',');
    const byteCharacters = atob(parts[1]);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  const handleFinalSubmit = async () => {
    const progressMsg = 'جاري تقديم طلبكم، يرجى الانتظار حتى اكتمال عملية التقديم والتحقق من البيانات.';
    setSubmitProgress({ text: progressMsg, percent: 5 });

    try {
      const now = new Date();
      const formattedDate = now.toLocaleString('ar-IQ');
      const appsScriptUrl = getAppsScriptUrl();

      let appNumber = '';
      let folderLink = '';
      const imageUrls: Record<string, string> = {};

      if (appsScriptUrl) {
        // Use the unauthenticated Apps Script Web App
        let appsCount = 0;
        try {
          const queryUrl = `${appsScriptUrl}?action=getApplications`;
          const response = await fetch(queryUrl);
          const json = await response.json();
          if (json.success && Array.isArray(json.data)) {
            appsCount = json.data.length;
          }
        } catch (e) {
          console.warn('Failed to fetch applications count, generating a random suffix:', e);
          appsCount = Math.floor(Math.random() * 90000) + 10000;
        }

        const appSerial = (appsCount + 1).toString().padStart(6, '0');
        appNumber = `SC-2026-${appSerial}`;

        setSubmitProgress({ text: progressMsg, percent: 15 });

        // Upload images using the updated 'uploadImage' action
        const imgKeys = Object.keys(images);
        for (let i = 0; i < imgKeys.length; i++) {
          const key = imgKeys[i];
          const base64Data = images[key];

          if (base64Data) {
            const stepPercent = 20 + Math.floor((i / imgKeys.length) * 60);
            setSubmitProgress({ text: progressMsg, percent: stepPercent });

            const mimeMatch = base64Data.match(/data:([^;]+);/);
            const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
            const extension = mimeType.split('/')[1] || 'jpg';
            const fileName = `${appNumber}_${key}.${extension}`;

            const uploadRes = await publicUploadImage(base64Data, fileName, mimeType, appNumber);
            imageUrls[key] = uploadRes.directUrl || uploadRes.webViewUrl;
            if (uploadRes.folderLink) {
              folderLink = uploadRes.folderLink;
            }
          } else {
            imageUrls[key] = '';
          }
        }
      } else {
        // Fallback: Direct Google API (Legacy mode / Admin mode)
        const apps = await readSheet('Applications');
        const nextCount = apps.length + 1;
        const paddedCount = nextCount.toString().padStart(6, '0');
        appNumber = `SC-2026-${paddedCount}`;

        setSubmitProgress({ text: progressMsg, percent: 15 });

        const appFolder = await createApplicationFolder(appNumber);
        folderLink = appFolder.webViewLink;

        const imgKeys = Object.keys(images);
        for (let i = 0; i < imgKeys.length; i++) {
          const key = imgKeys[i];
          const base64Data = images[key];

          if (base64Data) {
            const stepPercent = 20 + Math.floor((i / imgKeys.length) * 60);
            setSubmitProgress({ text: progressMsg, percent: stepPercent });

            const mimeMatch = base64Data.match(/data:([^;]+);/);
            const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
            const fileBlob = base64ToBlob(base64Data, mimeType);
            const extension = mimeType.split('/')[1] || 'jpg';
            const fileName = `${appNumber}_${key}.${extension}`;

            const link = await uploadFileToDrive(fileBlob, fileName, appFolder.id);
            imageUrls[key] = link;
          } else {
            imageUrls[key] = '';
          }
        }
      }

      setSubmitProgress({ text: progressMsg, percent: 85 });

      const logs = [
        {
          modifier: 'النظام الإلكتروني الموحد',
          timestamp: formattedDate,
          action: 'تم تقديم الطلب بنجاح عبر البوابة الإلكترونية وبانتظار المراجعة والتدقيق.'
        }
      ];

      const appData = {
        id: appNumber,
        husbandName: formData.husbandName,
        wifeName: formData.wifeName,
        childrenCount: formData.childrenCount,
        province: formData.province,
        date: now.toISOString().split('T')[0],
        status: 'تم استلام الطلب',
        statusKey: 'RECEIVED',
        notes: '',
        attachments: { imageUrls, logs, folderLink }
      };

      if (appsScriptUrl) {
        await publicAddApplication(appData);
      } else {
        const rowValues = [
          appNumber,
          formData.husbandName,
          formData.husbandName,
          formData.wifeName,
          formData.childrenCount,
          formData.province,
          now.toISOString().split('T')[0],
          'تم استلام الطلب',
          'RECEIVED',
          '',
          JSON.stringify({ imageUrls, logs, folderLink })
        ];
        await appendRow('Applications', rowValues);
        try {
          await logAction(`تقديم طلب رعاية اجتماعية جديد برقم: ${appNumber} للاسم: ${formData.husbandName}`, 'مواطن');
        } catch (e) {
          console.warn('Logging skipped:', e);
        }
      }

      // Clear input session cache upon successful submission
      try {
        localStorage.removeItem('user_session_form_data');
        localStorage.removeItem('user_session_images_data');
      } catch (e) {
        console.warn('Failed to clear input cache:', e);
      }

      setReceipt({
        id: appNumber,
        timestamp: formattedDate
      });

      setSubmitProgress({ text: progressMsg, percent: 100 });
      setTimeout(() => {
        setSubmitProgress(null);
        setIsSuccess(true);
        setIsReviewMode(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 500);

    } catch (err: any) {
      console.error(err);
      alert('حدث خطأ أثناء تقديم الطلب أو معالجة البيانات: ' + err.message);
      setSubmitProgress(null);
    }
  };

  const handleCopyId = () => {
    if (receipt) {
      navigator.clipboard.writeText(receipt.id).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleBackToEdit = () => {
    setIsReviewMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHome = () => {
    if (setCurrentPage) {
      setCurrentPage(AppPage.HOME);
    }
  };

  const documentCards = [
    { id: 'husbandPhoto', title: 'صورة شخصية للزوج' },
    { id: 'wifePhoto', title: 'صورة شخصية للزوجة' },
    { id: 'husbandIdFront', title: 'البطاقة الوطنية الموحدة للزوج (الأمام)' },
    { id: 'husbandIdBack', title: 'البطاقة الوطنية الموحدة للزوج (الخلف)' },
    { id: 'residenceFront', title: 'بطاقة السكن (الأمام)' },
    { id: 'residenceBack', title: 'بطاقة السكن (الخلف)' },
    { id: 'wifeIdFront', title: 'البطاقة الوطنية الموحدة للزوجة (الأمام)' },
    { id: 'wifeIdBack', title: 'البطاقة الوطنية الموحدة للزوجة (الخلف)' }
  ];

  return (
    <div dir="rtl">
      
      {/* Dynamic Printing Style overrides */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-receipt-area, #printable-receipt-area * {
            visibility: visible !important;
          }
          #printable-receipt-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            direction: rtl !important;
            background: white !important;
            color: black !important;
          }
          @page {
            size: auto;
            margin: 15mm;
          }
        }
      `}} />

      {/* PRINT-ONLY CONTAINER */}
      {receipt && (
        <div 
          id="printable-receipt-area" 
          className="hidden print:block p-8 bg-white text-black font-sans max-w-4xl mx-auto border-[3px] border-double border-emerald-800 rounded-2xl m-4"
          dir="rtl"
        >
          {/* Official Receipt Header */}
          <div className="flex justify-between items-center pb-6 border-b-2 border-emerald-800">
            <div className="space-y-1 text-right">
              <h2 className="text-lg font-bold text-emerald-900">جمهورية العراق</h2>
              <h3 className="text-sm font-bold text-gray-800">وزارة العمل والشؤون الاجتماعية</h3>
              <h4 className="text-xs text-gray-600">هيئة الحماية الاجتماعية</h4>
            </div>

            <div className="text-center flex flex-col items-center">
              <span className="text-sm font-black text-emerald-950">مـنـصـة مـظـلـتـي</span>
            </div>

            <div className="text-left space-y-1">
              <div className="text-xs text-gray-500">رقم الإيصال الإلكتروني</div>
              <div className="text-sm font-mono font-black text-emerald-800">{receipt.id}</div>
              <div className="text-[10px] text-gray-500">{receipt.timestamp}</div>
            </div>
          </div>

          <div className="text-center my-6">
            <h1 className="text-xl font-bold text-gray-900 bg-emerald-50 py-2.5 px-4 rounded-xl border border-emerald-100 inline-block">
              إشعار استلام طلب التقديم للرعاية الاجتماعية
            </h1>
          </div>

          {/* Receipt Form Details Grid */}
          <div className="grid grid-cols-2 gap-y-4 gap-x-6 border border-gray-200 rounded-xl p-5 bg-slate-50 text-right text-sm">
            <div className="space-y-1">
              <span className="text-xs text-gray-500 block">اسم مقدم الطلب (الزوج):</span>
              <span className="font-bold text-gray-900 text-base">{formData.husbandName}</span>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-gray-500 block">اسم الزوجة الكامل:</span>
              <span className="font-bold text-gray-900 text-base">{formData.wifeName}</span>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-gray-500 block">المحافظة المسجلة:</span>
              <span className="font-bold text-gray-900">{formData.province}</span>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-gray-500 block">رقم الهاتف للاتصال:</span>
              <span className="font-bold text-gray-900 font-mono">{formData.phone}</span>
            </div>
            <div className="col-span-2 space-y-1 border-t border-gray-200 pt-3">
              <span className="text-xs text-gray-500 block">العنوان الدقيق المثبت:</span>
              <span className="font-medium text-gray-800 text-xs">{formData.address}</span>
            </div>
          </div>

          <div className="mt-8 border-t border-dashed border-gray-300 pt-6 space-y-4 text-xs leading-relaxed text-gray-600">
            <h4 className="font-bold text-slate-900">ملاحظات هامة للمواطن المسجل:</h4>
            <ul className="list-decimal list-inside space-y-1">
              <li>يرجى الاحتفاظ بهذا الإيصال ورقم المعاملة (<strong className="font-mono text-emerald-800">{receipt.id}</strong>) لاستخدامه عند مراجعة اللجنة أو الاستعلام عبر الموقع الإلكتروني.</li>
              <li>سيقوم باحث الحماية الاجتماعية بزيارة مسكنك ميدانياً خلال الفترة القادمة للتحقق من واقع المعيشة الفعلي للأسرة.</li>
              <li>تقديم معلومات مضللة أو مستمسكات غير صحيحة يترتب عليه إلغاء الطلب والملاحقة القانونية.</li>
            </ul>
          </div>
        </div>
      )}

      {/* Main UI */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full space-y-10 py-6 px-2 sm:px-4"
      >
        
        {/* Progress overlay */}
        {submitProgress && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[99999] flex flex-col items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center space-y-6">
              <Loader2 className="h-12 w-12 animate-spin text-emerald-600 dark:text-emerald-450 mx-auto" />
              <div className="space-y-2">
                <h4 className="font-display text-sm font-bold text-gray-900 dark:text-white">تقديم الطلب الإلكتروني</h4>
                <p className="font-sans text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{submitProgress.text}</p>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full transition-all duration-300" style={{ width: `${submitProgress.percent}%` }} />
              </div>
              <span className="font-mono text-xs text-emerald-600 font-bold">{submitProgress.percent}%</span>
            </div>
          </div>
        )}

        {/* 1. Header with metadata context */}
        <div className="space-y-2 border-b border-gray-100 pb-6 dark:border-gray-800 text-right">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <FileSpreadsheet className="h-6 w-6" />
            <h2 className="font-display text-2xl font-black text-gray-900 dark:text-white sm:text-3xl">
              استمارة تقديم الرعاية الاجتماعية الموحدة
            </h2>
          </div>
          <p className="font-sans text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            استمارة رسمية مخصصة للأسر المستحقة قانوناً للتسجيل على إعانات هيئة شبكة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية.
          </p>
        </div>

        {/* Not connected to Google Block */}
        {!isGoogleConnected ? (
          <div className="w-full text-center space-y-6">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6 dark:border-amber-900/30 dark:bg-amber-950/20 text-amber-900 dark:text-amber-400 space-y-2">
              <AlertCircle className="h-10 w-10 text-amber-600 dark:text-amber-400 mx-auto" />
              <h3 className="font-display text-base font-bold">يرجى ربط حساب Google لتفعيل الاستمارة</h3>
              <p className="font-sans text-xs leading-relaxed">
                لكي تعمل استمارة التقديم وحفظ البيانات والملفات بشكل حقيقي 100% في Google Sheets و Google Drive، يرجى ربط حساب Google الخاص بك بالمنصة أولاً.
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
              disabled={authLoading}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3.5 font-sans text-sm font-bold shadow-lg shadow-emerald-600/20 cursor-pointer mx-auto"
            >
              {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>ربط التطبيق بحساب Google</span>}
            </button>
          </div>
        ) : isSuccess ? (
          /* SUCCESS SCREEN RECEIPT (Requirement 6) */
          <motion.div 
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full rounded-3xl border border-gray-150 bg-white p-6 sm:p-10 shadow-2xl dark:border-gray-800 dark:bg-gray-900 space-y-8 text-center"
          >
            <div className="space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 shadow-md dark:bg-emerald-950/40 dark:text-emerald-400">
                <CheckCircle className="h-8 w-8" />
              </div>
              <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                تم استلام طلبكم بنجاح
              </h3>
              <p className="font-sans text-sm text-gray-600 dark:text-gray-300 leading-relaxed max-w-md mx-auto whitespace-pre-line font-medium">
                تم تسجيل الطلب وإحالته إلى الجهات المختصة للمراجعة والتدقيق.
                {"\n"}
                يرجى الاحتفاظ برقم الطلب الإلكتروني لاستخدامه في متابعة حالة الطلب لاحقاً.
              </p>
            </div>

            {/* Receipt Box */}
            <div className="rounded-2xl border border-gray-100 bg-slate-50 p-6 dark:border-gray-850 dark:bg-slate-950/40 text-right space-y-4">
              <div className="flex justify-between items-center border-b border-gray-200/55 dark:border-gray-800 pb-3">
                <span className="font-display text-xs font-bold text-gray-500">رقم الإيصال الإلكتروني للمتابعة</span>
                <div className="flex items-center gap-1.5 font-mono font-black text-emerald-700 dark:text-emerald-450">
                  <span>{receipt?.id}</span>
                  <button 
                    onClick={handleCopyId}
                    className="h-7 w-7 flex items-center justify-center rounded bg-white hover:bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-500 cursor-pointer shadow-3xs"
                    title="نسخ رقم الطلب"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                <div>
                  <span className="text-gray-400 block mb-0.5">اسم مقدم الطلب الرباعي:</span>
                  <span className="font-bold text-slate-800 dark:text-gray-200">{formData.husbandName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5">اسم الزوجة الكامل:</span>
                  <span className="font-bold text-slate-800 dark:text-gray-200">{formData.wifeName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5">المحافظة:</span>
                  <span className="font-bold text-slate-800 dark:text-gray-200">{formData.province}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5">تاريخ ووقت التقديم الموثق:</span>
                  <span className="font-bold text-slate-800 dark:text-gray-200 font-mono">{receipt?.timestamp}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions buttons */}
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 px-6 py-3 font-sans text-sm font-bold text-slate-700 transition-colors cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300"
              >
                <Printer className="h-4.5 w-4.5" />
                <span>طباعة إيصال الاستلام</span>
              </button>

              <button
                onClick={handleBackToHome}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-6 py-3 font-sans text-sm font-bold text-white shadow-md cursor-pointer"
              >
                <span>العودة للرئيسية</span>
              </button>
            </div>
          </motion.div>
        ) : isReviewMode ? (
          /* REVIEW MODE PANEL (Requirement 5) */
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="space-y-8"
          >
            {/* Warning banner */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 dark:border-amber-900/30 dark:bg-amber-950/20 text-right">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="font-sans text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                  **مراجعة نهائية للمطابقة قبل الإرسال**: يرجى تدقيق الأسماء الرباعية والمستمسكات المرفوعة بعناية. لا يمكن تعديل الطلب بمجرد الإرسال وتوليد الإيصال السحابي.
                </p>
              </div>
            </div>

            {/* Review Box values */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-md dark:border-gray-850 dark:bg-gray-900 space-y-6 text-right">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-gray-100 dark:border-gray-800">بيانات الاستمارة</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs font-semibold">
                <div className="space-y-1 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/30">
                  <span className="text-gray-400 block mb-0.5">الاسم الرباعي للزوج (مقدم الطلب)</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-gray-200">{formData.husbandName}</span>
                </div>
                <div className="space-y-1 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/30">
                  <span className="text-gray-400 block mb-0.5">الاسم الرباعي للزوجة</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-gray-200">{formData.wifeName}</span>
                </div>
                <div className="space-y-1 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/30">
                  <span className="text-gray-400 block mb-0.5">محافظة السكن الفعلية</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-gray-200">{formData.province}</span>
                </div>
                <div className="space-y-1 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/30">
                  <span className="text-gray-400 block mb-0.5">رقم الهاتف للتواصل</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-gray-200 font-mono">{formData.phone}</span>
                </div>
                <div className="space-y-1 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/30">
                  <span className="text-gray-400 block mb-0.5">عدد الأطفال المعالين</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-gray-200">{formData.childrenCount}</span>
                </div>
                <div className="space-y-1 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/30 sm:col-span-2">
                  <span className="text-gray-400 block mb-0.5">العنوان الكامل للسكن</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-gray-200">{formData.address}</span>
                </div>
              </div>
            </div>

            {/* Review images preview */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-md dark:border-gray-850 dark:bg-gray-900 space-y-6 text-right">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-gray-100 dark:border-gray-800">صور المستمسكات والوثائق الثبوتية</h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {documentCards.map((card) => (
                  <div key={card.id} className="rounded-xl border border-gray-150 p-2 text-center bg-slate-50 dark:border-gray-800 dark:bg-gray-950/30">
                    <img 
                      src={images[card.id] || ''} 
                      alt={card.title} 
                      referrerPolicy="no-referrer"
                      className="aspect-video w-full rounded-lg object-cover border border-gray-200 dark:border-gray-850"
                    />
                    <span className="block text-[10px] font-bold text-slate-700 dark:text-gray-300 mt-2 line-clamp-1">{card.title}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Confirmation actions buttons */}
            <div className="flex justify-center gap-4">
              <button
                type="button"
                onClick={handleBackToEdit}
                className="flex items-center gap-1 rounded-xl border border-gray-250 bg-white hover:bg-slate-50 px-8 py-3.5 text-sm font-bold text-slate-700 transition-colors cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>تعديل البيانات</span>
              </button>

              <button
                type="button"
                onClick={handleFinalSubmit}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-10 py-3.5 text-sm font-bold shadow-lg shadow-emerald-600/35 transition-all cursor-pointer"
              >
                <Check className="h-4.5 w-4.5" />
                <span>إرسال وتوليد الإيصال السحابي</span>
              </button>
            </div>
          </motion.div>
        ) : (
          /* REGULAR FORM INPUT MODE (Requirement 1 & 2 & 4) */
          <form onSubmit={handleReviewSubmit} className="space-y-10">
            
            {/* SECTION 1: Personal details inputs */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-xs dark:border-gray-850 dark:bg-gray-900 space-y-6 text-right">
              <div className="border-r-4 border-emerald-600 pr-3">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  البيانات الشخصية لمقدم الطلب وأسرته
                </h3>
                <p className="font-sans text-xs text-gray-400 dark:text-gray-500 mt-1">
                  تأكد من إدخال البيانات الشخصية مطابقة تماماً للبطاقة الوطنية الموحدة.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Husband Name (Quad) */}
                <div id="field-husbandName" className="space-y-2">
                  <label className="block font-display text-xs font-bold text-gray-700 dark:text-gray-300">
                    الاسم الرباعي الكامل للزوج (مقدم الطلب)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-450">
                      <User className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      name="husbandName"
                      value={formData.husbandName}
                      onChange={handleInputChange}
                      onBlur={() => handleBlur('husbandName')}
                      placeholder="مثال: علي عبدالحسين خلف الحلفي"
                      className={`block w-full rounded-xl border py-3.5 pl-4 pr-10 font-sans text-sm transition-all focus:outline-none focus:ring-1 bg-white dark:bg-gray-900 ${
                        touched.husbandName && errors.husbandName
                          ? 'border-red-400 focus:border-red-400 focus:ring-red-400 bg-red-50/5'
                          : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 dark:border-gray-800'
                      }`}
                    />
                  </div>
                  {touched.husbandName && errors.husbandName && (
                    <p className="font-sans text-xs text-red-500 flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.husbandName}
                    </p>
                  )}
                </div>

                {/* Wife Name (Quad) */}
                <div id="field-wifeName" className="space-y-2">
                  <label className="block font-display text-xs font-bold text-gray-700 dark:text-gray-300">
                    الاسم الرباعي الكامل للزوجة
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-450">
                      <User className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      name="wifeName"
                      value={formData.wifeName}
                      onChange={handleInputChange}
                      onBlur={() => handleBlur('wifeName')}
                      placeholder="مثال: مريم جاسم محمد الساعدي"
                      className={`block w-full rounded-xl border py-3.5 pl-4 pr-10 font-sans text-sm transition-all focus:outline-none focus:ring-1 bg-white dark:bg-gray-900 ${
                        touched.wifeName && errors.wifeName
                          ? 'border-red-400 focus:border-red-400 focus:ring-red-400 bg-red-50/5'
                          : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 dark:border-gray-800'
                      }`}
                    />
                  </div>
                  {touched.wifeName && errors.wifeName && (
                    <p className="font-sans text-xs text-red-500 flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.wifeName}
                    </p>
                  )}
                </div>

                {/* Province */}
                <div id="field-province" className="space-y-2">
                  <label className="block font-display text-xs font-bold text-gray-700 dark:text-gray-300">
                    المحافظة
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-450">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <select
                      name="province"
                      value={formData.province}
                      onChange={handleInputChange}
                      onBlur={() => handleBlur('province')}
                      className={`block w-full rounded-xl border py-3.5 pl-4 pr-10 font-sans text-sm transition-all focus:outline-none focus:ring-1 appearance-none bg-white dark:bg-gray-900 ${
                        touched.province && errors.province
                          ? 'border-red-400 focus:border-red-400 focus:ring-red-400 bg-red-50/5'
                          : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 dark:border-gray-800'
                      }`}
                    >
                      <option value="">-- اختر محافظة السكن الفعلية --</option>
                      {IRAQI_PROVINCES.map((prov, i) => (
                        <option key={i} value={prov}>{prov}</option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 font-sans text-[10px]">
                      ▼
                    </span>
                  </div>
                  {touched.province && errors.province && (
                    <p className="font-sans text-xs text-red-500 flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.province}
                    </p>
                  )}
                </div>

                {/* Full Address */}
                <div id="field-address" className="space-y-2">
                  <label className="block font-display text-xs font-bold text-gray-700 dark:text-gray-300">
                    العنوان الكامل للسكن
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-450">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      onBlur={() => handleBlur('address')}
                      placeholder="القضاء، الناحية، الحي، المحلة، زقاق، دار"
                      className={`block w-full rounded-xl border py-3.5 pl-4 pr-10 font-sans text-sm transition-all focus:outline-none focus:ring-1 bg-white dark:bg-gray-900 ${
                        touched.address && errors.address
                          ? 'border-red-400 focus:border-red-400 focus:ring-red-400 bg-red-50/5'
                          : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 dark:border-gray-800'
                      }`}
                    />
                  </div>
                  {touched.address && errors.address && (
                    <p className="font-sans text-xs text-red-500 flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.address}
                    </p>
                  )}
                </div>

                {/* Phone Number */}
                <div id="field-phone" className="space-y-2">
                  <label className="block font-display text-xs font-bold text-gray-700 dark:text-gray-300">
                    رقم الهاتف (عراقي من 11 رقماً يبدأ بـ 07)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-450">
                      <Phone className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      name="phone"
                      maxLength={11}
                      value={formData.phone}
                      onChange={handleInputChange}
                      onBlur={() => handleBlur('phone')}
                      placeholder="مثال: 07701234567"
                      dir="ltr"
                      className={`block w-full rounded-xl border py-3.5 pl-4 pr-10 font-mono text-sm transition-all focus:outline-none focus:ring-1 text-right bg-white dark:bg-gray-900 ${
                        touched.phone && errors.phone
                          ? 'border-red-400 focus:border-red-400 focus:ring-red-400 bg-red-50/5'
                          : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 dark:border-gray-800'
                      }`}
                    />
                  </div>
                  {touched.phone && errors.phone && (
                    <p className="font-sans text-xs text-red-500 flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.phone}
                    </p>
                  )}
                </div>

                {/* Children Count */}
                <div id="field-childrenCount" className="space-y-2">
                  <label className="block font-display text-xs font-bold text-gray-700 dark:text-gray-300">
                    عدد الأطفال المعالين
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    name="childrenCount"
                    value={formData.childrenCount}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-gray-200 py-3 px-4 font-sans text-sm focus:border-emerald-500 focus:outline-hidden dark:border-gray-800 dark:bg-gray-900 bg-white"
                  />
                </div>

              </div>
            </div>

            {/* SECTION 2: Document Images Upload Cards */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-xs dark:border-gray-850 dark:bg-gray-900 space-y-6 text-right">
              <div className="border-r-4 border-emerald-600 pr-3">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  المستمسكات والوثائق الرسمية المطلوبة
                </h3>
                <p className="font-sans text-xs text-gray-400 dark:text-gray-500 mt-1">
                  يرجى رفع صور ملونة وواضحة جداً للمستمسكات الثمانية الموضحة أدناه لتفادي رفض المعاملة.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {documentCards.map((card) => (
                  <div id={`field-${card.id}`} key={card.id}>
                    <DocumentUploadCard
                      id={card.id}
                      title={card.title}
                      imageSrc={images[card.id]}
                      onImageSelect={handleImageSelect}
                      error={!!errors[card.id]}
                    />
                    {errors[card.id] && (
                      <p className="font-sans text-[10px] text-red-500 mt-1.5 flex items-center gap-1 text-center justify-center">
                        <AlertCircle className="h-3 w-3" />
                        {errors[card.id]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION 3: Submit button */}
            <div className="flex justify-center pt-2">
              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-12 py-4.5 text-base font-bold text-white shadow-xl shadow-emerald-600/30 hover:bg-emerald-700 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer min-w-[200px]"
              >
                <span>متابعة لمراجعة الاستمارة</span>
              </button>
            </div>

          </form>
        )}

      </motion.div>
    </div>
  );
}
