/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppPage } from '../types';
import { 
  Lock, 
  ShieldAlert, 
  ArrowRight, 
  Loader2,
  CheckCircle,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { getAccessToken, googleSignIn } from '../lib/googleAuth';
import { logAction, initializeDatabase } from '../lib/googleSheets';

interface ManagerLoginProps {
  setCurrentPage: (page: AppPage) => void;
}

// Admin Email Whitelist helper
export const getWhitelistedEmails = (): string[] => {
  try {
    const localList = localStorage.getItem('gov_admin_email_whitelist');
    if (localList) {
      return JSON.parse(localList);
    }
  } catch (e) {
    console.error(e);
  }
  return ['hsnk9037@gmail.com', 'admin@example.com'];
};

export default function ManagerLogin({ setCurrentPage }: ManagerLoginProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Auto-redirect if already logged in
  useEffect(() => {
    const activeEmail = sessionStorage.getItem('active_manager_email');
    if (activeEmail) {
      setCurrentPage(AppPage.MANAGER_DASHBOARD);
    }
  }, [setCurrentPage]);

  const handleAdminGoogleLogin = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      // 1. Google Sign-In to get OAuth Access Token
      const res = await googleSignIn();
      if (!res) {
        throw new Error('لم يتم استلام رمز التحقق من Google.');
      }

      // 2. Fetch User Profile to get real email
      const userinfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: {
          'Authorization': `Bearer ${res.accessToken}`
        }
      });

      if (!userinfoRes.ok) {
        throw new Error('فشل في جلب معلومات الملف الشخصي من Google.');
      }

      const profile = await userinfoRes.json();
      const email = profile.email || '';
      const name = profile.name || 'مدير النظام';

      if (!email) {
        throw new Error('لا يمكن استرداد عنوان البريد الإلكتروني الخاص بك.');
      }

      // 3. Match against Whitelist
      const whitelist = getWhitelistedEmails();
      const isAllowed = whitelist.some(e => e.trim().toLowerCase() === email.trim().toLowerCase());

      if (isAllowed) {
        // Success
        sessionStorage.setItem('active_manager_email', email);
        sessionStorage.setItem('active_manager_name', name);
        sessionStorage.setItem('active_manager_role', 'المدير العام');
        
        // Initialize Database structure
        await initializeDatabase();
        
        await logAction(`تسجيل دخول ناجح للمدير العام: ${name} (${email})`, name);
        
        setSuccess(`أهلاً بك حضرة المدير ${name}. تم التحقق بنجاح وجاري تحويلك...`);
        
        setTimeout(() => {
          setCurrentPage(AppPage.MANAGER_DASHBOARD);
        }, 1500);
      } else {
        // Access Denied
        await logAction(`محاولة دخول غير مصرح بها للبريد الإلكتروني: ${email}`, 'زائر غير مصرح');
        setError(`عذراً، البريد الإلكتروني (${email}) غير مسجل في قائمة المدراء المصرح لهم بالدخول (Admin Email Whitelist).`);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ غير متوقع أثناء تسجيل الدخول بالرعاية.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex min-h-[70vh] items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
      dir="rtl"
    >
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-gray-150 bg-white p-6 sm:p-10 shadow-xl dark:border-gray-800 dark:bg-gray-900 text-right">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-650 shadow-md dark:bg-emerald-950/30 dark:text-emerald-400">
            <Lock className="h-7 w-7" />
          </div>
          <div>
            <h2 className="font-display text-xl font-black text-gray-900 dark:text-white sm:text-2xl">
              بوابة المسؤولين الآمنة
            </h2>
            <p className="mt-1 font-sans text-xs text-gray-500 dark:text-gray-400">
              الدخول لمديري المنصة المخولين عبر التحقق الثنائي لحساب Google.
            </p>
          </div>
        </div>

        {/* System Warning banner */}
        <div className="rounded-2xl bg-slate-50 p-4 border border-gray-250/60 dark:bg-gray-950/20 dark:border-gray-850">
          <div className="flex gap-3">
            <ShieldAlert className="h-5 w-5 text-emerald-600 dark:text-emerald-450 shrink-0 mt-0.5" />
            <p className="font-sans text-[11px] leading-relaxed text-gray-700 dark:text-gray-300">
              يرجى العلم أن هذه البوابة مخصصة حصراً لمديري هيئة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية. تخضع كافة العمليات للرقابة والتدقيق الرقمي.
            </p>
          </div>
        </div>

        {/* Notification block */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-red-200 bg-red-50/40 p-4 text-red-700 dark:border-red-900/30 dark:bg-red-950/20 font-sans text-xs leading-relaxed flex gap-2.5 items-start"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <span>{error}</span>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 text-emerald-800 dark:border-emerald-900/30 dark:bg-emerald-950/20 font-sans text-xs leading-relaxed flex gap-2.5 items-start"
          >
            <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{success}</span>
          </motion.div>
        )}

        {/* Action Button */}
        <div className="space-y-4">
          <button
            onClick={handleAdminGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 rounded-2xl bg-emerald-600 px-4 py-4 font-sans text-sm font-bold text-white shadow-lg hover:bg-emerald-700 transition-all active:scale-[0.99] disabled:opacity-70 dark:bg-emerald-550 dark:hover:bg-emerald-605 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Lock className="h-4.5 w-4.5" />
                <span>تسجيل الدخول باستخدام Google</span>
              </>
            )}
          </button>

          <p className="font-sans text-[10px] text-gray-400 dark:text-gray-500 text-center leading-relaxed">
            مستوى الحماية: <strong>مشفّر بروتوكول TLS/OAuth 2.0 المعتمد حكومياً</strong>
          </p>
        </div>

        {/* Back link */}
        <div className="text-center pt-2">
          <button
            onClick={() => setCurrentPage(AppPage.HOME)}
            className="font-sans text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-pointer"
          >
            العودة للرئيسية
          </button>
        </div>

      </div>
    </motion.div>
  );
}
