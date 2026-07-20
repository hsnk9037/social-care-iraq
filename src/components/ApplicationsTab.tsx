/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Eye, 
  Check, 
  X, 
  Printer, 
  Clock, 
  User, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  Award, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight, 
  FileText, 
  History, 
  Users, 
  Wallet, 
  Calendar, 
  UserCheck,
  RefreshCw,
  XCircle,
  FileDown,
  Trash2,
  Loader2,
  Folder,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { readSheet, updateRow, deleteRow, logAction } from '../lib/googleSheets';

interface LogEntry {
  modifier: string;
  timestamp: string;
  action: string;
}

interface Application {
  id: string;
  rowIndex: number; // Google Sheet row index
  date: string;
  timestamp: string;
  husbandName: string;
  wifeName: string;
  childrenCount: string;
  province: string;
  address: string;
  phone: string;
  status: string;
  statusKey: string;
  assignedOfficer: string;
  lastUpdate: string;
  logs: LogEntry[];
  images: Record<string, string | null>;
  notes: string;
  folderLink?: string;
}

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

const OFFICERS = [
  'المهندس علي الحلفي',
  'الباحث رائد الجبوري',
  'الباحثة مريم الساعدي',
  'المدقق فلاح حسن',
  'غير معين'
];

export default function ApplicationsTab() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProvince, setFilterProvince] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterOfficer, setFilterOfficer] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Dialogs
  const [confirmDialog, setConfirmDialog] = useState<{
    show: boolean;
    type: 'APPROVE' | 'REJECT' | 'INCOMPLETE' | 'FIELD_VISIT';
    statusText: string;
  } | null>(null);
  
  const [changeOfficerModal, setChangeOfficerModal] = useState(false);
  const [selectedNewOfficer, setSelectedNewOfficer] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  // Load applications from Google Sheets
  const loadAppsFromSheets = async () => {
    setLoading(true);
    try {
      const rows = await readSheet('Applications');
      const mapped = rows.map((row: any) => {
        let imageUrls = {};
        let logs = [] as any[];
        let address = 'غير محدد';
        let phone = 'غير محدد';
        let assignedOfficer = 'غير معين';

        let folderLink = '';
        if (row.Attachments) {
          try {
            const parsed = JSON.parse(row.Attachments);
            imageUrls = parsed.imageUrls || {};
            logs = parsed.logs || [];
            address = parsed.address || row.Address || 'غير محدد';
            phone = parsed.phone || row.Phone || 'غير محدد';
            assignedOfficer = parsed.assignedOfficer || row.AssignedOfficer || 'غير معين';
            folderLink = parsed.folderLink || '';
          } catch (e) {
            console.warn('Could not parse application attachment column', e);
          }
        }

        return {
          id: row.ID,
          rowIndex: row.rowIndex,
          date: row.Date,
          timestamp: row.Date,
          husbandName: row.HusbandName || row.Name || 'غير متوفر',
          wifeName: row.WifeName || 'غير متوفر',
          childrenCount: row.ChildrenCount || '0',
          province: row.Province || 'غير متوفر',
          address,
          phone,
          status: row.Status || 'تم استلام الطلب',
          statusKey: row.StatusKey || 'RECEIVED',
          assignedOfficer,
          lastUpdate: row.Date,
          logs,
          images: imageUrls,
          notes: row.Notes || '',
          folderLink
        };
      });

      // Sort by newest first
      mapped.sort((a, b) => b.id.localeCompare(a.id));
      setApps(mapped);
    } catch (err) {
      console.error('Error loading applications from sheets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppsFromSheets();
  }, []);

  const saveUpdatedAppToSheets = async (updatedApp: Application) => {
    setLoading(true);
    try {
      const attachmentsJSON = JSON.stringify({
        imageUrls: updatedApp.images,
        logs: updatedApp.logs,
        address: updatedApp.address,
        phone: updatedApp.phone,
        assignedOfficer: updatedApp.assignedOfficer,
        folderLink: updatedApp.folderLink || ''
      });

      // ['ID', 'Name', 'HusbandName', 'WifeName', 'ChildrenCount', 'Province', 'Date', 'Status', 'StatusKey', 'Notes', 'Attachments']
      const rowValues = [
        updatedApp.id,
        updatedApp.husbandName,
        updatedApp.husbandName,
        updatedApp.wifeName,
        updatedApp.childrenCount,
        updatedApp.province,
        updatedApp.date,
        updatedApp.status,
        updatedApp.statusKey,
        updatedApp.notes,
        attachmentsJSON
      ];

      await updateRow('Applications', updatedApp.rowIndex, rowValues);
      
      setApps(prev => prev.map(a => a.id === updatedApp.id ? updatedApp : a));
      if (selectedApp && selectedApp.id === updatedApp.id) {
        setSelectedApp(updatedApp);
      }
    } catch (err) {
      console.error('Failed to update application in Google Sheets:', err);
      alert('فشل حفظ التحديث في Google Sheets. يرجى مراجعة الصلاحيات.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteApplication = async (app: Application) => {
    if (!confirm(`هل أنت متأكد نهائياً من حذف المعاملة ذات الرقم تتبع ${app.id}؟ لا يمكن التراجع عن هذا الإجراء.`)) {
      return;
    }

    setLoading(true);
    try {
      await deleteRow('Applications', app.rowIndex);
      await logAction(`حذف المعاملة رقم ${app.id} نهائياً للاسم: ${app.husbandName}`, 'المشرف العام');
      
      setApps(prev => prev.filter(a => a.id !== app.id));
      setSelectedApp(null);
      alert('تم حذف المعاملة نهائياً وبنجاح من Google Sheets.');
    } catch (err) {
      console.error('Error deleting application:', err);
      alert('فشل حذف المعاملة من Google Sheets.');
    } finally {
      setLoading(false);
    }
  };

  const parseAddressParts = (addressStr: string) => {
    if (!addressStr) return { district: 'غير محدد', subdistrict: 'غير محدد' };
    const parts = addressStr.split(/[،, \-]+/).filter(p => p.trim().length > 0);
    const district = parts[0] || 'غير محدد';
    const subdistrict = parts[1] || 'غير محدد';
    return { district, subdistrict };
  };

  const getStatusBadge = (statusKey: string, statusText: string) => {
    switch (statusKey) {
      case 'RECEIVED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
            <Clock className="h-3.5 w-3.5" />
            <span>{statusText}</span>
          </span>
        );
      case 'AUDITING':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{statusText}</span>
          </span>
        );
      case 'FIELD_VISIT':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-bold text-purple-700 dark:bg-purple-950/40 dark:text-purple-400">
            <MapPin className="h-3.5 w-3.5" />
            <span>{statusText}</span>
          </span>
        );
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
            <Check className="h-3.5 w-3.5" />
            <span>{statusText}</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">
            <X className="h-3.5 w-3.5" />
            <span>{statusText}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-gray-300">
            <span>{statusText}</span>
          </span>
        );
    }
  };

  // Filtering
  const filteredApps = apps.filter(app => {
    const matchesSearch = 
      app.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.husbandName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.wifeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.phone.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesProvince = filterProvince ? app.province === filterProvince : true;
    const matchesStatus = filterStatus ? app.statusKey === filterStatus : true;
    const matchesDate = filterDate ? app.date === filterDate : true;
    const matchesOfficer = filterOfficer ? app.assignedOfficer === filterOfficer : true;
    
    return matchesSearch && matchesProvince && matchesStatus && matchesDate && matchesOfficer;
  });

  const totalItems = filteredApps.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedApps = filteredApps.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterProvince, filterStatus, filterDate, filterOfficer, itemsPerPage]);

  const handleAddNote = async () => {
    if (!selectedApp || !noteInput.trim()) return;
    
    const now = new Date();
    const formattedDate = now.toLocaleString('ar-IQ');

    const log: LogEntry = {
      modifier: 'المشرف العام',
      timestamp: formattedDate,
      action: `تمت إضافة ملاحظة إدارية: "${noteInput.trim()}"`
    };

    const updatedApp: Application = {
      ...selectedApp,
      notes: selectedApp.notes 
        ? `${selectedApp.notes}\n\n[${formattedDate}] المشرف العام:\n${noteInput.trim()}`
        : `[${formattedDate}] المشرف العام:\n${noteInput.trim()}`,
      lastUpdate: formattedDate,
      logs: [log, ...selectedApp.logs]
    };

    await saveUpdatedAppToSheets(updatedApp);
    await logAction(`إضافة ملاحظة إدارية للمعاملة ${selectedApp.id}`, 'المشرف العام');
    setNoteInput('');
  };

  const handleChangeOfficer = async () => {
    if (!selectedApp || !selectedNewOfficer) return;

    const now = new Date();
    const formattedDate = now.toLocaleString('ar-IQ');

    const log: LogEntry = {
      modifier: 'المشرف العام',
      timestamp: formattedDate,
      action: `تم تغيير الموظف المسؤول من "${selectedApp.assignedOfficer || 'غير معين'}" إلى "${selectedNewOfficer}"`
    };

    const updatedApp: Application = {
      ...selectedApp,
      assignedOfficer: selectedNewOfficer,
      lastUpdate: formattedDate,
      logs: [log, ...selectedApp.logs]
    };

    await saveUpdatedAppToSheets(updatedApp);
    await logAction(`تغيير الموظف المسؤول للمعاملة ${selectedApp.id} إلى: ${selectedNewOfficer}`, 'المشرف العام');
    setChangeOfficerModal(false);
  };

  const handleConfirmStatusChange = async () => {
    if (!selectedApp || !confirmDialog) return;

    const { type, statusText } = confirmDialog;
    let statusKey = 'RECEIVED';
    if (type === 'APPROVE') statusKey = 'APPROVED';
    else if (type === 'REJECT') statusKey = 'REJECTED';
    else if (type === 'INCOMPLETE') statusKey = 'AUDITING';
    else if (type === 'FIELD_VISIT') statusKey = 'FIELD_VISIT';

    const now = new Date();
    const formattedDate = now.toLocaleString('ar-IQ');

    const log: LogEntry = {
      modifier: 'المشرف العام',
      timestamp: formattedDate,
      action: `تم تغيير حالة الطلب من "${selectedApp.status}" إلى "${statusText}"`
    };

    const updatedApp: Application = {
      ...selectedApp,
      status: statusText,
      statusKey: statusKey,
      lastUpdate: formattedDate,
      logs: [log, ...selectedApp.logs]
    };

    await saveUpdatedAppToSheets(updatedApp);
    await logAction(`تغيير حالة المعاملة ${selectedApp.id} إلى: ${statusText}`, 'المشرف العام');
    setConfirmDialog(null);
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1 text-right">
          <h2 className="font-display text-lg font-black text-slate-950 dark:text-white">إدارة طلبات الرعاية الحالية</h2>
          <p className="font-sans text-xs text-gray-500">متابعة ومعالجة ملفات المواطنين المرفوعة سحابياً بشكل مباشر.</p>
        </div>

        <button 
          onClick={loadAppsFromSheets}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-xl border border-gray-250 bg-white hover:bg-slate-50 px-4 py-2.5 font-sans text-xs font-bold text-slate-800 cursor-pointer dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          <span>تحديث البيانات من Sheets</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 text-right">
        
        {/* LEFT COLUMN: LIST OF APPLICATIONS */}
        <div className={`space-y-4 ${selectedApp ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          
          {/* SEARCH & FILTER CONTROLS */}
          <div className="rounded-2xl border border-gray-150 bg-white p-4.5 shadow-3xs dark:border-gray-800 dark:bg-gray-900 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="بحث باسم الزوج، الزوجة، الهاتف، أو رقم الطلب..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/40 pr-9 pl-4 py-2 font-sans text-xs text-slate-900 outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-gray-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            {/* Sub-Filters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <select
                value={filterProvince}
                onChange={(e) => setFilterProvince(e.target.value)}
                className="rounded-xl border border-gray-150 bg-white px-2.5 py-1.5 font-sans text-[11px] text-gray-700 outline-hidden dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
              >
                <option value="">كل المحافظات</option>
                {IRAQI_PROVINCES.map((prov, i) => (
                  <option key={i} value={prov}>{prov}</option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-xl border border-gray-150 bg-white px-2.5 py-1.5 font-sans text-[11px] text-gray-700 outline-hidden dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
              >
                <option value="">كل الحالات</option>
                <option value="RECEIVED">تم استلام الطلب</option>
                <option value="AUDITING">قيد التدقيق والتقاطع</option>
                <option value="FIELD_VISIT">بانتظار الزيارة الميدانية</option>
                <option value="APPROVED">تمت الموافقة والشمول</option>
                <option value="REJECTED">تم رفض الطلب</option>
              </select>

              <select
                value={filterOfficer}
                onChange={(e) => setFilterOfficer(e.target.value)}
                className="rounded-xl border border-gray-150 bg-white px-2.5 py-1.5 font-sans text-[11px] text-gray-700 outline-hidden dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
              >
                <option value="">الموظف المسؤول (الكل)</option>
                {OFFICERS.map((off, i) => (
                  <option key={i} value={off}>{off}</option>
                ))}
              </select>

              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="rounded-xl border border-gray-150 bg-white px-2.5 py-1.5 font-sans text-[11px] text-gray-750 outline-hidden dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
              />
            </div>
          </div>

          {/* LIST BOX */}
          <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-2xs dark:border-gray-800 dark:bg-gray-900">
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-100 dark:bg-slate-950 dark:border-gray-800 text-gray-400 font-display text-[10px] font-bold uppercase tracking-wider">
                    <th className="px-4 py-3.5">رقم الطلب</th>
                    <th className="px-4 py-3.5">مقدم الطلب (الزوج)</th>
                    <th className="px-4 py-3.5">المحافظة</th>
                    <th className="px-4 py-3.5">تاريخ التقديم</th>
                    <th className="px-4 py-3.5">الحالة الحالية</th>
                    <th className="px-4 py-3.5 text-center">العمليات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-850 font-sans text-xs">
                  {loading && apps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-emerald-600 mb-2" />
                        <span>جاري تحميل المعاملات من Google Sheets...</span>
                      </td>
                    </tr>
                  ) : paginatedApps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                        لم يتم العثور على معاملات مطابقة للبحث أو قاعدة البيانات فارغة.
                      </td>
                    </tr>
                  ) : (
                    paginatedApps.map((app) => (
                      <tr 
                        key={app.id}
                        className={`hover:bg-slate-50/50 dark:hover:bg-slate-950/30 transition-colors cursor-pointer ${
                          selectedApp?.id === app.id ? 'bg-emerald-50/10 dark:bg-emerald-950/10' : ''
                        }`}
                        onClick={() => setSelectedApp(app)}
                      >
                        <td className="px-4 py-3.5 font-mono font-bold text-slate-800 dark:text-gray-300">{app.id}</td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{app.husbandName}</td>
                        <td className="px-4 py-3.5 text-gray-500">{app.province}</td>
                        <td className="px-4 py-3.5 font-mono text-gray-400">{app.date}</td>
                        <td className="px-4 py-3.5">{getStatusBadge(app.statusKey, app.status)}</td>
                        <td className="px-4 py-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedApp(app)}
                              className="h-7 w-7 flex items-center justify-center rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 cursor-pointer"
                              title="عرض التفاصيل"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteApplication(app)}
                              className="h-7 w-7 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-650 dark:bg-red-950/20 dark:text-red-400 cursor-pointer"
                              title="حذف نهائياً"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 bg-slate-50/50 dark:bg-slate-950/20 p-4">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="p-1.5 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 cursor-pointer dark:border-gray-800 dark:bg-gray-900"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <span className="text-[11px] font-medium text-gray-500">
                  الصفحة {currentPage} من {totalPages} (إجمالي {totalItems} معاملة)
                </span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="p-1.5 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 cursor-pointer dark:border-gray-800 dark:bg-gray-900"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: APPLICATION DETAIL DRAWER/VIEW */}
        {selectedApp && (
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-gray-150 bg-white shadow-lg dark:border-gray-800 dark:bg-gray-900 overflow-hidden text-right">
              
              {/* Card Header Title */}
              <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/20">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono font-bold text-gray-400">{selectedApp.id}</span>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">تفاصيل الطلب الكاملة</h3>
                </div>
                <button 
                  onClick={() => setSelectedApp(null)}
                  className="h-8 w-8 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-400 dark:border-gray-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable details */}
              <div className="p-5 space-y-6 max-h-[75vh] overflow-y-auto">
                
                {/* 1. Profile section */}
                <div className="space-y-3.5">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 border-r-2 border-emerald-500 pr-2">معلومات الأسرة والمقدم</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-gray-400 block">اسم الزوج رباعياً:</span>
                      <span className="font-bold text-slate-800 dark:text-gray-200">{selectedApp.husbandName}</span>
                    </div>
                    <div>
                      <span className="text-gray-450 block">اسم الزوجة رباعياً:</span>
                      <span className="font-bold text-slate-800 dark:text-gray-200">{selectedApp.wifeName}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">المحافظة:</span>
                      <span className="font-bold text-slate-800 dark:text-gray-200">{selectedApp.province}</span>
                    </div>
                    <div>
                      <span className="text-gray-450 block">رقم الهاتف:</span>
                      <span className="font-bold text-slate-800 dark:text-gray-200 font-mono">{selectedApp.phone}</span>
                    </div>
                    <div>
                      <span className="text-gray-450 block">عدد الأطفال المعالين:</span>
                      <span className="font-bold text-slate-800 dark:text-gray-200 font-mono">{selectedApp.childrenCount} طفل</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">الموظف المسؤول الحالي:</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-450">{selectedApp.assignedOfficer}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-gray-400 block">العنوان الدقيق:</span>
                      <span className="text-gray-700 dark:text-gray-300 leading-relaxed text-[11px]">{selectedApp.address}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Action Actions for admin */}
                <div className="space-y-3 border-t border-gray-100 dark:border-gray-800 pt-4">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 border-r-2 border-emerald-500 pr-2">تحديث حالة المعاملة</h4>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      onClick={() => setConfirmDialog({ show: true, type: 'APPROVE', statusText: 'تمت الموافقة والشمول' })}
                      className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 text-[11px] font-bold cursor-pointer transition-colors shadow-2xs"
                    >
                      موافقة وشمول نهائي
                    </button>
                    <button
                      onClick={() => setConfirmDialog({ show: true, type: 'FIELD_VISIT', statusText: 'بانتظار الزيارة الميدانية' })}
                      className="rounded-lg bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 text-[11px] font-bold cursor-pointer transition-colors shadow-2xs"
                    >
                      إحالة للزيارة الميدانية
                    </button>
                    <button
                      onClick={() => setConfirmDialog({ show: true, type: 'INCOMPLETE', statusText: 'قيد التدقيق والتقاطع' })}
                      className="rounded-lg bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 text-[11px] font-bold cursor-pointer transition-colors shadow-2xs"
                    >
                      إرجاع للتدقيق
                    </button>
                    <button
                      onClick={() => setConfirmDialog({ show: true, type: 'REJECT', statusText: 'تم رفض الطلب' })}
                      className="rounded-lg bg-red-650 hover:bg-red-700 text-white px-3 py-2 text-[11px] font-bold cursor-pointer transition-colors shadow-2xs"
                    >
                      رفض الطلب
                    </button>
                  </div>
                </div>

                {/* Assigned Officer changer */}
                <div className="space-y-3 border-t border-gray-100 dark:border-gray-800 pt-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 border-r-2 border-emerald-500 pr-2">الموظف الباحث المسؤول</h4>
                    <button 
                      onClick={() => {
                        setSelectedNewOfficer(selectedApp.assignedOfficer);
                        setChangeOfficerModal(true);
                      }}
                      className="text-[10px] font-bold text-emerald-650 hover:underline cursor-pointer"
                    >
                      تعديل الموظف
                    </button>
                  </div>
                </div>

                {/* 3. Notes section */}
                <div className="space-y-3 border-t border-gray-100 dark:border-gray-800 pt-4">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 border-r-2 border-emerald-500 pr-2">الملاحظات والقرارات الإدارية</h4>
                  <p className="font-sans text-[11px] text-gray-500 dark:text-gray-400 whitespace-pre-line leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-gray-100 dark:border-gray-850">
                    {selectedApp.notes || 'لا توجد أي ملاحظات مدونة لهذه المعاملة حتى الآن.'}
                  </p>

                  <div className="space-y-2 pt-1.5">
                    <textarea
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="أضف ملاحظة أو قرار جديد للمواطن..."
                      className="w-full rounded-xl border border-gray-200 p-2.5 font-sans text-[11px] text-slate-900 bg-white outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-gray-800 dark:bg-slate-950 dark:text-white"
                      rows={3}
                    />
                    <button
                      onClick={handleAddNote}
                      className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      إضافة ملاحظة
                    </button>
                  </div>
                </div>

                {/* 4. Attachments images */}
                <div className="space-y-3 border-t border-gray-100 dark:border-gray-800 pt-4">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 border-r-2 border-emerald-500 pr-2">المرفقات والوثائق المرفوعة (Google Drive)</h4>
                  
                  {selectedApp.folderLink && (
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 rounded-xl p-3 flex items-center justify-between text-right">
                      <div className="flex items-center gap-2">
                        <Folder className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <span className="block text-xs font-bold text-slate-800 dark:text-gray-200">مجلد معاملة المواطن على Google Drive</span>
                          <span className="block text-[10px] text-gray-500 font-mono">{selectedApp.id}</span>
                        </div>
                      </div>
                      <a 
                        href={selectedApp.folderLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-3 py-1.5 font-sans text-[11px] font-bold shadow-sm transition-colors cursor-pointer"
                      >
                        <span>فتح المجلد</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-2 gap-2.5">
                    {Object.entries(selectedApp.images).map(([key, value]) => {
                      if (!value) return null;
                      
                      const labels: Record<string, string> = {
                        husbandPhoto: 'صورة الزوج الشخصية',
                        wifePhoto: 'صورة الزوجة الشخصية',
                        husbandIdFront: 'هوية الزوج (أمام)',
                        husbandIdBack: 'هوية الزوج (خلف)',
                        residenceFront: 'بطاقة السكن (أمام)',
                        residenceBack: 'بطاقة السكن (خلف)',
                        wifeIdFront: 'هوية الزوجة (أمام)',
                        wifeIdBack: 'هوية الزوجة (خلف)'
                      };

                      return (
                        <div 
                          key={key} 
                          className="relative group rounded-xl border border-gray-150 p-2 text-center bg-slate-50 dark:border-gray-800 dark:bg-gray-950/40 cursor-pointer hover:border-emerald-500 transition-colors"
                          onClick={() => setZoomImage(value)}
                        >
                          <img 
                            src={value} 
                            alt={labels[key] || key} 
                            referrerPolicy="no-referrer"
                            className="aspect-video w-full rounded-lg object-cover border border-gray-200 dark:border-gray-850"
                          />
                          <span className="block text-[10px] font-bold text-slate-700 dark:text-gray-300 mt-1.5 line-clamp-1">{labels[key] || key}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Logs history */}
                <div className="space-y-3 border-t border-gray-100 dark:border-gray-800 pt-4">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 border-r-2 border-emerald-500 pr-2">سجل حركات المعاملة وتتبع التدقيق</h4>
                  <div className="space-y-2.5">
                    {selectedApp.logs.map((log, i) => (
                      <div key={i} className="text-[10px] bg-slate-50/55 dark:bg-slate-950/20 p-2.5 rounded-lg border border-gray-100 dark:border-gray-850 space-y-1">
                        <div className="flex justify-between text-gray-450">
                          <span className="font-bold text-slate-700 dark:text-gray-300">{log.modifier}</span>
                          <span className="font-mono">{log.timestamp}</span>
                        </div>
                        <p className="font-medium text-slate-800 dark:text-gray-200">{log.action}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

      </div>

      {/* CONFIRMATION DIALOG MODAL */}
      {confirmDialog && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center space-y-5">
            <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
              confirmDialog.type === 'APPROVE' 
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' 
                : confirmDialog.type === 'REJECT' 
                  ? 'bg-red-50 text-red-600 dark:bg-red-950/30' 
                  : 'bg-amber-50 text-amber-600 dark:bg-amber-950/30'
            }`}>
              {confirmDialog.type === 'APPROVE' ? <Check className="h-6 w-6" /> : <X className="h-6 w-6" />}
            </div>
            
            <div className="space-y-1.5">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">تأكيد تعديل حالة المعاملة</h3>
              <p className="font-sans text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                هل أنت متأكد من تغيير حالة معاملة المواطن {selectedApp?.husbandName} إلى <strong>"{confirmDialog.statusText}"</strong>؟
              </p>
            </div>

            <div className="flex gap-2.5 pt-1.5">
              <button
                onClick={() => setConfirmDialog(null)}
                className="flex-1 rounded-xl border border-gray-250 bg-white hover:bg-slate-50 py-2.5 font-sans text-xs font-bold text-gray-700 cursor-pointer dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300"
              >
                تراجع وإلغاء
              </button>
              <button
                onClick={handleConfirmStatusChange}
                className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 font-sans text-xs font-bold text-white cursor-pointer"
              >
                تأكيد التعديل
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHANGE OFFICER MODAL */}
      {changeOfficerModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-right space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white border-b pb-2">تعديل الموظف المسؤول</h3>
            
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">اختر موظف أو باحث رعاية جديد:</label>
              <select
                value={selectedNewOfficer}
                onChange={(e) => setSelectedNewOfficer(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 font-sans text-xs outline-hidden dark:border-gray-800 dark:bg-slate-950"
              >
                <option value="">-- غير معين --</option>
                {OFFICERS.map((off, i) => (
                  <option key={i} value={off}>{off}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setChangeOfficerModal(false)}
                className="flex-1 rounded-xl border border-gray-250 bg-white py-2 font-sans text-xs font-bold text-gray-700 cursor-pointer dark:border-gray-800 dark:bg-gray-950"
              >
                إلغاء
              </button>
              <button
                onClick={handleChangeOfficer}
                className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2 font-sans text-xs font-bold text-white cursor-pointer"
              >
                حفظ التعيين
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSIZE ZOOM IMAGE MODAL */}
      {zoomImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-[9999] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setZoomImage(null)}
        >
          <div className="relative max-w-3xl w-full max-h-[85vh] overflow-hidden">
            <img 
              src={zoomImage} 
              alt="المستمسك مقاس كامل" 
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-xl shadow-2xl"
            />
            <div className="absolute top-3 right-3 text-white bg-black/60 px-3 py-1.5 rounded-lg text-xs font-bold">
              اضغط في أي مكان للإغلاق
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
