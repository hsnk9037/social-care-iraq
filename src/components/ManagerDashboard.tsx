/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppPage, DashboardTab } from '../types';
import { 
  LayoutDashboard, 
  FileText, 
  CreditCard, 
  Layers, 
  Megaphone, 
  Image as ImageIcon, 
  Sliders, 
  Users, 
  Settings, 
  Database, 
  History,
  LogOut,
  ShieldCheck,
  Building,
  Activity,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Server,
  User,
  Calendar,
  AlertCircle,
  X,
  RefreshCw,
  Palette,
  Upload,
  Trash2,
  RefreshCcw,
  Sparkles,
  Home as HomeIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import HomeManagementTab from './HomeManagementTab';
import ApplicationsTab from './ApplicationsTab';
import NewsManagementTab from './NewsManagementTab';
import { saveLocalToSheets, syncSheetsToLocal } from '../lib/googleSheets';

interface ManagerDashboardProps {
  setCurrentPage: (page: AppPage) => void;
}

export default function ManagerDashboard({ setCurrentPage }: ManagerDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>(DashboardTab.INFO);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const [mockApps, setMockApps] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<any | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        await syncSheetsToLocal();
        const stored = localStorage.getItem('social_care_applications');
        const apps = stored ? JSON.parse(stored) : [];
        setMockApps(apps.map((app: any) => ({
          id: app.id,
          name: app.husbandName || app.name || 'غير متوفر',
          province: app.province || 'غير متوفر',
          date: app.date || app.timestamp || 'غير متوفر',
          status: app.status || 'تم استلام الطلب',
          statusKey: app.statusKey || 'RECEIVED',
          notes: app.notes || ''
        })));
      } catch {
        setMockApps([]);
      }
    };
    loadStats();
  }, [activeTab]);

  // Platform Visual Identity State
  const [siteTitle, setSiteTitle] = useState(() => localStorage.getItem('gov_site_title') || 'منصة التقديم الإلكترونية للرعاية الاجتماعية');
  const [agencyName, setAgencyName] = useState(() => localStorage.getItem('gov_agency_name') || 'جمهورية العراق • وزارة العمل والشؤون الاجتماعية');
  const [agencySubtitle, setAgencySubtitle] = useState(() => localStorage.getItem('gov_agency_subtitle') || 'هيئة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية');
  const [siteDescription, setSiteDescription] = useState(() => localStorage.getItem('gov_site_description') || 'بوابتكم الحكومية الموحدة لتقديم طلبات الرعاية الاجتماعية، والاستعلام المباشر والشفاف عن حالة طلباتكم، وحجز مواعيد إصدار بطاقات الدفع الذكي (كي كارد) بكل سهولة وأمان دون وسطاء.');
  const [logoUrl, setLogoUrl] = useState(() => localStorage.getItem('gov_site_logo') || '');
  const [faviconUrl, setFaviconUrl] = useState(() => localStorage.getItem('gov_site_favicon') || '');
  const [heroImageUrl, setHeroImageUrl] = useState(() => localStorage.getItem('gov_hero_image') || '');
  const [primaryColor, setPrimaryColor] = useState(() => localStorage.getItem('gov_primary_color') || '#059669');
  const [secondaryColor, setSecondaryColor] = useState(() => localStorage.getItem('gov_secondary_color') || '#047857');

  const [saveSuccess, setSaveSuccess] = useState(false);

  const totalAppsCount = mockApps.length;
  const auditingAppsCount = mockApps.filter(a => a.statusKey === 'AUDITING' || a.statusKey === 'RECEIVED' || a.statusKey === 'FIELD_VISIT').length;
  const approvedAppsCount = mockApps.filter(a => a.statusKey === 'APPROVED').length;
  const rejectedAppsCount = mockApps.filter(a => a.statusKey === 'REJECTED').length;

  // Handle Image uploads and conversions to Base64
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (under 1.5MB to stay within localStorage constraints)
      if (file.size > 1.5 * 1024 * 1024) {
        alert('حجم الملف كبير جداً! يرجى اختيار صورة بحجم أقل من 1.5 ميغابايت لضمان الحفظ الآمن.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Save changes to localStorage and dispatch update event
  const handleSaveIdentity = async () => {
    try {
      localStorage.setItem('gov_site_title', siteTitle);
      localStorage.setItem('gov_agency_name', agencyName);
      localStorage.setItem('gov_agency_subtitle', agencySubtitle);
      localStorage.setItem('gov_site_description', siteDescription);
      localStorage.setItem('gov_site_logo', logoUrl);
      localStorage.setItem('gov_site_favicon', faviconUrl);
      localStorage.setItem('gov_hero_image', heroImageUrl);
      localStorage.setItem('gov_primary_color', primaryColor);
      localStorage.setItem('gov_secondary_color', secondaryColor);

      // Save permanently to Google Sheets Pages sheet
      await saveLocalToSheets('gov_site_title', siteTitle);
      await saveLocalToSheets('gov_agency_name', agencyName);
      await saveLocalToSheets('gov_agency_subtitle', agencySubtitle);
      await saveLocalToSheets('gov_site_description', siteDescription);
      await saveLocalToSheets('gov_site_logo', logoUrl);
      await saveLocalToSheets('gov_site_favicon', faviconUrl);
      await saveLocalToSheets('gov_hero_image', heroImageUrl);
      await saveLocalToSheets('gov_primary_color', primaryColor);
      await saveLocalToSheets('gov_secondary_color', secondaryColor);

      // Fire global storage update event
      window.dispatchEvent(new Event('admin_config_updated'));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء حفظ التغييرات على Google Sheets.');
    }
  };

  // Cancel changes - restore from current storage
  const handleCancelIdentity = () => {
    setSiteTitle(localStorage.getItem('gov_site_title') || 'منصة التقديم الإلكترونية للرعاية الاجتماعية');
    setAgencyName(localStorage.getItem('gov_agency_name') || 'جمهورية العراق • وزارة العمل والشؤون الاجتماعية');
    setAgencySubtitle(localStorage.getItem('gov_agency_subtitle') || 'هيئة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية');
    setSiteDescription(localStorage.getItem('gov_site_description') || 'بوابتكم الحكومية الموحدة لتقديم طلبات الرعاية الاجتماعية، والاستعلام المباشر والشفاف عن حالة طلباتكم، وحجز مواعيد إصدار بطاقات الدفع الذكي (كي كارد) بكل سهولة وأمان دون وسطاء.');
    setLogoUrl(localStorage.getItem('gov_site_logo') || '');
    setFaviconUrl(localStorage.getItem('gov_site_favicon') || '');
    setHeroImageUrl(localStorage.getItem('gov_hero_image') || '');
    setPrimaryColor(localStorage.getItem('gov_primary_color') || '#059669');
    setSecondaryColor(localStorage.getItem('gov_secondary_color') || '#047857');
  };

  // Restore Default settings completely
  const handleRestoreDefaults = () => {
    if (window.confirm('هل أنت متأكد من رغبتك في استعادة الهوية البصرية الافتراضية للمنصة بالكامل؟')) {
      localStorage.removeItem('gov_site_title');
      localStorage.removeItem('gov_agency_name');
      localStorage.removeItem('gov_agency_subtitle');
      localStorage.removeItem('gov_site_description');
      localStorage.removeItem('gov_site_logo');
      localStorage.removeItem('gov_site_favicon');
      localStorage.removeItem('gov_hero_image');
      localStorage.removeItem('gov_primary_color');
      localStorage.removeItem('gov_secondary_color');

      setSiteTitle('منصة التقديم الإلكترونية للرعاية الاجتماعية');
      setAgencyName('جمهورية العراق • وزارة العمل والشؤون الاجتماعية');
      setAgencySubtitle('هيئة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية');
      setSiteDescription('بوابتكم الحكومية الموحدة لتقديم طلبات الرعاية الاجتماعية، والاستعلام المباشر والشفاف عن حالة طلباتكم، وحجز مواعيد إصدار بطاقات الدفع الذكي (كي كارد) بكل سهولة وأمان دون وسطاء.');
      setLogoUrl('');
      setFaviconUrl('');
      setHeroImageUrl('');
      setPrimaryColor('#059669');
      setSecondaryColor('#047857');

      window.dispatchEvent(new Event('admin_config_updated'));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    }
  };

  // Live timer tick
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    setCurrentPage(AppPage.HOME);
  };

  const sidebarItems = [
    { id: DashboardTab.INFO, label: 'لوحة المعلومات', icon: LayoutDashboard },
    { id: DashboardTab.APPLICATIONS, label: 'إدارة الطلبات', icon: FileText },
    { id: DashboardTab.QI_CARD_REQS, label: 'إدارة طلبات بطاقة كي كارد', icon: CreditCard },
    { id: DashboardTab.PAGES, label: 'إدارة الصفحات', icon: Layers },
    { id: DashboardTab.HOME_MANAGEMENT, label: 'إدارة الصفحة الرئيسية', icon: HomeIcon },
    { id: DashboardTab.VISUAL_IDENTITY, label: 'إدارة الهوية البصرية', icon: Palette },
    { id: DashboardTab.NEWS, label: 'إدارة الأخبار والإعلانات', icon: Megaphone },
    { id: DashboardTab.IMAGES, label: 'إدارة الصور', icon: ImageIcon },
    { id: DashboardTab.FIELDS, label: 'إدارة الحقول', icon: Sliders },
    { id: DashboardTab.USERS, label: 'إدارة المستخدمين', icon: Users },
    { id: DashboardTab.SETTINGS, label: 'الإعدادات العامة', icon: Settings },
    { id: DashboardTab.BACKUP, label: 'النسخ الاحتياطي', icon: Database },
    { id: DashboardTab.ACTIVITY_LOG, label: 'سجل النشاط', icon: History },
  ];

  const activeItem = sidebarItems.find(item => item.id === activeTab);

  // Time Formatter
  const formattedDate = currentTime.toLocaleDateString('ar-IQ', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const formattedTime = currentTime.toLocaleTimeString('ar-IQ', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  // Get status style helper
  const getStatusBadge = (statusKey: string, statusText: string) => {
    switch (statusKey) {
      case 'RECEIVED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400">تم استلام الطلب</span>;
      case 'AUDITING':
        return <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">قيد التدقيق</span>;
      case 'FIELD_VISIT':
        return <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700 dark:bg-purple-950/40 dark:text-purple-400">بانتظار الزيارة</span>;
      case 'APPROVED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">تمت الموافقة</span>;
      case 'REJECTED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">تم الرفض</span>;
      default:
        return <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-2.5 py-1 text-xs font-bold text-gray-700 dark:bg-gray-800 dark:text-gray-300">{statusText}</span>;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-[85vh] py-6 space-y-6"
      dir="rtl"
    >
      
      {/* 6. TOP BAR: Manager Info, Avatar, Date, Live Clock (Updates every second) */}
      <div className="flex flex-col gap-4 rounded-3xl border border-gray-150 bg-white p-4.5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-gray-800 dark:bg-gray-900">
        
        {/* Manager Avatar and Details */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 font-display text-base font-black text-white shadow-md shadow-emerald-600/20">
              ع ح
            </div>
            {/* Online pulsating dot */}
            <span className="absolute -bottom-1 -left-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white dark:bg-gray-900">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </span>
          </div>

          <div className="text-right">
            <div className="flex items-center gap-1.5">
              <h4 className="font-display text-sm font-black text-slate-900 dark:text-white">أ. علي عبد الحسين الحلفي</h4>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">مدير النظام</span>
            </div>
            <p className="font-sans text-[10px] text-gray-400 dark:text-gray-500">قسم تدقيق الحماية الاجتماعية • وزارة العمل</p>
          </div>
        </div>

        {/* Live Clock & Calendar */}
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 rounded-2xl border border-gray-100 dark:border-gray-850">
          <Calendar className="h-4 w-4 text-emerald-600 shrink-0" />
          <div className="text-right font-sans">
            <span className="block text-[10px] text-gray-400 leading-none">اليوم والوقت الموثق</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs font-bold text-slate-800 dark:text-gray-200">{formattedDate}</span>
              <span className="h-3 w-px bg-gray-200 dark:bg-gray-800" />
              <span className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-400" dir="ltr">{formattedTime}</span>
            </div>
          </div>
        </div>

        {/* Logout Action */}
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-1.5 rounded-2xl border border-rose-100 bg-rose-50/20 px-4 py-2.5 font-sans text-xs font-bold text-rose-600 hover:bg-rose-600 hover:text-white transition-all cursor-pointer dark:border-rose-950/30"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>تسجيل خروج من الإدارة</span>
        </button>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        
        {/* Right Sidebar Navigation Menu */}
        <div className="lg:col-span-1">
          <div className="rounded-3xl border border-gray-150 bg-white p-3 space-y-2 shadow-sm dark:border-gray-800 dark:bg-gray-900 sticky top-6">
            <div className="flex items-center gap-2 px-3 py-1.5 border-b border-gray-100 dark:border-gray-850">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span className="font-display text-[10px] font-black tracking-wider text-gray-400 uppercase">
                لوحة التحكم الفرعية
              </span>
            </div>

            <div className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-sans text-xs font-semibold transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/15 dark:bg-emerald-500' 
                        : 'text-gray-600 hover:bg-slate-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-850 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Left Content Window (Sub-Grid Layouts) */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {activeTab === DashboardTab.INFO ? (
              
              /* 1. DEVELOPED MAIN DASHBOARD TAB (INFO) */
              <motion.div
                key="info"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                
                {/* 1. Header & Page Title */}
                <div className="space-y-1.5 text-right">
                  <h2 className="font-display text-xl font-black text-slate-900 dark:text-white sm:text-2xl">
                    لوحة التحكم الرئيسية
                  </h2>
                  <p className="font-sans text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    إدارة منصة التقديم الإلكتروني للرعاية الاجتماعية.
                  </p>
                </div>

                {/* 2. Four Statistical Cards Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  
                  {/* Card 1: Total Applications */}
                  <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:scale-[1.01] dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between group">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                        <FileText className="h-5.5 w-5.5" />
                      </div>
                    </div>
                    <div className="mt-4 space-y-1">
                      <span className="block text-[10px] font-sans font-bold text-gray-400 dark:text-gray-500">إجمالي طلبات المواطنين</span>
                      <span className="block font-mono text-2xl font-black text-slate-900 dark:text-white">{totalAppsCount.toLocaleString('ar-IQ')}</span>
                    </div>
                  </div>

                  {/* Card 2: Under Audit */}
                  <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:scale-[1.01] dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between group">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 transition-colors group-hover:bg-amber-500 group-hover:text-white">
                        <Clock className="h-5.5 w-5.5" />
                      </div>
                    </div>
                    <div className="mt-4 space-y-1">
                      <span className="block text-[10px] font-sans font-bold text-gray-400 dark:text-gray-500">الطلبات قيد التدقيق حالياً</span>
                      <span className="block font-mono text-2xl font-black text-slate-900 dark:text-white">{auditingAppsCount.toLocaleString('ar-IQ')}</span>
                    </div>
                  </div>

                  {/* Card 3: Approved */}
                  <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:scale-[1.01] dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between group">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                        <CheckCircle className="h-5.5 w-5.5" />
                      </div>
                    </div>
                    <div className="mt-4 space-y-1">
                      <span className="block text-[10px] font-sans font-bold text-gray-400 dark:text-gray-500">الطلبات المقبولة والشمول</span>
                      <span className="block font-mono text-2xl font-black text-slate-900 dark:text-white">{approvedAppsCount.toLocaleString('ar-IQ')}</span>
                    </div>
                  </div>

                  {/* Card 4: Rejected */}
                  <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:scale-[1.01] dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between group">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 transition-colors group-hover:bg-rose-600 group-hover:text-white">
                        <XCircle className="h-5.5 w-5.5" />
                      </div>
                    </div>
                    <div className="mt-4 space-y-1">
                      <span className="block text-[10px] font-sans font-bold text-gray-400 dark:text-gray-500">الطلبات المرفوضة والمستبعدة</span>
                      <span className="block font-mono text-2xl font-black text-slate-900 dark:text-white">{rejectedAppsCount.toLocaleString('ar-IQ')}</span>
                    </div>
                  </div>

                </div>

                {/* Bottom Core Dashboard split layout */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  
                  {/* Right side: Tables & Timelines (Requirement 3 & 4) */}
                  <div className="lg:col-span-2 space-y-6">
                    
                    {/* 3. "آخر الطلبات" (Latest Requests Table) */}
                    <div className="rounded-3xl border border-gray-150 bg-white shadow-sm overflow-hidden dark:border-gray-800 dark:bg-gray-900">
                      
                      <div className="border-b border-gray-100 p-5 dark:border-gray-850 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileText className="h-5 w-5 text-emerald-600" />
                          <h3 className="font-display text-sm font-bold text-slate-800 dark:text-gray-200">
                            آخر طلبات التقديم الواردة للنظام
                          </h3>
                        </div>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                          محدث لحظياً
                        </span>
                      </div>

                      {/* Responsive Table Wrapper */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                          <thead className="bg-slate-50 font-display text-[10px] font-black text-gray-400 uppercase tracking-wider border-b border-gray-100 dark:bg-slate-950/40 dark:border-gray-850">
                            <tr>
                              <th className="px-5 py-3">رقم الطلب</th>
                              <th className="px-5 py-3">اسم مقدم الطلب</th>
                              <th className="px-5 py-3">المحافظة</th>
                              <th className="px-5 py-3">تاريخ التقديم</th>
                              <th className="px-5 py-3">الحالة</th>
                              <th className="px-5 py-3 text-center">الإجراء</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-gray-850 font-sans">
                            {mockApps.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="px-5 py-8 text-center text-gray-400 font-sans">
                                  لا توجد بيانات حالياً
                                </td>
                              </tr>
                            ) : (
                              mockApps.slice(0, 5).map((app) => (
                                <tr key={app.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-all">
                                  <td className="px-5 py-3.5 font-mono font-bold text-slate-900 dark:text-white">{app.id}</td>
                                  <td className="px-5 py-3.5 font-bold text-slate-700 dark:text-gray-300">{app.name}</td>
                                  <td className="px-5 py-3.5 text-gray-500 dark:text-gray-450">{app.province}</td>
                                  <td className="px-5 py-3.5 text-gray-500 dark:text-gray-450">{app.date}</td>
                                  <td className="px-5 py-3.5">{getStatusBadge(app.statusKey, app.status)}</td>
                                  <td className="px-5 py-3.5 text-center">
                                    <button
                                      onClick={() => setSelectedApp(app)}
                                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 hover:border-emerald-500 hover:text-emerald-600 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 transition-all cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                      <span>عرض</span>
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                    </div>

                    {/* 4. "آخر نشاطات الإدارة" (Recent Activities) */}
                    <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 space-y-4">
                      
                      <div className="flex items-center gap-2 border-b border-gray-50 pb-3 dark:border-gray-850">
                        <Activity className="h-5 w-5 text-emerald-600" />
                        <h3 className="font-display text-sm font-bold text-slate-800 dark:text-gray-200">
                          آخر نشاطات الإدارة والعمليات الوزارية
                        </h3>
                      </div>

                      {/* Timeline list of activities */}
                      <div className="space-y-4 relative pr-4 border-r-2 border-slate-100 dark:border-gray-800">
                        
                        {/* Bullet 1 */}
                        <div className="relative space-y-1">
                          {/* Dot */}
                          <span className="absolute -right-[21px] top-1 flex h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-950" />
                          <div className="flex justify-between items-center gap-4 text-xs">
                            <span className="font-bold text-slate-800 dark:text-gray-250">تم قبول طلب الشمول برقم SC-2026-000409</span>
                            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 px-2 py-0.5 rounded">اليوم، ١١:٢٤ ص</span>
                          </div>
                          <p className="text-[11px] text-gray-400 dark:text-gray-500">بواسطة الموظف المسؤول (المهندس علي الحلفي) بعد تطابق التقاطع الوظيفي.</p>
                        </div>

                        {/* Bullet 2 */}
                        <div className="relative space-y-1">
                          {/* Dot */}
                          <span className="absolute -right-[21px] top-1 flex h-2 w-2 rounded-full bg-amber-500 ring-4 ring-amber-100 dark:ring-amber-950" />
                          <div className="flex justify-between items-center gap-4 text-xs">
                            <span className="font-bold text-slate-800 dark:text-gray-250">تم تعديل خبر: تمديد فترة التقديم على الرعاية الاجتماعية</span>
                            <span className="text-[10px] font-mono text-gray-450">أمس، ٠٤:١٥ م</span>
                          </div>
                          <p className="text-[11px] text-gray-400 dark:text-gray-500">تم نشره على واجهة البوابة العامة لإتاحة فرصة إضافية للأسر المتعففة.</p>
                        </div>

                        {/* Bullet 3 */}
                        <div className="relative space-y-1">
                          {/* Dot */}
                          <span className="absolute -right-[21px] top-1 flex h-2 w-2 rounded-full bg-blue-500 ring-4 ring-blue-100 dark:ring-blue-950" />
                          <div className="flex justify-between items-center gap-4 text-xs">
                            <span className="font-bold text-slate-800 dark:text-gray-250">تم تسجيل دخول المدير العام المفوّض</span>
                            <span className="text-[10px] font-mono text-gray-450">اليوم، ٠٨:٣٠ ص</span>
                          </div>
                          <p className="text-[11px] text-gray-400 dark:text-gray-500">تم التحقق الآمن الثنائي IP: 192.168.1.100 للجلسة الحالية.</p>
                        </div>

                        {/* Bullet 4 */}
                        <div className="relative space-y-1">
                          {/* Dot */}
                          <span className="absolute -right-[21px] top-1 flex h-2 w-2 rounded-full bg-purple-500 ring-4 ring-purple-100 dark:ring-purple-950" />
                          <div className="flex justify-between items-center gap-4 text-xs">
                            <span className="font-bold text-slate-800 dark:text-gray-250">تم تحديث واجهة البوابة العامة وقواعد السيرفر</span>
                            <span className="text-[10px] font-mono text-gray-450">قبل يومين، ١٠:٠٠ ص</span>
                          </div>
                          <p className="text-[11px] text-gray-400 dark:text-gray-500">تحديث إرشادات المواطن والتعليمات الرسمية الصادرة من الهيئة العليا.</p>
                        </div>

                      </div>

                    </div>

                  </div>

                  {/* Left side: System Info Panel (Requirement 5) */}
                  <div className="lg:col-span-1 space-y-6">
                    
                    {/* System Information Card */}
                    <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 space-y-4">
                      
                      <div className="flex items-center gap-2 border-b border-gray-50 pb-3 dark:border-gray-850">
                        <Server className="h-5 w-5 text-emerald-600" />
                        <h3 className="font-display text-sm font-bold text-slate-800 dark:text-gray-200">
                          معلومات النظام والخادم
                        </h3>
                      </div>

                      {/* Parameters list */}
                      <div className="space-y-3.5 text-xs font-sans">
                        
                        <div className="flex items-center justify-between py-1 border-b border-gray-50 dark:border-gray-850">
                          <span className="text-gray-400 dark:text-gray-500 font-bold">إصدار النظام الحالي</span>
                          <span className="font-mono font-black text-slate-800 dark:text-white">v4.3.0-stable</span>
                        </div>

                        <div className="flex items-center justify-between py-1 border-b border-gray-50 dark:border-gray-850">
                          <span className="text-gray-400 dark:text-gray-500 font-bold">حالة اتصال الخادم</span>
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>متصل ومستقر (Online)</span>
                          </span>
                        </div>

                        <div className="flex items-center justify-between py-1 border-b border-gray-50 dark:border-gray-850">
                          <span className="text-gray-400 dark:text-gray-500 font-bold">آخر نسخة احتياطية</span>
                          <span className="font-bold text-slate-700 dark:text-gray-300">منذ ٣ ساعات تلقائياً</span>
                        </div>

                        <div className="flex items-center justify-between py-1 border-b border-gray-50 dark:border-gray-850">
                          <span className="text-gray-400 dark:text-gray-500 font-bold">عدد المستخدمين النشطين</span>
                          <span className="font-mono font-bold text-slate-800 dark:text-white">١٢,٤٥٠ مستخدم</span>
                        </div>

                        <div className="flex items-center justify-between py-1 border-b border-gray-50 dark:border-gray-850">
                          <span className="text-gray-400 dark:text-gray-500 font-bold">عدد الموظفين والباحثين</span>
                          <span className="font-mono font-bold text-slate-800 dark:text-white">٨٦ موظفاً</span>
                        </div>

                        <div className="flex items-center justify-between py-1 border-b border-gray-50 dark:border-gray-850">
                          <span className="text-gray-400 dark:text-gray-500 font-bold">مستودع قواعد البيانات</span>
                          <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 text-[10px]">Cloud Spanner</span>
                        </div>

                        <div className="flex items-center justify-between py-1">
                          <span className="text-gray-400 dark:text-gray-500 font-bold">أمان النظام</span>
                          <span className="font-bold text-emerald-600">نشط (SSL Mapped)</span>
                        </div>

                      </div>

                      {/* Decorative Quick Server Load indicator */}
                      <div className="pt-2">
                        <span className="block text-[10px] text-gray-400 mb-1.5 font-bold">معدل استهلاك طاقة المعالجة (CPU)</span>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full w-[24%] bg-emerald-500 rounded-full" />
                        </div>
                      </div>

                    </div>

                  </div>

                </div>

              </motion.div>
            ) : activeTab === DashboardTab.VISUAL_IDENTITY ? (
              
              /* VISUAL IDENTITY MANAGEMENT PANEL */
              <motion.div
                key="visual-identity"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 font-sans text-right"
                dir="rtl"
              >
                {/* Success Banner */}
                {saveSuccess && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-800 dark:text-emerald-400"
                  >
                    <CheckCircle className="h-5.5 w-5.5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold block text-sm">تم حفظ وتطبيق الهوية البصرية الجديدة للمنصة بنجاح!</span>
                      <p className="text-xs text-emerald-600/80 mt-0.5">تنعكس هذه التغييرات فورياً على الصفحة الرئيسية، القائمة الجانبية، الرأس، والتذييل لكافة المواطنين.</p>
                    </div>
                  </motion.div>
                )}

                {/* Section header */}
                <div className="rounded-2xl border border-gray-150 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400">
                        <Palette className="h-6 w-6" />
                        <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">إدارة الهوية البصرية للمنصة</h3>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        تعديل وضبط الشعار، الأيقونة، العناوين، الألوان الرسمية، وصورة الغلاف في البوابة العامة مباشرة.
                      </p>
                    </div>
                    
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={handleRestoreDefaults}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 hover:border-red-200 bg-white hover:bg-red-50/50 px-3 py-2 text-xs font-bold text-gray-600 hover:text-red-600 transition-all cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400"
                      >
                        <RefreshCcw className="h-4 w-4" />
                        <span>استعادة الافتراضي</span>
                      </button>
                      <button
                        onClick={handleCancelIdentity}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition-all cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400"
                      >
                        <span>إلغاء التغييرات</span>
                      </button>
                      <button
                        onClick={handleSaveIdentity}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>حفظ الهوية الجديدة</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column: Form Settings (8 cols) */}
                  <div className="lg:col-span-8 space-y-6">
                    
                    {/* 1. Mاسم المنصة والجهة */}
                    <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white border-r-3 border-emerald-500 pr-2">المسميات والوصف التعريفي</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5 text-right">
                          <label className="text-xs font-bold text-gray-650 dark:text-gray-400">اسم المنصة الموحد</label>
                          <input 
                            type="text"
                            value={siteTitle}
                            onChange={(e) => setSiteTitle(e.target.value)}
                            placeholder="مثال: منصة التقديم الإلكترونية للرعاية الاجتماعية"
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                          />
                        </div>

                        <div className="space-y-1.5 text-right">
                          <label className="text-xs font-bold text-gray-650 dark:text-gray-400">اسم الجهة أو الوزارة الحاضنة</label>
                          <input 
                            type="text"
                            value={agencyName}
                            onChange={(e) => setAgencyName(e.target.value)}
                            placeholder="مثال: وزارة العمل والشؤون الاجتماعية"
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                          />
                        </div>

                        <div className="space-y-1.5 text-right sm:col-span-2">
                          <label className="text-xs font-bold text-gray-650 dark:text-gray-400">اسم وتوصيف الهيئة التابعة للجهة</label>
                          <input 
                            type="text"
                            value={agencySubtitle}
                            onChange={(e) => setAgencySubtitle(e.target.value)}
                            placeholder="مثال: هيئة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية"
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500"
                          />
                        </div>

                        <div className="space-y-1.5 text-right sm:col-span-2">
                          <label className="text-xs font-bold text-gray-650 dark:text-gray-400">الوصف الترحيبي المختصر (عن المنصة)</label>
                          <textarea 
                            value={siteDescription}
                            onChange={(e) => setSiteDescription(e.target.value)}
                            rows={3}
                            placeholder="يرجى كتابة وصف تعريفي واضح ودقيق للمواطنين ليظهر أسفل العنوان الرئيسي للموقع..."
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs text-slate-800 dark:border-gray-800 dark:bg-slate-950 dark:text-gray-100 focus:outline-emerald-500 leading-relaxed resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 2. الألوان الرسمية للمنصة */}
                    <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white border-r-3 border-emerald-500 pr-2">تخصيص ألوان الهوية البصرية</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Primary Color */}
                        <div className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50/50 dark:border-gray-800 dark:bg-gray-950/20">
                          <div className="relative h-12 w-12 shrink-0 rounded-lg overflow-hidden border border-gray-200 shadow-xs">
                            <input 
                              type="color"
                              value={primaryColor}
                              onChange={(e) => setPrimaryColor(e.target.value)}
                              className="absolute inset-0 h-full w-full scale-150 cursor-pointer border-0 p-0"
                            />
                          </div>
                          <div className="space-y-1 text-right flex-1">
                            <span className="block text-xs font-bold text-gray-600 dark:text-gray-400 font-display">اللون الأساسي (Primary Color)</span>
                            <span className="block text-xs font-mono font-bold text-gray-400">{primaryColor}</span>
                          </div>
                        </div>

                        {/* Secondary Color */}
                        <div className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50/50 dark:border-gray-800 dark:bg-gray-950/20">
                          <div className="relative h-12 w-12 shrink-0 rounded-lg overflow-hidden border border-gray-200 shadow-xs">
                            <input 
                              type="color"
                              value={secondaryColor}
                              onChange={(e) => setSecondaryColor(e.target.value)}
                              className="absolute inset-0 h-full w-full scale-150 cursor-pointer border-0 p-0"
                            />
                          </div>
                          <div className="space-y-1 text-right flex-1">
                            <span className="block text-xs font-bold text-gray-600 dark:text-gray-400 font-display">اللون الثانوي والتحويم (Secondary/Hover)</span>
                            <span className="block text-xs font-mono font-bold text-gray-400">{secondaryColor}</span>
                          </div>
                        </div>
                      </div>

                      {/* Dynamic Theme Color Presets */}
                      <div className="space-y-1.5 pt-2">
                        <span className="text-xs font-bold text-gray-400">قوالب ألوان جاهزة (توصية الهوية الرسمية):</span>
                        <div className="flex flex-wrap gap-2.5 pt-1 justify-start">
                          {[
                            { name: 'الزمردي الكلاسيكي (العراق)', prim: '#059669', sec: '#047857' },
                            { name: 'الأزرق الرئاسي الرسمي', prim: '#1e3a8a', sec: '#1d4ed8' },
                            { name: 'النيلي السيادي الحديث', prim: '#0f766e', sec: '#0d9488' },
                            { name: 'العنابي البابلي الدافئ', prim: '#991b1b', sec: '#7f1d1d' },
                            { name: 'الذهبي البرونزي العراقي', prim: '#b45309', sec: '#92400e' }
                          ].map((preset, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                setPrimaryColor(preset.prim);
                                setSecondaryColor(preset.sec);
                              }}
                              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-100 hover:border-slate-350 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 font-medium transition-all cursor-pointer dark:bg-gray-950 dark:border-gray-800 dark:text-gray-400"
                            >
                              <span className="h-3 w-3 rounded-full shrink-0 border border-white" style={{ backgroundColor: preset.prim }} />
                              <span className="h-3 w-3 rounded-full shrink-0 border border-white -mr-1.5" style={{ backgroundColor: preset.sec }} />
                              <span>{preset.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* 3. الشعار والأيقونة المصغرة */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      
                      {/* Logo Upload Card */}
                      <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between">
                        <div className="space-y-1">
                          <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white border-r-3 border-emerald-500 pr-2">الشعار الرئيسي (Logo)</h4>
                          <span className="text-[10px] text-gray-400 leading-normal block">يدعم صيغ PNG, JPG, SVG بمقاس مربع أو أفقي مثالي.</span>
                        </div>

                        <div className="my-4 flex items-center justify-center p-4 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 dark:border-gray-800 dark:bg-gray-950/20 h-40">
                          {logoUrl ? (
                            <div className="relative group max-h-full max-w-full">
                              <img src={logoUrl} alt="الشعار المرفوع" className="max-h-32 object-contain" />
                              <button
                                onClick={() => setLogoUrl('')}
                                className="absolute -top-2 -left-2 h-7 w-7 flex items-center justify-center bg-red-600 hover:bg-red-700 text-white rounded-full shadow-md cursor-pointer transition-all"
                                title="حذف الشعار"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="text-center space-y-2">
                              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 mx-auto dark:bg-emerald-950/40">
                                <ShieldCheck className="h-6 w-6" />
                              </div>
                              <span className="text-xs text-gray-400 font-bold block">الشعار الافتراضي (الدرع الرسمي)</span>
                            </div>
                          )}
                        </div>

                        <div className="relative">
                          <input 
                            type="file" 
                            id="logo-upload" 
                            accept="image/png, image/jpeg, image/jpg, image/svg+xml"
                            onChange={(e) => handleImageUpload(e, setLogoUrl)}
                            className="hidden" 
                          />
                          <div className="flex gap-2">
                            <label 
                              htmlFor="logo-upload"
                              className="flex items-center justify-center gap-1.5 w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-2 px-3 text-xs font-bold text-white shadow-sm transition-all cursor-pointer"
                            >
                              <Upload className="h-3.5 w-3.5" />
                              <span>{logoUrl ? 'استبدال الشعار' : 'رفع شعار جديد'}</span>
                            </label>
                            {logoUrl && (
                              <button
                                onClick={() => setLogoUrl('')}
                                className="px-3 rounded-xl border border-red-200 hover:bg-red-50 text-red-655 cursor-pointer transition-all"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Favicon Upload Card */}
                      <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900 flex flex-col justify-between">
                        <div className="space-y-1">
                          <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white border-r-3 border-emerald-500 pr-2">أيقونة المتصفح المصغرة (Favicon)</h4>
                          <span className="text-[10px] text-gray-400 leading-normal block">تظهر كأيقونة في تبويب المتصفح للمواطن (مقاس مربع 32x32).</span>
                        </div>

                        <div className="my-4 flex items-center justify-center p-4 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 dark:border-gray-800 dark:bg-gray-950/20 h-40">
                          {faviconUrl ? (
                            <div className="relative group p-4 border border-gray-100 bg-white dark:bg-gray-900 rounded-xl shadow-xs">
                              <img src={faviconUrl} alt="أيقونة التبويب المرفوعة" className="h-10 w-10 object-contain" />
                              <button
                                onClick={() => setFaviconUrl('')}
                                className="absolute -top-2 -left-2 h-6 w-6 flex items-center justify-center bg-red-600 hover:bg-red-700 text-white rounded-full shadow-md cursor-pointer transition-all"
                                title="حذف الأيقونة"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="text-center space-y-2">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-400 mx-auto dark:bg-gray-950 border border-gray-200/60 shadow-2xs">
                                <span className="font-mono text-xs font-bold">IQ</span>
                              </div>
                              <span className="text-xs text-gray-400 font-bold block">الأيقونة الافتراضية للمستند</span>
                            </div>
                          )}
                        </div>

                        <div className="relative">
                          <input 
                            type="file" 
                            id="favicon-upload" 
                            accept="image/png, image/jpeg, image/jpg, image/x-icon, image/svg+xml"
                            onChange={(e) => handleImageUpload(e, setFaviconUrl)}
                            className="hidden" 
                          />
                          <div className="flex gap-2">
                            <label 
                              htmlFor="favicon-upload"
                              className="flex items-center justify-center gap-1.5 w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-2 px-3 text-xs font-bold text-white shadow-sm transition-all cursor-pointer"
                            >
                              <Upload className="h-3.5 w-3.5" />
                              <span>{faviconUrl ? 'استبدال الأيقونة' : 'رفع أيقونة جديدة'}</span>
                            </label>
                            {faviconUrl && (
                              <button
                                onClick={() => setFaviconUrl('')}
                                className="px-3 rounded-xl border border-red-200 hover:bg-red-50 text-red-655 cursor-pointer transition-all"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* 4. صورة غلاف الواجهة الترحيبية (Hero) */}
                    <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                      <div className="space-y-1">
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white border-r-3 border-emerald-500 pr-2">صورة الغلاف الرسومية (Hero Image)</h4>
                        <span className="text-[10px] text-gray-400 leading-normal block">تظهر في الجزء الأيسر للقسم الترحيبي بالصفحة الرئيسية للمنصة.</span>
                      </div>

                      <div className="relative overflow-hidden rounded-xl border border-dashed border-gray-200 bg-gray-50/50 p-2 dark:border-gray-800 dark:bg-gray-950/20">
                        {heroImageUrl ? (
                          <div className="relative group max-w-full rounded-lg overflow-hidden border border-gray-200">
                            <img src={heroImageUrl} alt="الغلاف المرفوع" className="h-44 w-full object-cover rounded-lg" />
                            <button
                              onClick={() => setHeroImageUrl('')}
                              className="absolute top-2 left-2 h-8 w-8 flex items-center justify-center bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg cursor-pointer transition-all"
                              title="حذف صورة الغلاف"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center text-center p-6 space-y-2 h-44">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40">
                              <ImageIcon className="h-6 w-6" />
                            </div>
                            <div>
                              <span className="text-xs text-slate-600 dark:text-gray-300 font-bold block">الغلاف الرسومي التوضيحي الافتراضي (صورة العائلة العراقية)</span>
                              <p className="text-[10px] text-gray-400 mt-0.5">يتم الرجوع للصورة الفنية المدمجة المخصصة للهيئة في البوابة تلقائياً.</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="relative pt-2">
                        <input 
                          type="file" 
                          id="hero-upload" 
                          accept="image/png, image/jpeg, image/jpg, image/webp"
                          onChange={(e) => handleImageUpload(e, setHeroImageUrl)}
                          className="hidden" 
                        />
                        <div className="flex gap-2">
                          <label 
                            htmlFor="hero-upload"
                            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 py-2.5 px-4 text-xs font-bold text-white shadow-sm transition-all cursor-pointer"
                          >
                            <Upload className="h-4 w-4" />
                            <span>{heroImageUrl ? 'استبدال صورة الغلاف' : 'رفع صورة غلاف جديدة'}</span>
                          </label>
                          {heroImageUrl && (
                            <button
                              onClick={() => setHeroImageUrl('')}
                              className="px-3 rounded-xl border border-red-200 hover:bg-red-50 text-red-655 cursor-pointer transition-all"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Right Column: Live Mockup Preview (4 cols) */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="rounded-2xl border border-gray-150 bg-white p-5 space-y-4 shadow-xs dark:border-gray-800 dark:bg-gray-900 sticky top-6">
                      <div className="flex items-center gap-2 border-b border-gray-50 pb-3 dark:border-gray-850 justify-between">
                        <span className="text-xs font-bold text-slate-800 dark:text-gray-200">معاينة مباشرة مصغرة (Live Preview)</span>
                        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      </div>

                      {/* Web browser header mockup */}
                      <div className="rounded-xl border border-gray-200 overflow-hidden shadow-xs dark:border-gray-800 bg-slate-50 dark:bg-slate-950 text-right">
                        
                        {/* Tab header */}
                        <div className="flex items-center gap-2 bg-gray-200/60 dark:bg-gray-900 px-3 py-2 border-b border-gray-300 dark:border-gray-800">
                          <div className="flex gap-1">
                            <span className="h-2 w-2 rounded-full bg-red-400" />
                            <span className="h-2 w-2 rounded-full bg-amber-400" />
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          </div>
                          <div className="flex-1 max-w-[140px] rounded-md bg-white dark:bg-slate-950 px-2 py-0.5 text-[9px] text-gray-500 flex items-center gap-1 leading-none shadow-3xs truncate select-none">
                            <div className="h-3 w-3 shrink-0 rounded-full border border-gray-150 dark:border-gray-850 p-0.5 bg-white flex items-center justify-center">
                              {faviconUrl ? (
                                <img src={faviconUrl} alt="Favicon" className="h-full w-full object-contain" />
                              ) : (
                                <span className="text-[6px] font-bold">IQ</span>
                              )}
                            </div>
                            <span className="truncate">{siteTitle}</span>
                          </div>
                        </div>

                        {/* Nav header mockup */}
                        <div className="bg-white dark:bg-gray-900 px-3 py-2 flex items-center justify-between border-b border-gray-100 dark:border-gray-850">
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="h-6 w-6 shrink-0 rounded-md border border-gray-100 p-0.5 bg-white flex items-center justify-center shadow-3xs dark:border-gray-850 dark:bg-gray-950">
                              {logoUrl ? (
                                <img src={logoUrl} alt="Logo" className="h-full w-full object-contain" />
                              ) : (
                                <ShieldCheck className="h-4.5 w-4.5" style={{ color: primaryColor }} />
                              )}
                            </div>
                            <span className="text-[10px] font-bold text-gray-900 dark:text-white leading-none truncate max-w-[100px]">{siteTitle}</span>
                          </div>
                          
                          <div className="flex gap-1.5 text-[8px] text-gray-400 shrink-0">
                            <span className="px-1 py-0.5 rounded" style={{ color: primaryColor }}>الرئيسية</span>
                            <span className="px-1 py-0.5 rounded">التقديم</span>
                            <span className="px-1 py-0.5 rounded">استعلام</span>
                          </div>
                        </div>

                        {/* Hero Section Mockup */}
                        <div className="p-4 bg-slate-900 text-white space-y-3 relative overflow-hidden h-44 flex flex-col justify-center">
                          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:12px_12px]" />
                          <div className="absolute -left-12 -bottom-12 h-24 w-24 rounded-full blur-xl" style={{ backgroundColor: `${primaryColor}40` }} />
                          <div className="absolute -right-12 -top-12 h-24 w-24 rounded-full blur-xl" style={{ backgroundColor: `${secondaryColor}40` }} />

                          <div className="relative grid grid-cols-12 gap-2 items-center">
                            {/* Text Mock */}
                            <div className="col-span-8 space-y-1 text-right">
                              <span className="text-[7px] py-0.5 px-2 rounded-full inline-block leading-none truncate max-w-full" style={{ backgroundColor: `${primaryColor}30`, color: primaryColor }}>
                                {agencyName}
                              </span>
                              <h5 className="text-[11px] font-black leading-tight truncate">{siteTitle}</h5>
                              <p className="text-[7px] text-gray-300 leading-relaxed line-clamp-3 overflow-hidden select-none">
                                {siteDescription}
                              </p>
                              
                              {/* Primary Button Mock */}
                              <div className="pt-1.5">
                                <span 
                                  className="inline-block rounded-md text-[8px] font-bold px-3 py-1 text-white shadow-xs leading-none"
                                  style={{ backgroundColor: primaryColor }}
                                >
                                  التقديم الإلكتروني
                                </span>
                              </div>
                            </div>

                            {/* Image Mock */}
                            <div className="col-span-4 flex justify-center">
                              <div className="h-16 w-full rounded-md overflow-hidden border border-slate-700 bg-slate-800 p-0.5 shadow-md">
                                <img 
                                  src={heroImageUrl || "/src/assets/images/iraqi_family_illustration_1784289318720.jpg"} 
                                  alt="Cover" 
                                  className="h-full w-full object-cover rounded-sm"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Subtitle Section Mock */}
                        <div className="bg-slate-50 dark:bg-slate-950 p-4 text-center border-t border-gray-150 dark:border-gray-850">
                          <h6 className="text-[9px] font-bold text-gray-900 dark:text-white line-clamp-1">{agencySubtitle}</h6>
                          <div className="mt-2 h-1.5 w-1/3 bg-gray-200 dark:bg-gray-800 rounded-full mx-auto overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: '60%', backgroundColor: primaryColor }} />
                          </div>
                        </div>

                      </div>

                      {/* Color Preview Swatch */}
                      <div className="space-y-2.5 pt-1.5">
                        <span className="text-xs font-bold text-gray-450">حزمة الألوان المطبقة:</span>
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div className="p-2.5 rounded-xl border border-gray-100 flex flex-col gap-1 items-center justify-center text-center dark:border-gray-800">
                            <span className="h-5.5 w-5.5 rounded-full shadow-inner border border-white" style={{ backgroundColor: primaryColor }} />
                            <span className="font-bold text-gray-700 dark:text-gray-300">اللون الأساسي</span>
                            <span className="font-mono text-[9px] text-gray-400">{primaryColor}</span>
                          </div>
                          <div className="p-2.5 rounded-xl border border-gray-100 flex flex-col gap-1 items-center justify-center text-center dark:border-gray-800">
                            <span className="h-5.5 w-5.5 rounded-full shadow-inner border border-white" style={{ backgroundColor: secondaryColor }} />
                            <span className="font-bold text-gray-700 dark:text-gray-300">اللون الثانوي</span>
                            <span className="font-mono text-[9px] text-gray-400">{secondaryColor}</span>
                          </div>
                        </div>
                      </div>

                      {/* Interactive Save Button */}
                      <div className="pt-2">
                        <button
                          onClick={handleSaveIdentity}
                          className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 px-4 text-xs font-bold text-white shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                        >
                          <Sparkles className="h-4 w-4 shrink-0" />
                          <span>حفظ وتطبيق التغييرات</span>
                        </button>
                      </div>

                    </div>
                  </div>
                </div>

              </motion.div>
            ) : activeTab === DashboardTab.HOME_MANAGEMENT ? (
              <motion.div
                key="home-management"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <HomeManagementTab />
              </motion.div>
            ) : activeTab === DashboardTab.NEWS ? (
              <motion.div
                key="news"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <NewsManagementTab />
              </motion.div>
            ) : activeTab === DashboardTab.APPLICATIONS ? (
              <motion.div
                key="applications"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <ApplicationsTab />
              </motion.div>
            ) : (
              
              /* OTHER TAB PLACEHOLDERS (Keeps original structure cleanly) */
              <motion.div
                key="other"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm min-h-[500px] flex flex-col justify-between dark:border-gray-800 dark:bg-gray-900"
              >
                
                {/* Header inside window */}
                <div className="space-y-2 border-b border-gray-50 pb-5 dark:border-gray-800 text-right">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                      {activeItem && React.createElement(activeItem.icon, { className: 'h-5 w-5' })}
                    </div>
                    <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">
                      {activeItem?.label}
                    </h3>
                  </div>
                  <p className="font-sans text-xs text-gray-500 dark:text-gray-400">
                    إدارة ومعالجة قسم {activeItem?.label} العام وضبط السجلات التابعة له.
                  </p>
                </div>

                {/* Main empty view layout */}
                <div className="my-12 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 text-gray-450 dark:bg-gray-950/40">
                    <Activity className="h-8 w-8 animate-pulse text-gray-300 dark:text-gray-700" />
                  </div>
                  <div>
                    <h4 className="font-display text-base font-bold text-gray-400 dark:text-gray-600">
                      القسم فارغ حالياً
                    </h4>
                    <p className="mt-1.5 font-sans text-xs text-gray-400 max-w-sm mx-auto leading-relaxed dark:text-gray-500">
                      **لا توجد سجلات نشطة حالياً**. سيتم تفعيل تغذية البيانات وبناء الجداول وحقول التصفية الإلكترونية المتكاملة بمجرد ربط خوادم ومستودعات البيانات في الخطوات التكميلية القادمة.
                    </p>
                  </div>
                </div>

                {/* Bottom informational bar */}
                <div className="rounded-xl border border-dashed border-gray-200 p-4 bg-gray-50/50 dark:border-gray-850 dark:bg-gray-950/30 text-right">
                  <p className="font-sans text-[10px] text-gray-400 leading-relaxed text-center">
                    المعرف الرقمي للموديول: <code className="font-mono bg-white dark:bg-gray-900 px-1 py-0.5 rounded">{activeTab}</code> • الحالة: <span className="font-semibold text-amber-600">مهيكل وبانتظار البيانات</span>
                  </p>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* DETAILED VIEW MODAL (CRM Interaction for Table) */}
      <AnimatePresence>
        {selectedApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans text-right" dir="rtl">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg rounded-3xl border border-gray-150 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900 space-y-6"
            >
              <button 
                onClick={() => setSelectedApp(null)}
                className="absolute top-5 left-5 h-8 w-8 flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 text-gray-500 hover:text-slate-900 dark:bg-gray-950 dark:hover:bg-gray-850 cursor-pointer transition-all"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div className="space-y-1">
                <span className="text-[10px] font-sans font-bold text-gray-400 dark:text-gray-500 tracking-wider">تفاصيل طلب الشمول الإلكتروني</span>
                <h3 className="font-display text-base font-black text-slate-900 dark:text-white">رقم المعاملة: {selectedApp.id}</h3>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                
                <div className="space-y-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 col-span-2">
                  <span className="block text-[10px] text-gray-400">اسم مقدم الطلب</span>
                  <span className="font-bold text-slate-800 dark:text-gray-200">{selectedApp.name}</span>
                </div>

                <div className="space-y-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
                  <span className="block text-[10px] text-gray-400">المحافظة</span>
                  <span className="font-bold text-slate-800 dark:text-gray-200">{selectedApp.province}</span>
                </div>

                <div className="space-y-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
                  <span className="block text-[10px] text-gray-400">تاريخ الإرسال</span>
                  <span className="font-bold text-slate-800 dark:text-gray-200">{selectedApp.date}</span>
                </div>

              </div>

              {/* Status Simulator inside Modal */}
              <div className="space-y-2.5 border-t border-gray-100 dark:border-gray-800 pt-4">
                <span className="block text-[10px] font-bold text-gray-400 dark:text-gray-500">تغيير حالة الطلب (محاكاة تفاعلية):</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'استلام', key: 'RECEIVED', text: 'تم استلام الطلب' },
                    { label: 'تدقيق', key: 'AUDITING', text: 'قيد التدقيق' },
                    { label: 'زيارة', key: 'FIELD_VISIT', text: 'بانتظار الزيارة الميدانية' },
                    { label: 'موافق', key: 'APPROVED', text: 'تمت الموافقة' },
                    { label: 'رفض', key: 'REJECTED', text: 'تم الرفض' }
                  ].map((st) => (
                    <button
                      key={st.key}
                      onClick={() => {
                        // Update in our mock state!
                        setMockApps(prev => prev.map(a => a.id === selectedApp.id ? { ...a, status: st.text, statusKey: st.key } : a));
                        setSelectedApp(prev => prev ? { ...prev, status: st.text, statusKey: st.key } : null);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        selectedApp.statusKey === st.key
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 dark:bg-gray-950 dark:hover:bg-gray-850 dark:text-gray-300'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setSelectedApp(null)}
                  className="w-full text-center py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs font-bold transition-all cursor-pointer"
                >
                  حفظ وإغلاق
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
