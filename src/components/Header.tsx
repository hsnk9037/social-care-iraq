/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppPage } from '../types';
import { 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Home, 
  FileSpreadsheet, 
  Search, 
  CreditCard, 
  ShieldCheck, 
  Info, 
  PhoneCall,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import NavigationDrawer from './NavigationDrawer';

interface HeaderProps {
  currentPage: AppPage;
  setCurrentPage: (page: AppPage) => void;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
}

export default function Header({ currentPage, setCurrentPage, isDark, setIsDark }: HeaderProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Load Logo, Title, Subtitle from localStorage to allow seamless admin editing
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

  // Track window scroll to toggle sticky shadow
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Listen for admin changes to dynamically refresh logo or text in the header
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        setLogoUrl(localStorage.getItem('gov_site_logo') || '');
        setSiteTitle(localStorage.getItem('gov_site_title') || 'الرعاية الاجتماعية');
        setSiteSubtitle(localStorage.getItem('gov_site_subtitle') || 'منصة التقديم الإلكترونية الموحدة');
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('admin_config_updated', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('admin_config_updated', handleStorageChange);
    };
  }, []);

  const [logoClicks, setLogoClicks] = useState(0);
  const [logoTimer, setLogoTimer] = useState<any>(null);

  const handleLogoClick = () => {
    // Increment click counter
    const nextClicks = logoClicks + 1;
    setLogoClicks(nextClicks);

    if (logoTimer) clearTimeout(logoTimer);

    // If 5 clicks reached, redirect to login
    if (nextClicks >= 5) {
      setCurrentPage(AppPage.MANAGER_LOGIN);
      setLogoClicks(0);
    } else {
      // Reset clicks after 2.5 seconds of inactivity
      const timer = setTimeout(() => {
        setLogoClicks(0);
      }, 2500);
      setLogoTimer(timer);
    }
  };

  // Check if an authorized manager is logged in
  const [hasActiveAdmin, setHasActiveAdmin] = useState(false);
  useEffect(() => {
    const checkAdmin = () => {
      const activeEmail = sessionStorage.getItem('active_manager_email');
      setHasActiveAdmin(!!activeEmail);
    };
    checkAdmin();
    // Periodically update or listen
    const interval = setInterval(checkAdmin, 1000);
    return () => clearInterval(interval);
  }, []);

  const publicNavItems = [
    { id: AppPage.HOME, label: 'الرئيسية', icon: Home },
    { id: AppPage.SOCIAL_CARE, label: 'تقديم رعاية اجتماعية', icon: FileSpreadsheet },
    { id: AppPage.QUERY_STATUS, label: 'استعلام حالة الطلب', icon: Search },
    { id: AppPage.QI_CARD, label: 'تقديم بطاقة كي كارد', icon: CreditCard },
    { id: AppPage.TERMS, label: 'الشروط والتعليمات', icon: ShieldCheck },
    { id: AppPage.ABOUT, label: 'من نحن', icon: Info },
    { id: AppPage.CONTACT, label: 'اتصل بنا', icon: PhoneCall },
  ];

  // Helper to check if manager pages are active (they should highlight appropriately)
  const isManagerPageActive = currentPage === AppPage.MANAGER_LOGIN || currentPage === AppPage.MANAGER_DASHBOARD;

  return (
    <header 
      id="app-header" 
      className={`sticky top-0 z-50 w-full border-b transition-all duration-300 bg-white/95 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/95 ${
        isScrolled 
          ? 'shadow-md shadow-slate-100/40 dark:shadow-none border-gray-200/60' 
          : 'shadow-xs border-gray-100'
      }`}
    >
      <div className="w-full flex h-20 items-center justify-between px-4 sm:px-6" dir="rtl">
        
        {/* Logo & Brand */}
        <div 
          id="header-brand"
          className="flex cursor-pointer items-center gap-3 group select-none"
          onClick={() => {
            setCurrentPage(AppPage.HOME);
            handleLogoClick();
          }}
        >
          {/* Circular outer frame with smooth hover scale effect */}
          <div className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white p-0.5 shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt="شعار المنصة" 
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-full object-cover"
                onError={() => setLogoUrl('')}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-inner dark:from-emerald-500 dark:to-emerald-700">
                <ShieldCheck className="h-6 w-6 text-white" />
              </div>
            )}
          </div>

          <div className="flex flex-col text-right">
            <h1 className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400">
              {siteTitle}
            </h1>
            <p className="font-sans text-[10px] sm:text-xs text-slate-500 dark:text-gray-400">
              {siteSubtitle}
            </p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav id="desktop-nav" className="hidden lg:flex lg:items-center lg:gap-1">
          {publicNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                }}
                className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 font-sans text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'text-emerald-600 dark:text-emerald-400' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right side utility controls */}
        <div id="header-utilities" className="flex items-center gap-2">
          {/* Theme Toggle Button */}
          <button
            id="theme-toggle-btn"
            onClick={() => setIsDark(!isDark)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-xs transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            title={isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
          >
            {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-slate-700" />}
          </button>

          {/* Conditional Admin Access (Only visible to authenticated managers) */}
          {hasActiveAdmin && (
            <button
              onClick={() => setCurrentPage(AppPage.MANAGER_DASHBOARD)}
              className="hidden sm:flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-600 transition-colors hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:hover:bg-emerald-950/50 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>لوحة التحكم</span>
            </button>
          )}

          {/* Drawer Menu Toggle (Accessible on both phone and computer) */}
          <button
            id="menu-toggle-btn"
            onClick={() => setIsDrawerOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-xs transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 cursor-pointer"
            title="القائمة الجانبية"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Side Drawer Navigation Menu */}
      <AnimatePresence>
        {isDrawerOpen && (
          <NavigationDrawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        )}
      </AnimatePresence>
    </header>
  );
}
