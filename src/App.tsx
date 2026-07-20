/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppPage } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './components/Home';
import SocialCareApply from './components/SocialCareApply';
import QueryStatus from './components/QueryStatus';
import QiCardApply from './components/QiCardApply';
import Terms from './components/Terms';
import AboutUs from './components/AboutUs';
import ContactUs from './components/ContactUs';
import ManagerLogin from './components/ManagerLogin';
import ManagerDashboard from './components/ManagerDashboard';
import { ArrowUp } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { getAccessToken } from './lib/googleAuth';
import { syncSheetsToLocal } from './lib/googleSheets';

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>(AppPage.HOME);
  const [isDark, setIsDark] = useState<boolean>(false);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  // Sync Google Sheets on startup if authenticated
  useEffect(() => {
    if (getAccessToken()) {
      syncSheetsToLocal();
    }
  }, []);

  // Load and save session state (2 hours persistence)
  useEffect(() => {
    const SESSION_EXPIRY_MS = 2 * 60 * 60 * 1000; // 2 hours
    const now = Date.now();
    
    const lastActiveStr = localStorage.getItem('user_session_last_active_time');
    const savedPage = localStorage.getItem('user_session_current_page');
    
    if (lastActiveStr && savedPage) {
      const lastActive = parseInt(lastActiveStr, 10);
      if (now - lastActive < SESSION_EXPIRY_MS) {
        // Less than 2 hours: restore session
        setCurrentPage(savedPage as AppPage);
        console.log('Restored user session last page:', savedPage);
      } else {
        // Over 2 hours: clear session and go home
        console.log('Session expired, clearing state');
        localStorage.removeItem('user_session_current_page');
        localStorage.removeItem('user_session_form_data');
        localStorage.removeItem('user_session_images_data');
        localStorage.removeItem('user_session_last_active_time');
        setCurrentPage(AppPage.HOME);
      }
    }
  }, []);

  // Update last active time and current page on change + Enforce Admin Whitelist Gate
  useEffect(() => {
    // Save last page and update interaction timestamp
    localStorage.setItem('user_session_current_page', currentPage);
    localStorage.setItem('user_session_last_active_time', Date.now().toString());

    // Enforce administrative guard
    if (currentPage === AppPage.MANAGER_DASHBOARD) {
      const activeEmail = sessionStorage.getItem('active_manager_email');
      if (!activeEmail) {
        console.warn('Unauthorized attempt to access Admin Panel. Redirecting...');
        setCurrentPage(AppPage.HOME);
      }
    }
  }, [currentPage]);

  // Synchronize dark class on document element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Dynamic visual identity injection (colors, title, favicon)
  useEffect(() => {
    const applyVisualIdentity = () => {
      try {
        const title = localStorage.getItem('gov_site_title') || 'الرعاية الاجتماعية';
        const agencyName = localStorage.getItem('gov_agency_name') || 'جمهورية العراق • وزارة العمل والشؤون الاجتماعية';
        document.title = `${title} - ${agencyName}`;

        const favicon = localStorage.getItem('gov_site_favicon') || '';
        let faviconLink = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
        if (!faviconLink) {
          faviconLink = document.createElement('link');
          faviconLink.rel = 'icon';
          document.head.appendChild(faviconLink);
        }
        if (favicon) {
          faviconLink.href = favicon;
        } else {
          faviconLink.href = '/favicon.ico'; // default fallback
        }

        // Apply primary and secondary colors dynamically to Tailwind variables
        const primaryColor = localStorage.getItem('gov_primary_color') || '#059669';
        const secondaryColor = localStorage.getItem('gov_secondary_color') || '#047857';

        let themeStyle = document.getElementById('dynamic-theme-style');
        if (!themeStyle) {
          themeStyle = document.createElement('style');
          themeStyle.id = 'dynamic-theme-style';
          document.head.appendChild(themeStyle);
        }

        themeStyle.innerHTML = `
          :root {
            --color-emerald-50: ${primaryColor}15 !important;
            --color-emerald-100: ${primaryColor}30 !important;
            --color-emerald-200: ${primaryColor}50 !important;
            --color-emerald-300: ${primaryColor}80 !important;
            --color-emerald-400: ${primaryColor}b0 !important;
            --color-emerald-500: ${primaryColor} !important;
            --color-emerald-600: ${primaryColor} !important;
            --color-emerald-700: ${secondaryColor} !important;
            --color-emerald-800: ${secondaryColor}dd !important;
            --color-emerald-900: ${secondaryColor}bb !important;
            --color-emerald-950: ${secondaryColor}99 !important;
          }
        `;
      } catch (e) {
        console.error(e);
      }
    };

    applyVisualIdentity();
    window.addEventListener('storage', applyVisualIdentity);
    window.addEventListener('admin_config_updated', applyVisualIdentity);
    return () => {
      window.removeEventListener('storage', applyVisualIdentity);
      window.removeEventListener('admin_config_updated', applyVisualIdentity);
    };
  }, []);

  // Monitor scroll height to show/hide back-to-top button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth scroll to top function
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Render the appropriate page based on state
  const renderPage = () => {
    switch (currentPage) {
      case AppPage.HOME:
        return <Home setCurrentPage={setCurrentPage} />;
      case AppPage.SOCIAL_CARE:
        return <SocialCareApply setCurrentPage={setCurrentPage} />;
      case AppPage.QUERY_STATUS:
        return <QueryStatus />;
      case AppPage.QI_CARD:
        return <QiCardApply />;
      case AppPage.TERMS:
        return <Terms />;
      case AppPage.ABOUT:
        return <AboutUs />;
      case AppPage.CONTACT:
        return <ContactUs />;
      case AppPage.MANAGER_LOGIN:
        return <ManagerLogin setCurrentPage={setCurrentPage} />;
      case AppPage.MANAGER_DASHBOARD:
        return <ManagerDashboard setCurrentPage={setCurrentPage} />;
      default:
        return <Home setCurrentPage={setCurrentPage} />;
    }
  };

  // Check if we are inside the manager portal views
  const isManagerPortal = currentPage === AppPage.MANAGER_LOGIN || currentPage === AppPage.MANAGER_DASHBOARD;

  return (
    <div id="app-root-container" className="min-h-screen flex flex-col bg-slate-50/30 text-gray-850 transition-colors duration-300 dark:bg-gray-950 dark:text-gray-100">
      
      {/* Global Header (hidden inside complete Dashboard for full focus, visible elsewhere) */}
      {currentPage !== AppPage.MANAGER_DASHBOARD && (
        <Header 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage} 
          isDark={isDark} 
          setIsDark={setIsDark} 
        />
      )}

      {/* Main Dynamic View wrapper */}
      <main id="app-main-content" className="flex-1 w-full">
        <div className={currentPage === AppPage.MANAGER_DASHBOARD ? "w-full px-2 sm:px-4" : "w-full px-2 sm:px-4 py-2 sm:py-4"}>
          <AnimatePresence mode="wait">
            {renderPage()}
          </AnimatePresence>
        </div>
      </main>

      {/* Global Footer (hidden inside Dashboard for full focus) */}
      {currentPage !== AppPage.MANAGER_DASHBOARD && (
        <Footer setCurrentPage={setCurrentPage} />
      )}

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          id="scroll-to-top-btn"
          onClick={scrollToTop}
          className="fixed bottom-6 left-6 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 cursor-pointer"
          title="العودة إلى الأعلى"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

    </div>
  );
}
