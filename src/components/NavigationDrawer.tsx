/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AppPage } from '../types';
import { 
  Home, 
  FileSpreadsheet, 
  Search, 
  CreditCard, 
  BookOpen, 
  Building2, 
  PhoneCall, 
  Lock, 
  X,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'motion/react';

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage: AppPage;
  setCurrentPage: (page: AppPage) => void;
}

export default function NavigationDrawer({ isOpen, onClose, currentPage, setCurrentPage }: NavigationDrawerProps) {
  // Load Brand logo and titles from localStorage
  const [logoUrl, setLogoUrl] = useState(() => {
    try {
      return localStorage.getItem('gov_site_logo') || '';
    } catch {
      return '';
    }
  });

  const [siteTitle, setSiteTitle] = useState(() => {
    try {
      return localStorage.getItem('gov_site_title') || 'الرعاية الاجتماعية';
    } catch {
      return 'الرعاية الاجتماعية';
    }
  });

  const [siteSubtitle, setSiteSubtitle] = useState(() => {
    try {
      return localStorage.getItem('gov_site_subtitle') || 'منصة التقديم الإلكترونية الموحدة';
    } catch {
      return 'منصة التقديم الإلكترونية الموحدة';
    }
  });

  // Disable page background scroll when drawer is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const navItems = [
    { id: AppPage.HOME, label: 'الصفحة الرئيسية', icon: Home, emoji: '🏠' },
    { id: AppPage.SOCIAL_CARE, label: 'التقديم على الرعاية الاجتماعية', icon: FileSpreadsheet, emoji: '📋' },
    { id: AppPage.QUERY_STATUS, label: 'الاستعلام عن حالة الطلب', icon: Search, emoji: '🔍' },
    { id: AppPage.QI_CARD, label: 'التقديم على بطاقة كي كارد', icon: CreditCard, emoji: '💳' },
    { id: AppPage.TERMS, label: 'الشروط والتعليمات', icon: BookOpen, emoji: '📖' },
    { id: AppPage.ABOUT, label: 'من نحن', icon: Building2, emoji: '🏢' },
    { id: AppPage.CONTACT, label: 'اتصل بنا', icon: PhoneCall, emoji: '📞' },
  ];

  const handleItemClick = (page: AppPage) => {
    setCurrentPage(page);
    onClose();
  };

  return (
    <>
      {/* 1. Backdrop overlay - completely separated with z-index 9998 */}
      <motion.div
        key="drawer-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 z-[9998] cursor-pointer"
      />

      {/* 2. Drawer Panel - completely opaque, 100vw on mobile, z-index 9999 */}
      <motion.div
        key="drawer-panel"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
        className="fixed top-0 right-0 bottom-0 z-[9999] w-screen sm:w-[450px] bg-white dark:bg-gray-900 flex flex-col h-[100dvh] shadow-2xl border-l border-gray-100 dark:border-gray-800"
        dir="rtl"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <div className="flex items-center gap-3">
            {/* Circular Logo */}
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white p-0.5 shadow-xs dark:border-gray-700 dark:bg-gray-800">
              {logoUrl ? (
                <img 
                  src={logoUrl} 
                  alt="شعار" 
                  referrerPolicy="no-referrer"
                  className="h-full w-full rounded-full object-cover"
                  onError={() => setLogoUrl('')}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-inner dark:from-emerald-500 dark:to-emerald-700">
                  <ShieldCheck className="h-5.5 w-5.5 text-white" />
                </div>
              )}
            </div>

            <div className="text-right">
              <h2 className="font-display text-sm font-bold text-gray-900 dark:text-white leading-tight">
                {siteTitle}
              </h2>
              <p className="font-sans text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                {siteSubtitle}
              </p>
            </div>
          </div>
          
          {/* Close Button inside the Header */}
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-150 bg-white text-gray-500 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-850 dark:text-gray-450 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            aria-label="إغلاق القائمة"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Scrollable Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 font-sans text-sm font-bold transition-all duration-200 cursor-pointer text-right group ${
                  isActive 
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' 
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-350 dark:hover:bg-gray-850 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon className={`h-5 w-5 shrink-0 transition-transform group-hover:scale-105 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400 dark:text-gray-500'}`} />
                  <span>{item.label}</span>
                </div>
                <span className="text-base select-none">{item.emoji}</span>
              </button>
            );
          })}

          {/* Conditional Admin Control Panel Shortcut (Only visible if administrator is authenticated) */}
          {sessionStorage.getItem('active_manager_email') && (
            <>
              {/* Separator line */}
              <div className="py-4 px-2">
                <div className="border-t border-gray-100 dark:border-gray-800 w-full" />
              </div>

              <button
                onClick={() => handleItemClick(AppPage.MANAGER_DASHBOARD)}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 font-sans text-sm font-bold transition-all duration-200 cursor-pointer text-right group ${
                  currentPage === AppPage.MANAGER_DASHBOARD
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' 
                    : 'text-gray-700 hover:bg-emerald-50/50 hover:text-emerald-650 dark:text-gray-350 dark:hover:bg-emerald-950/20 dark:hover:text-emerald-450'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Lock className={`h-5 w-5 shrink-0 transition-transform group-hover:scale-105 ${currentPage === AppPage.MANAGER_DASHBOARD ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400 dark:text-gray-500'}`} />
                  <span>لوحة التحكم الرئيسية</span>
                </div>
                <span className="text-base select-none">🔐</span>
              </button>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-center space-y-1 shrink-0">
          <p className="font-display text-[10px] text-gray-400 dark:text-gray-500">
            وزارة العمل والشؤون الاجتماعية
          </p>
          <p className="font-sans text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            نسخة القائمة: 2.0
          </p>
          <p className="font-sans text-[9px] text-gray-450 dark:text-gray-650">
            بوابة رقمية رسمية آمنة ومحمية © ٢٠٢٦
          </p>
        </div>
      </motion.div>
    </>
  );
}
