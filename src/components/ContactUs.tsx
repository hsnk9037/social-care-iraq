/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

export default function ContactUs() {
  const contactInfo = [
    { title: 'الخط الساخن المجاني', desc: 'اتصل بنا مباشرة عبر الخط الموحد للاستفسارات السريعة والشكاوى.', detail: '1012', icon: Phone },
    { title: 'البريد الإلكتروني الرسمي', desc: 'للمراسلات العامة، الشراكات المؤسساتية، ورفع الطلبات والشكاوى المعقدة.', detail: 'info@socialcare.gov.iq', icon: Mail },
    { title: 'ساعات العمل الرسمية', desc: 'نستقبل المعاملات الورقية والمراجعين في مباني الهيئة خلال الدوام الحكومي.', detail: 'الأحد - الخميس (٨:٠٠ ص - ٣:٠٠ م)', icon: Clock },
    { title: 'العنوان الجغرافي الرئيسي', desc: 'مقر هيئة الحماية الاجتماعية، وزارة العمل والشؤون الاجتماعية.', detail: 'بغداد، جمهورية العراق', icon: MapPin },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-10 py-8"
      dir="rtl"
    >
      {/* Title Header */}
      <div className="space-y-2 border-b border-gray-100 pb-6 dark:border-gray-800">
        <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          اتصل بنا وقنوات الدعم
        </h2>
        <p className="font-sans text-sm text-gray-500 dark:text-gray-400">
          يسعدنا استقبال استفساراتكم وملاحظاتكم وشكاوكم عبر قنوات التواصل المباشرة والذكية الخاصة بالهيئة.
        </p>
      </div>

      {/* Main Grid Contact channels */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* Left Side Channels (Quick Contact cards) */}
        <div className="lg:col-span-5 space-y-4">
          {contactInfo.map((info, idx) => {
            const Icon = info.icon;
            return (
              <div 
                key={idx}
                className="flex items-start gap-4 rounded-xl border border-gray-100 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display text-sm font-bold text-gray-900 dark:text-white">
                    {info.title}
                  </h4>
                  <p className="font-sans text-xs text-gray-500 dark:text-gray-400">
                    {info.desc}
                  </p>
                  <p className="font-sans text-sm font-semibold text-emerald-600 dark:text-emerald-400 pt-1">
                    {info.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side Channels (Support Contact form design skeleton) */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h3 className="font-display text-base font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-emerald-600" />
              صندوق الاستفسارات الإلكتروني المباشر
            </h3>
            <p className="font-sans text-xs text-gray-400 dark:text-gray-500 mb-6">
              يمكنك كتابة رسالتك وسؤالك هنا للتواصل مع موظفي الدعم والإسناد مباشرة.
            </p>

            {/* Locked Form layout */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-sans text-xs text-gray-500 dark:text-gray-400 mb-1.5">الاسم الكامل</label>
                  <input
                    type="text"
                    disabled
                    placeholder="الاسم الثلاثي"
                    className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 font-sans text-xs text-gray-400 outline-hidden dark:border-gray-850 dark:bg-gray-950/40"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs text-gray-500 dark:text-gray-400 mb-1.5">رقم الهاتف المحمول</label>
                  <input
                    type="text"
                    disabled
                    placeholder="٠٧xxxxxxxxx"
                    className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 font-sans text-xs text-gray-400 outline-hidden dark:border-gray-850 dark:bg-gray-950/40"
                  />
                </div>
              </div>

              <div>
                <label className="block font-sans text-xs text-gray-500 dark:text-gray-400 mb-1.5">موضوع الاستفسار</label>
                <input
                  type="text"
                  disabled
                  placeholder="مثال: الاستعلام عن موعد صدور وجبة جديدة"
                  className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 font-sans text-xs text-gray-400 outline-hidden dark:border-gray-850 dark:bg-gray-950/40"
                />
              </div>

              <div>
                <label className="block font-sans text-xs text-gray-500 dark:text-gray-400 mb-1.5">نص الرسالة أو الاستفسار</label>
                <textarea
                  rows={4}
                  disabled
                  placeholder="اكتب هنا تفاصيل استفسارك بالتفصيل..."
                  className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 font-sans text-xs text-gray-400 outline-hidden dark:border-gray-850 dark:bg-gray-950/40"
                ></textarea>
              </div>

              <button
                disabled
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-200 px-4 py-3.5 font-sans text-xs font-bold text-gray-400 dark:bg-gray-800 dark:text-gray-600"
              >
                <span>إرسال الرسالة</span>
              </button>
            </div>

            {/* Info Badge */}
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-4 dark:border-blue-950/30 dark:bg-blue-950/20">
              <div className="flex gap-2">
                <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <p className="font-sans text-[11px] leading-relaxed text-blue-800 dark:text-blue-300">
                  سيتم تفعيل استلام رسائل الدعم الفني وتوجيهها آلياً لأقسام العمل المختصة فور ربط منظومة الخدمات الرقمية في المرحلة القادمة.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </motion.div>
  );
}
