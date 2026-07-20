/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppPage } from '../types';
import { 
  ShieldCheck, 
  Facebook, 
  Twitter, 
  Youtube, 
  Linkedin, 
  Lock, 
  PhoneCall, 
  Mail, 
  MapPin 
} from 'lucide-react';

interface FooterProps {
  setCurrentPage: (page: AppPage) => void;
}

export default function Footer({ setCurrentPage }: FooterProps) {
  const currentYear = 2026;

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

  const [siteDescription, setSiteDescription] = useState(() => {
    try {
      return localStorage.getItem('gov_site_description') || 'المنصة الرسمية الموحدة لوزارة العمل والشؤون الاجتماعية لتقديم الخدمات والمنح المالية وتسهيل إصدار بطاقات الدفع الذكي (كي كارد).';
    } catch {
      return 'المنصة الرسمية الموحدة لوزارة العمل والشؤون الاجتماعية لتقديم الخدمات والمنح المالية وتسهيل إصدار بطاقات الدفع الذكي (كي كارد).';
    }
  });

  useEffect(() => {
    const handleStorageChange = () => {
      try {
        setLogoUrl(localStorage.getItem('gov_site_logo') || '');
        setSiteTitle(localStorage.getItem('gov_site_title') || 'الرعاية الاجتماعية');
        setSiteDescription(localStorage.getItem('gov_site_description') || 'المنصة الرسمية الموحدة لوزارة العمل والشؤون الاجتماعية لتقديم الخدمات والمنح المالية وتسهيل إصدار بطاقات الدفع الذكي (كي كارد).');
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

  const quickLinks = [
    { label: 'الصفحة الرئيسية', page: AppPage.HOME },
    { label: 'التقديم على الرعاية الاجتماعية', page: AppPage.SOCIAL_CARE },
    { label: 'الاستعلام عن حالة الطلب', page: AppPage.QUERY_STATUS },
    { label: 'التقديم على بطاقة كي كارد', page: AppPage.QI_CARD },
  ];

  const infoLinks = [
    { label: 'الشروط والتعليمات القانونية', page: AppPage.TERMS },
    { label: 'من نحن ورؤيتنا', page: AppPage.ABOUT },
    { label: 'اتصل بقسم الدعم والمساعدة', page: AppPage.CONTACT },
  ];

  return (
    <footer id="app-footer" className="w-full border-t border-gray-100 bg-gray-50 transition-colors duration-300 dark:border-gray-800 dark:bg-gray-950" dir="rtl">
      <div className="w-full px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4 lg:gap-12">
          
          {/* Brand Card */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white p-0.5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                {logoUrl ? (
                  <img 
                    src={logoUrl} 
                    alt="شعار المنصة" 
                    referrerPolicy="no-referrer"
                    className="h-full w-full rounded-md object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-lg bg-emerald-600 text-white dark:bg-emerald-500">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                )}
              </div>
              <span className="font-display text-lg font-bold text-gray-900 dark:text-white">
                {siteTitle}
              </span>
            </div>
            <p className="font-sans text-sm text-gray-500 leading-relaxed dark:text-gray-400">
              {siteDescription}
            </p>
            {/* Social Media Links */}
            <div className="flex items-center gap-3 pt-2">
              <a href="#facebook" className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-emerald-600 dark:hover:bg-gray-800 dark:hover:text-emerald-400">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#twitter" className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-emerald-600 dark:hover:bg-gray-800 dark:hover:text-emerald-400">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="#youtube" className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-emerald-600 dark:hover:bg-gray-800 dark:hover:text-emerald-400">
                <Youtube className="h-4 w-4" />
              </a>
              <a href="#linkedin" className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-emerald-600 dark:hover:bg-gray-800 dark:hover:text-emerald-400">
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-sm font-semibold text-gray-900 uppercase tracking-wider dark:text-white">
              روابط الخدمات السريعة
            </h3>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((link, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => setCurrentPage(link.page)}
                    className="font-sans text-sm text-gray-600 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Information */}
          <div>
            <h3 className="font-display text-sm font-semibold text-gray-900 uppercase tracking-wider dark:text-white">
              المعلومات والتعليمات
            </h3>
            <ul className="mt-4 space-y-2.5">
              {infoLinks.map((link, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => setCurrentPage(link.page)}
                    className="font-sans text-sm text-gray-600 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Institutional Contact Contact Details */}
          <div>
            <h3 className="font-display text-sm font-semibold text-gray-900 uppercase tracking-wider dark:text-white">
              قنوات الاتصال المباشر
            </h3>
            <ul className="mt-4 space-y-3 font-sans text-sm text-gray-600 dark:text-gray-400">
              <li className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>الخط الساخن: 1012 (مجاني)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>info@socialcare.gov.iq</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>بغداد، جمهورية العراق</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 border-t border-gray-200 pt-6 dark:border-gray-800">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="font-sans text-xs text-gray-500 dark:text-gray-400 text-center sm:text-right">
              حقوق النشر © {currentYear} جمهورية العراق - وزارة العمل والشؤون الاجتماعية. جميع الحقوق محفوظة.
            </p>
            
            {/* Subtle lock link to manager login - separate, hidden, secure look */}
            <button
              onClick={() => setCurrentPage(AppPage.MANAGER_LOGIN)}
              className="flex items-center gap-1 font-sans text-xs text-gray-400 hover:text-gray-700 dark:text-gray-600 dark:hover:text-gray-400 transition-colors bg-transparent border-0 cursor-pointer"
              title="بوابة الموظفين والمخولين فقط"
            >
              <Lock className="h-3 w-3" />
              <span>بوابة الكوادر المخولة</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
