/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { saveNewsItemToSheets, deleteNewsItemFromSheets, logAction } from '../lib/googleSheets';

interface NewsItem {
  id: string;
  rowIndex?: number;
  title: string;
  summary: string;
  content: string;
  image?: string;
  category: string;
  date: string;
  publisher: string;
  status: 'published' | 'hidden' | 'pinned' | 'draft';
  orderIndex: number;
}

interface ActivityLog {
  id: string;
  action: 'add' | 'edit' | 'delete' | 'publish' | 'hide' | 'pin' | 'unpin' | 'draft';
  newsTitle: string;
  timestamp: string;
  details?: string;
}

const CATEGORIES = [
  'أخبار الوزارة',
  'أخبار الرعاية الاجتماعية',
  'تنبيهات',
  'إعلانات',
  'تحديثات النظام',
  'قرارات',
  'تعليمات'
];

export default function NewsManagementTab() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  // Search and Filter State
  const [searchTitle, setSearchTitle] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formSummary, setFormSummary] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formDate, setFormDate] = useState('');
  const [formPublisher, setFormPublisher] = useState('');
  const [formStatus, setFormStatus] = useState<'published' | 'hidden' | 'pinned' | 'draft'>('published');

  // Preview before publish State
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // Drag and drop state
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);

  // Initialize and Sync with LocalStorage
  useEffect(() => {
    // 1. Load News
    const storedNews = localStorage.getItem('gov_news_list');
    let loadedNews: NewsItem[] = [];
    if (storedNews) {
      try {
        loadedNews = JSON.parse(storedNews);
      } catch (e) {
        console.error('Error parsing news list:', e);
      }
    }

    // Fallback/Seed with some default news if empty
    if (loadedNews.length === 0) {
      // Let's load from gov_homepage_config or fallback to DEFAULT
      try {
        const homeConfigStored = localStorage.getItem('gov_homepage_config');
        if (homeConfigStored) {
          const parsed = JSON.parse(homeConfigStored);
          if (parsed.news && parsed.news.length > 0) {
            loadedNews = parsed.news.map((item: any, index: number) => ({
              id: item.id || `news-${Date.now()}-${index}`,
              title: item.title || '',
              summary: item.summary || item.description || '',
              content: item.fullContent || item.summary || '',
              category: item.badge || 'أخبار الرعاية الاجتماعية',
              image: item.image || item.imageSrc || '',
              date: item.date || new Date().toISOString().split('T')[0],
              publisher: 'هيئة الحماية الاجتماعية',
              status: item.visible === false ? 'hidden' : 'published',
              orderIndex: index
            }));
          }
        }
      } catch (err) {
        console.error('Error seeding default news:', err);
      }
    }

    setNews(loadedNews);

    // 2. Load Logs
    const storedLogs = localStorage.getItem('gov_news_activity_logs');
    if (storedLogs) {
      try {
        setActivityLogs(JSON.parse(storedLogs));
      } catch (e) {
        console.error('Error parsing activity logs:', e);
      }
    } else {
      // Seed initial logs
      const initialLogs: ActivityLog[] = [
        {
          id: 'log-seed-1',
          action: 'publish',
          newsTitle: 'المنصة الرقمية للرعاية الاجتماعية',
          timestamp: new Date(Date.now() - 3600000 * 2).toLocaleString('ar-IQ'),
          details: 'تم نشر التوجيهات الأولية بنجاح'
        }
      ];
      setActivityLogs(initialLogs);
      localStorage.setItem('gov_news_activity_logs', JSON.stringify(initialLogs));
    }
  }, []);

  // Save/Sync everything
  const saveAndSync = (updatedNews: NewsItem[], newLogs?: ActivityLog[]) => {
    // Sort so pinned are strictly at the top, followed by normal order index
    const sortedToSave = [...updatedNews].sort((a, b) => {
      if (a.status === 'pinned' && b.status !== 'pinned') return -1;
      if (a.status !== 'pinned' && b.status === 'pinned') return 1;
      return a.orderIndex - b.orderIndex;
    });

    setNews(sortedToSave);
    localStorage.setItem('gov_news_list', JSON.stringify(sortedToSave));

    // Update the homepage config too to ensure instant real-time synchronization on Home page
    try {
      const homeConfigStored = localStorage.getItem('gov_homepage_config');
      let currentConfig: any = {};
      if (homeConfigStored) {
        currentConfig = JSON.parse(homeConfigStored);
      }
      
      // Transform NewsItem structure to Home's structure
      const homeNewsMapped = sortedToSave.map(item => {
        let badgeColor = 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400';
        if (item.category === 'تنبيهات') {
          badgeColor = 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400';
        } else if (item.category === 'إعلانات') {
          badgeColor = 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400';
        } else if (item.category === 'قرارات' || item.category === 'تعليمات') {
          badgeColor = 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400';
        } else if (item.category === 'تحديثات النظام') {
          badgeColor = 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
        } else if (item.category === 'أخبار الوزارة') {
          badgeColor = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400';
        }

        return {
          id: item.id,
          title: item.title,
          summary: item.summary,
          description: item.summary,
          fullContent: item.content,
          badge: item.category,
          badgeColor: badgeColor,
          date: item.date,
          image: item.image,
          imageSrc: item.image,
          publisher: item.publisher,
          visible: item.status !== 'hidden' && item.status !== 'draft',
          isPinned: item.status === 'pinned'
        };
      });

      currentConfig.news = homeNewsMapped;
      localStorage.setItem('gov_homepage_config', JSON.stringify(currentConfig));
      
      // Fire global storage update event so homepage reloads instantly
      window.dispatchEvent(new Event('admin_config_updated'));
      window.dispatchEvent(new Event('storage'));
    } catch (err) {
      console.error('Error syncing news with homepage config:', err);
    }

    // Save Logs if specified
    if (newLogs) {
      setActivityLogs(newLogs);
      localStorage.setItem('gov_news_activity_logs', JSON.stringify(newLogs));
    }
  };

  const addLog = (action: ActivityLog['action'], newsTitle: string, details?: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      action,
      newsTitle,
      timestamp: new Date().toLocaleString('ar-IQ'),
      details
    };
    const updatedLogs = [newLog, ...activityLogs].slice(0, 50); // keep last 50 logs
    return updatedLogs;
  };

  // Image Upload handler (supports PNG, JPG, JPEG, WEBP)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert('نوع الملف غير مدعوم! يرجى اختيار صورة بصيغة PNG أو JPG أو JPEG أو WEBP فقط.');
        return;
      }
      if (file.size > 1.2 * 1024 * 1024) {
        alert('حجم الصورة كبير جداً! يرجى رفع صورة أقل من 1.2 ميغابايت لضمان سرعة التحميل ومراعاة مساحة المتصفح.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Open Modal
  const openModal = (mode: 'add' | 'edit', item?: NewsItem) => {
    setModalMode(mode);
    if (mode === 'edit' && item) {
      setSelectedNewsId(item.id);
      setFormTitle(item.title);
      setFormSummary(item.summary);
      setFormContent(item.content);
      setFormImage(item.image || '');
      setFormCategory(item.category);
      setFormDate(item.date);
      setFormPublisher(item.publisher);
      setFormStatus(item.status);
    } else {
      setSelectedNewsId(null);
      setFormTitle('');
      setFormSummary('');
      setFormContent('');
      setFormImage('');
      setFormCategory(CATEGORIES[0]);
      setFormDate(new Date().toISOString().split('T')[0]);
      setFormPublisher('أ. علي عبد الحسين الحلفي');
      setFormStatus('published');
    }
    setIsModalOpen(true);
  };

  // Save News Item
  const handleSaveNews = async (statusOverride?: 'draft' | 'published') => {
    if (!formTitle.trim() || !formSummary.trim() || !formContent.trim()) {
      alert('يرجى ملء جميع الحقول المطلوبة (العنوان، الوصف، والمحتوى الكامل) لحفظ الخبر.');
      return;
    }

    const finalStatus = statusOverride || formStatus;
    let targetItem: NewsItem;

    if (modalMode === 'add') {
      targetItem = {
        id: `news-${Date.now()}`,
        title: formTitle,
        summary: formSummary,
        content: formContent,
        image: formImage,
        category: formCategory,
        date: formDate,
        publisher: formPublisher || 'هيئة الحماية الاجتماعية',
        status: finalStatus,
        orderIndex: news.length
      };
    } else {
      const existing = news.find(n => n.id === selectedNewsId)!;
      targetItem = {
        ...existing,
        title: formTitle,
        summary: formSummary,
        content: formContent,
        image: formImage,
        category: formCategory,
        date: formDate,
        publisher: formPublisher,
        status: finalStatus
      };
    }

    try {
      const rowIndex = await saveNewsItemToSheets(targetItem);
      targetItem.rowIndex = rowIndex;

      let updatedList: NewsItem[];
      if (modalMode === 'add') {
        updatedList = [targetItem, ...news];
      } else {
        updatedList = news.map(n => n.id === selectedNewsId ? targetItem : n);
      }

      const logActionKey = modalMode === 'add' ? (finalStatus === 'draft' ? 'draft' : 'add') : 'edit';
      const details = modalMode === 'add' 
        ? `تمت إضافة خبر جديد في تصنيف (${formCategory})`
        : `تم تعديل بيانات الخبر بواسطة المدير`;

      const logs = addLog(logActionKey as any, formTitle, details);
      saveAndSync(updatedList, logs);
    } catch (err) {
      alert('حدث خطأ أثناء حفظ الخبر في Google Sheets.');
    }
    setIsModalOpen(false);
  };

  // Toggle visible state directly
  const toggleVisibility = async (item: NewsItem) => {
    const isCurrentlyHidden = item.status === 'hidden';
    const newStatus = isCurrentlyHidden ? 'published' : 'hidden';
    const updatedItem = { ...item, status: newStatus as any };

    try {
      await saveNewsItemToSheets(updatedItem);
      const updated = news.map(n => n.id === item.id ? updatedItem : n);
      const action: ActivityLog['action'] = isCurrentlyHidden ? 'publish' : 'hide';
      const logs = addLog(action, item.title, isCurrentlyHidden ? 'تم إظهار الخبر وتفعيله على الصفحة الرئيسية' : 'تم إخفاء الخبر مؤقتاً من الصفحة الرئيسية');
      
      saveAndSync(updated, logs);
    } catch (err) {
      alert('فشل تحديث الخبر في Google Sheets.');
    }
  };

  // Toggle Pinned status directly
  const togglePinned = async (item: NewsItem) => {
    const isCurrentlyPinned = item.status === 'pinned';
    const newStatus = isCurrentlyPinned ? 'published' : 'pinned';
    const updatedItem = { ...item, status: newStatus as any };

    try {
      await saveNewsItemToSheets(updatedItem);
      const updated = news.map(n => n.id === item.id ? updatedItem : n);
      const action: ActivityLog['action'] = isCurrentlyPinned ? 'unpin' : 'pin';
      const logs = addLog(action, item.title, isCurrentlyPinned ? 'تم إلغاء تثبيت الخبر' : 'تم تثبيت الخبر في أعلى الصفحة الرئيسية');

      saveAndSync(updated, logs);
    } catch (err) {
      alert('فشل تحديث تثبيت الخبر في Google Sheets.');
    }
  };

  // Delete News Item
  const handleDeleteNews = async (item: NewsItem) => {
    if (window.confirm(`هل أنت متأكد من حذف الخبر "${item.title}" نهائياً؟ سيختفي مباشرة من الصفحة الرئيسية.`)) {
      try {
        if (item.rowIndex) {
          await deleteNewsItemFromSheets(item.rowIndex);
        }
        const updated = news.filter(n => n.id !== item.id);
        const logs = addLog('delete', item.title, 'تم حذف الخبر نهائياً من النظام');
        saveAndSync(updated, logs);
      } catch (err) {
        alert('فشل حذف الخبر من Google Sheets.');
      }
    }
  };

  // Native HTML5 Drag and Drop Functions for News Reordering
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedItemIndex === null || draggedItemIndex === index) return;

    const reorderedNews = [...news];
    const draggedItem = reorderedNews[draggedItemIndex];
    reorderedNews.splice(draggedItemIndex, 1);
    reorderedNews.splice(index, 0, draggedItem);

    // Update indexes
    const finalized = reorderedNews.map((item, idx) => ({
      ...item,
      orderIndex: idx
    }));

    setDraggedItemIndex(index);
    setNews(finalized);
  };

  const handleDragEnd = () => {
    setDraggedItemIndex(null);
    saveAndSync(news);
  };

  // Filter and Search processing
  const filteredNews = news.filter(item => {
    const matchTitle = item.title.toLowerCase().includes(searchTitle.toLowerCase()) || 
                       item.summary.toLowerCase().includes(searchTitle.toLowerCase());
    
    const matchCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchDate = !filterDate || item.date === filterDate;
    
    let matchStatus = true;
    if (filterStatus !== 'all') {
      if (filterStatus === 'published') matchStatus = item.status === 'published' || item.status === 'pinned';
      else matchStatus = item.status === filterStatus;
    }

    return matchTitle && matchCategory && matchDate && matchStatus;
  });

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Header and Add Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 dark:border-gray-800 pb-5">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Icons.Megaphone className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            إدارة الأخبار والإعلانات الرسمية
          </h3>
          <p className="font-sans text-xs text-gray-500 dark:text-gray-400">
            يمكنك نشر الإعلانات، التنبيهات، والقرارات الوزارية، وتعديلها أو إعادة ترتيبها لتنعكس فوراً على موقع المواطنين.
          </p>
        </div>
        <button
          onClick={() => openModal('add')}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 px-5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 cursor-pointer transition-all shrink-0"
        >
          <Icons.Plus className="h-4 w-4" />
          <span>إضافة خبر جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Panel: News List with Filters (Col span 8) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Filters Bar */}
          <div className="rounded-2xl border border-gray-150 bg-white p-4 shadow-3xs dark:border-gray-800 dark:bg-gray-900 grid grid-cols-1 sm:grid-cols-4 gap-3.5 items-center">
            
            {/* Title search */}
            <div className="relative">
              <Icons.Search className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="ابحث بالعنوان أو الوصف..."
                value={searchTitle}
                onChange={(e) => setSearchTitle(e.target.value)}
                className="w-full pr-10 pl-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans"
              />
            </div>

            {/* Category filter */}
            <div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans cursor-pointer"
              >
                <option value="all">كل التصنيفات ({CATEGORIES.length})</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Date filter */}
            <div className="relative">
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans cursor-pointer"
              />
            </div>

            {/* Status filter */}
            <div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans cursor-pointer"
              >
                <option value="all">كل الحالات</option>
                <option value="published">منشور</option>
                <option value="hidden">مخفي</option>
                <option value="pinned">مثبت</option>
                <option value="draft">مسودة</option>
              </select>
            </div>

          </div>

          {/* Reordering helper banner */}
          {filteredNews.length > 1 && (
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-150 p-3 dark:bg-gray-950/20 dark:border-gray-850">
              <Icons.Move className="h-4 w-4 text-emerald-600 shrink-0" />
              <p className="font-sans text-[11px] text-gray-500 leading-normal">
                **خاصية ترتيب الأخبار مفعلة**: يمكنك سحب أي خبر من النقاط الست الجانبية وإفلاته لتغيير موقعه وترتيب ظهوره على الصفحة الرئيسية فوراً.
              </p>
            </div>
          )}

          {/* News List Container */}
          <div className="space-y-3">
            {filteredNews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-200 p-12 text-center dark:border-gray-850 bg-white dark:bg-gray-900">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-950 text-gray-400">
                  <Icons.Search className="h-5 w-5" />
                </div>
                <h4 className="font-display text-sm font-bold text-slate-800 dark:text-white">لم يتم العثور على أي أخبار</h4>
                <p className="font-sans text-xs text-gray-400 mt-1">جرّب تغيير كلمات البحث أو الفلاتر المعينة للوصول إلى غايتك.</p>
              </div>
            ) : (
              filteredNews.map((item, idx) => {
                const isPinned = item.status === 'pinned';
                const isHidden = item.status === 'hidden';
                const isDraft = item.status === 'draft';
                const imageSource = item.image;

                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDragEnd={handleDragEnd}
                    className={`flex items-start gap-4 p-4 rounded-2xl border bg-white dark:bg-gray-900 shadow-3xs transition-all duration-250 hover:shadow-xs group cursor-pointer ${
                      isPinned 
                        ? 'border-amber-200 dark:border-amber-950 bg-amber-500/[0.02]' 
                        : isDraft
                        ? 'border-dashed border-gray-300 dark:border-gray-700 opacity-80'
                        : isHidden
                        ? 'border-gray-150 dark:border-gray-850 bg-slate-50/30 opacity-75'
                        : 'border-gray-100 dark:border-gray-850'
                    }`}
                  >
                    
                    {/* Drag Handle Indicator */}
                    <div className="self-center flex h-8 w-6 items-center justify-center text-gray-300 hover:text-gray-500 dark:text-gray-700 dark:hover:text-gray-500 cursor-move shrink-0">
                      <Icons.GripVertical className="h-4 w-4" />
                    </div>

                    {/* Image Preview if available */}
                    {imageSource ? (
                      <div className="h-16 w-24 rounded-lg overflow-hidden border border-gray-100 dark:border-gray-850 shrink-0 self-center">
                        <img 
                          src={imageSource} 
                          alt="" 
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    ) : (
                      <div className="h-16 w-24 rounded-lg bg-gray-50 dark:bg-gray-950 border border-dashed border-gray-200 dark:border-gray-850 flex items-center justify-center text-gray-400 dark:text-gray-600 shrink-0 self-center">
                        <Icons.Image className="h-5 w-5" />
                      </div>
                    )}

                    {/* News Text details - clickable to edit */}
                    <div 
                      onClick={() => openModal('edit', item)}
                      className="flex-1 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          isPinned 
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400' 
                            : isDraft
                            ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            : isHidden
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                        }`}>
                          {item.category}
                        </span>

                        {isPinned && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-600 dark:bg-amber-950/40">
                            <Icons.Pin className="h-2.5 w-2.5 rotate-45" />
                            <span>مثبت</span>
                          </span>
                        )}

                        {isDraft && (
                          <span className="inline-flex items-center rounded-full bg-slate-50 px-2 py-0.5 text-[9px] font-bold text-slate-500 border border-slate-200">
                            مسودة
                          </span>
                        )}

                        {isHidden && (
                          <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-[9px] font-bold text-rose-500 border border-rose-200">
                            مخفي
                          </span>
                        )}

                        <span className="font-sans text-[10px] text-gray-400 flex items-center gap-1 mr-auto">
                          <Icons.Calendar className="h-3 w-3" />
                          {item.date}
                        </span>
                      </div>

                      <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white leading-snug group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {item.title}
                      </h4>
                      <p className="font-sans text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">
                        {item.summary}
                      </p>
                      
                      <div className="font-sans text-[9px] text-gray-400 flex items-center gap-1.5 pt-1">
                        <Icons.User className="h-3 w-3 text-gray-300" />
                        <span>بواسطة: {item.publisher}</span>
                      </div>
                    </div>

                    {/* Quick action buttons */}
                    <div className="flex items-center gap-1 self-center border-r border-gray-100 dark:border-gray-800 pr-3 mr-2 shrink-0">
                      
                      {/* Show/Hide news toggle */}
                      <button
                        onClick={() => toggleVisibility(item)}
                        title={isHidden ? 'إظهار على الصفحة الرئيسية' : 'إخفاء مؤقت'}
                        className={`h-7 w-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                          isHidden 
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/30' 
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-500 dark:bg-gray-800 dark:hover:bg-gray-700'
                        }`}
                      >
                        {isHidden ? <Icons.EyeOff className="h-3.5 w-3.5" /> : <Icons.Eye className="h-3.5 w-3.5" />}
                      </button>

                      {/* Pin News Toggle */}
                      <button
                        onClick={() => togglePinned(item)}
                        title={isPinned ? 'إلغاء التثبيت في الأعلى' : 'تثبيت في أعلى الصفحة'}
                        className={`h-7 w-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                          isPinned 
                            ? 'bg-amber-100 hover:bg-amber-200 text-amber-700 dark:bg-amber-950/40' 
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-400 dark:bg-gray-800 dark:hover:bg-gray-700'
                        }`}
                      >
                        <Icons.Pin className={`h-3.5 w-3.5 ${isPinned ? 'rotate-45' : ''}`} />
                      </button>

                      {/* Edit full details button */}
                      <button
                        onClick={() => openModal('edit', item)}
                        title="تعديل تفصيلي"
                        className="h-7 w-7 flex items-center justify-center rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-500 dark:bg-gray-800 dark:hover:bg-gray-700 cursor-pointer"
                      >
                        <Icons.Edit3 className="h-3.5 w-3.5" />
                      </button>

                      {/* Delete News button */}
                      <button
                        onClick={() => handleDeleteNews(item)}
                        title="حذف نهائي"
                        className="h-7 w-7 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/30 cursor-pointer"
                      >
                        <Icons.Trash2 className="h-3.5 w-3.5" />
                      </button>

                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* Side Panel: Activity Timeline of Operations (Col span 4) */}
        <div className="lg:col-span-4 space-y-4">
          
          <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-3xs dark:border-gray-800 dark:bg-gray-900 space-y-4">
            
            <div className="flex items-center justify-between border-b border-gray-50 pb-3 dark:border-gray-850">
              <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Icons.History className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                سجل نشاط إدارة الأخبار
              </h4>
              <span className="font-sans text-[9px] text-gray-400">آخر 50 عملية</span>
            </div>

            {/* List of activity entries */}
            <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
              {activityLogs.length === 0 ? (
                <p className="font-sans text-[10px] text-gray-400 text-center py-6">لم تسجل أي عمليات بعد.</p>
              ) : (
                activityLogs.map((log) => {
                  let iconElement = <Icons.Info className="h-3.5 w-3.5 text-blue-500" />;
                  let bgClass = 'bg-blue-50 dark:bg-blue-950/20';

                  if (log.action === 'add') {
                    iconElement = <Icons.Plus className="h-3.5 w-3.5 text-emerald-500" />;
                    bgClass = 'bg-emerald-50 dark:bg-emerald-950/20';
                  } else if (log.action === 'edit') {
                    iconElement = <Icons.Edit3 className="h-3.5 w-3.5 text-amber-500" />;
                    bgClass = 'bg-amber-50 dark:bg-amber-950/20';
                  } else if (log.action === 'delete') {
                    iconElement = <Icons.Trash2 className="h-3.5 w-3.5 text-rose-500" />;
                    bgClass = 'bg-rose-50 dark:bg-rose-950/20';
                  } else if (log.action === 'publish') {
                    iconElement = <Icons.Eye className="h-3.5 w-3.5 text-indigo-500" />;
                    bgClass = 'bg-indigo-50 dark:bg-indigo-950/20';
                  } else if (log.action === 'hide') {
                    iconElement = <Icons.EyeOff className="h-3.5 w-3.5 text-slate-500" />;
                    bgClass = 'bg-slate-50 dark:bg-slate-800';
                  } else if (log.action === 'pin') {
                    iconElement = <Icons.Pin className="h-3.5 w-3.5 text-amber-500 rotate-45" />;
                    bgClass = 'bg-amber-50 dark:bg-amber-950/20';
                  } else if (log.action === 'draft') {
                    iconElement = <Icons.FileText className="h-3.5 w-3.5 text-slate-400" />;
                    bgClass = 'bg-slate-50 dark:bg-slate-900';
                  }

                  return (
                    <div key={log.id} className="flex gap-2.5 items-start text-xs font-sans leading-normal">
                      <div className={`h-6.5 w-6.5 flex items-center justify-center rounded-lg shrink-0 ${bgClass}`}>
                        {iconElement}
                      </div>
                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 dark:text-gray-200">
                            {log.action === 'add' ? 'إضافة خبر' :
                             log.action === 'edit' ? 'تعديل خبر' :
                             log.action === 'delete' ? 'حذف خبر' :
                             log.action === 'publish' ? 'نشر وإظهار' :
                             log.action === 'hide' ? 'إخفاء خبر' :
                             log.action === 'pin' ? 'تثبيت خبر' :
                             log.action === 'unpin' ? 'إلغاء التثبيت' : 'حفظ كمسودة'}
                          </span>
                          <span className="text-[8px] text-gray-400">{log.timestamp}</span>
                        </div>
                        <p className="text-[10px] text-gray-600 dark:text-gray-350 font-bold truncate max-w-[190px]">
                          {log.newsTitle}
                        </p>
                        {log.details && (
                          <p className="text-[9px] text-gray-400 font-sans">
                            {log.details}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>

        </div>

      </div>

      {/* FULL ADD/EDIT MODAL WINDOW */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans text-right" dir="rtl">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl rounded-2xl border border-gray-150 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900 overflow-hidden flex flex-col max-h-[90vh]"
            >
              
              {/* Close Button */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-5 left-5 h-8 w-8 flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 text-gray-500 hover:text-slate-900 dark:bg-gray-950 dark:hover:bg-gray-850 cursor-pointer transition-all"
              >
                <Icons.X className="h-4.5 w-4.5" />
              </button>

              {/* Modal Header */}
              <div className="pb-4 border-b border-gray-100 dark:border-gray-800 space-y-1">
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">لوحة إعداد وتحرير الخبر</span>
                <h3 className="font-display text-base font-black text-slate-900 dark:text-white">
                  {modalMode === 'add' ? 'إضافة خبر أو إعلان رسمي جديد' : 'تعديل وتحرير بيانات الخبر الحالي'}
                </h3>
              </div>

              {/* Modal Body Form - scrollable */}
              <div className="flex-1 overflow-y-auto py-5 space-y-4 pr-1 pl-1">
                
                {/* 2 columns layout for Title & Category */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  
                  {/* News Title */}
                  <div className="md:col-span-8 space-y-1.5">
                    <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400">العنوان الرئيسي للخبر <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      placeholder="اكتب العنوان الرئيسي الواضح..."
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans"
                    />
                  </div>

                  {/* Category dropdown */}
                  <div className="md:col-span-4 space-y-1.5">
                    <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400">تصنيف الخبر <span className="text-rose-500">*</span></label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans cursor-pointer"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                </div>

                {/* News Description / Summary (الوصف) */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400">وصف مختصر للخبر (يظهر في بطاقة المعاينة) <span className="text-rose-500">*</span></label>
                  <textarea
                    rows={2}
                    placeholder="اكتب ملخصاً موجزاً ومقنعاً يجذب القارئ..."
                    value={formSummary}
                    onChange={(e) => setFormSummary(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans resize-none"
                  />
                </div>

                {/* Full Content (المحتوى الكامل) */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400">المحتوى الكامل والتفصيلي للخبر <span className="text-rose-500">*</span></label>
                  <textarea
                    rows={5}
                    placeholder="اكتب المحتوى الكامل للخبر مع كافة التفاصيل والقرارات والتعليمات والروابط إن وجدت بالتفصيل..."
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans"
                  />
                </div>

                {/* Metadata: Publisher, Date, and Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* Publisher Name */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400">اسم الناشر / المحرر المسؤول</label>
                    <input
                      type="text"
                      value={formPublisher}
                      onChange={(e) => setFormPublisher(e.target.value)}
                      placeholder="اسم الناشر الرسمي..."
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans"
                    />
                  </div>

                  {/* Publication Date */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400">تاريخ النشر</label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans cursor-pointer"
                    />
                  </div>

                  {/* Status selection */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400">حالة النشر الافتراضية</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans cursor-pointer"
                    >
                      <option value="published">منشور ومفعّل</option>
                      <option value="hidden">مخفي مؤقتاً</option>
                      <option value="pinned">مثبت بأعلى الصفحة الرئيسية</option>
                      <option value="draft">حفظ كمسودة</option>
                    </select>
                  </div>

                </div>

                {/* Image Upload and direct preview (PNG, JPG, JPEG, WEBP) */}
                <div className="space-y-2 border-t border-gray-50 dark:border-gray-800 pt-4">
                  <span className="block text-[11px] font-bold text-gray-500 dark:text-gray-400">إرفاق صورة الخبر (PNG, JPG, JPEG, WEBP)</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    
                    {/* Upload button area */}
                    <div className="md:col-span-7">
                      <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 hover:border-emerald-500 dark:border-gray-800 dark:hover:border-emerald-500 rounded-2xl p-5 bg-slate-50/30 dark:bg-slate-950/20 cursor-pointer transition-all text-center">
                        <Icons.Upload className="h-6 w-6 text-gray-400 mb-2 group-hover:scale-105 transition-transform" />
                        <span className="font-display text-[11px] font-bold text-slate-700 dark:text-gray-300">انقر هنا لاختيار صورة للخبر</span>
                        <span className="font-sans text-[9px] text-gray-400 mt-1">PNG, JPG, JPEG, WEBP (بحد أقصى 1.2 ميغابايت)</span>
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Preview box */}
                    <div className="md:col-span-5 flex flex-col items-center justify-center">
                      {formImage ? (
                        <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-2xs group">
                          <img 
                            src={formImage} 
                            alt="معاينة" 
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            type="button"
                            onClick={() => setFormImage('')}
                            className="absolute top-2 left-2 h-7 w-7 flex items-center justify-center rounded-lg bg-red-650 hover:bg-red-700 text-white shadow-md transition-colors cursor-pointer"
                            title="إزالة الصورة"
                          >
                            <Icons.Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="aspect-video w-full rounded-xl border border-gray-150 bg-gray-50 dark:border-gray-800 dark:bg-gray-950 flex flex-col items-center justify-center text-gray-400 dark:text-gray-600">
                          <Icons.Image className="h-6 w-6 mb-1" />
                          <span className="text-[10px]">لا توجد صورة مرفقة</span>
                        </div>
                      )}
                    </div>

                  </div>

                </div>

              </div>

              {/* Modal Actions Footer */}
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row gap-3 justify-between items-center bg-gray-50/50 dark:bg-gray-950/25 -mx-6 -mb-6 p-6">
                
                {/* Secondary: Preview & Draft */}
                <div className="flex gap-2 w-full sm:w-auto justify-start">
                  
                  {/* Preview Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (!formTitle.trim()) {
                        alert('يرجى كتابة عنوان للخبر أولاً للتمكن من معاينته.');
                        return;
                      }
                      setShowPreviewModal(true);
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-slate-700 px-4 py-2.5 text-xs font-bold transition-colors dark:border-gray-700 dark:text-white dark:hover:bg-gray-850 cursor-pointer"
                  >
                    <Icons.Eye className="h-4 w-4" />
                    <span>معاينة قبل النشر</span>
                  </button>

                  {/* Save as Draft Button */}
                  <button
                    type="button"
                    onClick={() => handleSaveNews('draft')}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 text-xs font-bold transition-all dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-white cursor-pointer"
                  >
                    <Icons.FileText className="h-4 w-4" />
                    <span>حفظ كمسودة</span>
                  </button>

                </div>

                {/* Primary Actions: Save & Cancel */}
                <div className="flex gap-2 w-full sm:w-auto justify-end">
                  
                  {/* Cancel Button */}
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-transparent hover:bg-slate-100 px-5 py-2.5 text-xs font-bold text-slate-600 transition-colors dark:hover:bg-gray-800 dark:text-gray-300 cursor-pointer"
                  >
                    إلغاء
                  </button>

                  {/* Main Save / Publish Button */}
                  <button
                    type="button"
                    onClick={() => handleSaveNews()}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 text-xs font-bold shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
                  >
                    <Icons.Check className="h-4 w-4" />
                    <span>{formStatus === 'draft' ? 'حفظ المسودة' : 'نشر وتعميم الخبر'}</span>
                  </button>

                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* COMPREHENSIVE LIVE CITIZEN PREVIEW MODAL */}
      <AnimatePresence>
        {showPreviewModal && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs font-sans text-right" dir="rtl">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg rounded-3xl border border-gray-150 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900 space-y-5 flex flex-col max-h-[85vh]"
            >
              
              {/* Header */}
              <div className="pb-3 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-amber-600 flex items-center gap-1">
                    <Icons.Sparkles className="h-3.5 w-3.5" />
                    <span>شاشة محاكاة مسبقة قبل النشر للمواطن</span>
                  </span>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">معاينة الخبر على الصفحة الرئيسية</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="h-8 w-8 flex items-center justify-center rounded-lg bg-slate-50 hover:bg-slate-100 text-gray-500 hover:text-slate-900 dark:bg-gray-950 dark:hover:bg-gray-850 cursor-pointer"
                >
                  <Icons.X className="h-4 w-4" />
                </button>
              </div>

              {/* Simulated Card on Website */}
              <div className="flex-1 overflow-y-auto py-3 space-y-4">
                
                <p className="font-sans text-[10px] text-gray-400 text-center border-b pb-2">هكذا سيظهر كارت الخبر في شبكة الأخبار على الصفحة الرئيسية:</p>
                
                <div className="mx-auto max-w-xs rounded-2xl border border-gray-100 bg-white shadow-md dark:border-gray-800 dark:bg-gray-950 overflow-hidden text-right">
                  {formImage && (
                    <div className="aspect-video w-full overflow-hidden">
                      <img 
                        src={formImage} 
                        alt="" 
                        className="h-full w-full object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[8px] font-bold text-emerald-700 dark:bg-emerald-950/40">
                        {formCategory}
                      </span>
                      <span className="font-sans text-[9px] text-gray-400 flex items-center gap-0.5">
                        <Icons.Calendar className="h-3 w-3" />
                        {formDate}
                      </span>
                    </div>
                    <h3 className="font-display text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {formTitle}
                    </h3>
                    <p className="font-sans text-[10px] text-gray-500 leading-relaxed dark:text-gray-400 line-clamp-3">
                      {formSummary}
                    </p>
                    <div className="pt-3 border-t border-gray-50 dark:border-gray-900">
                      <span className="font-sans text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                        <span>اقرأ تفاصيل الخبر الكاملة</span>
                        <Icons.ChevronLeft className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 text-xs font-bold cursor-pointer transition-colors"
                >
                  العودة للتحرير
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
