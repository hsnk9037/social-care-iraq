/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  CreditCard, 
  CheckCircle, 
  HelpCircle, 
  ShieldCheck, 
  MapPin, 
  Smartphone,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

export default function QiCardApply() {
  const benefits = [
    { title: 'سحب مالي فوري ميسر', desc: 'إمكانية صرف رواتب الرعاية الاجتماعية من أي منفذ مرخص أو صراف آلي منتشر في عموم المحافظات.' },
    { title: 'حماية وحظر التلاعب والابتزاز', desc: 'تضمن البطاقة وصول المخصصات كاملة لصاحب العلاقة مباشرة دون أي استقطاعات غير قانونية.' },
    { title: 'الخصومات والعروض الحكومية', desc: 'التمتع بتسهيلات مصرفية، وخصومات عند الدفع الإلكتروني في المؤسسات والجهات المتعاقدة.' },
    { title: 'دعم التطبيقات الهاتفية', desc: 'متابعة الرصيد والحركات واستلام كشوفات الحساب فورياً عبر تطبيق الهاتف الرسمي.' },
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
          التقديم وإصدار بطاقة كي كارد الرعاية
        </h2>
        <p className="font-sans text-sm text-gray-500 dark:text-gray-400">
          دليل إصدار وحجز موعد استلام بطاقة الدفع الإلكتروني الذكي (كي كارد) للمستحقين الذين ظهرت أسماؤهم في وجبات الشمول.
        </p>
      </div>

      {/* Modern Card Design & Intro Section */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        {/* Qi Card Visual Mock (High Fidelity CSS) */}
        <div className="lg:col-span-5 flex justify-center">
          <motion.div 
            whileHover={{ rotateY: 10, scale: 1.02 }}
            className="relative h-60 w-full max-w-sm rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-800 to-slate-900 p-6 text-white shadow-xl flex flex-col justify-between overflow-hidden"
            style={{ perspective: 1000 }}
          >
            {/* Holographic background reflection effect */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 h-36 w-36 rounded-full bg-emerald-500/10 blur-2xl"></div>
            
            {/* Top row */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-xs font-bold tracking-wider opacity-90">جمهورية العراق</p>
                <p className="font-sans text-[9px] opacity-75">وزارة العمل والشؤون الاجتماعية</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
                <CreditCard className="h-6 w-6 text-emerald-300" />
              </div>
            </div>

            {/* Chip and logo */}
            <div className="flex items-center justify-between">
              {/* Card Chip graphic */}
              <div className="h-9 w-11 rounded-md bg-gradient-to-r from-amber-200 to-amber-400 opacity-80"></div>
              <div className="font-display text-xl font-black italic tracking-wide text-emerald-300">كي كارد</div>
            </div>

            {/* Bottom details */}
            <div className="space-y-1">
              <p className="font-mono text-base tracking-widest text-emerald-100">•••• •••• •••• ٤٣٢١</p>
              <div className="flex justify-between items-end">
                <div>
                  <p className="font-sans text-[8px] opacity-50 uppercase">اسم المستفيد</p>
                  <p className="font-display text-sm font-semibold tracking-wide">الاسم الكامل للمستفيد</p>
                </div>
                <div className="text-left">
                  <p className="font-sans text-[8px] opacity-50">تاريخ الإصدار</p>
                  <p className="font-mono text-xs font-bold text-emerald-300">٢٠٢٦/٠٧</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Intro text next to card */}
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            البطاقة الوطنية الذكية المعتمدة
          </span>
          <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white">
            شريكك المالي لضمان مستحقاتك بكل يسر
          </h3>
          <p className="font-sans text-sm leading-relaxed text-gray-500 dark:text-gray-400">
            تعتبر بطاقة كي كارد الوسيلة الإلكترونية الآمنة والوحيدة المعتمدة من قبل الوزارة لاستلام رواتب الحماية الاجتماعية الشهرية ومكافآت الطلبة والمعونات الطارئة، وتغني المستفيدين عن طوابير المراجعة الورقية والعمولات الزائدة.
          </p>

          <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4.5 dark:border-amber-900/30 dark:bg-amber-950/20">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="font-sans text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                **تنويه**: التقديم وحجز موعد إصدار البطاقة يتطلب أن يكون اسم المواطن مدرجاً مسبقاً في وجبات الشمول المقبولة والمنشورة رسمياً. سيتم إطلاق استمارة حجز مواعيد الإصدار في التحديثات التقنية المقبلة.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Benefits grid */}
      <div className="space-y-6">
        <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          مزايا وفوائد بطاقة كي كارد الذكية للرعاية
        </h3>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {benefits.map((benefit, idx) => (
            <div 
              key={idx}
              className="rounded-xl border border-gray-100 bg-white p-5 space-y-2 dark:border-gray-800 dark:bg-gray-900"
            >
              <h4 className="font-display text-sm font-bold text-gray-900 dark:text-white">
                {benefit.title}
              </h4>
              <p className="font-sans text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                {benefit.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* How to issue guide */}
      <div className="rounded-2xl bg-gray-50 p-6 dark:bg-gray-950/40 space-y-4">
        <h3 className="font-display text-base font-bold text-gray-900 dark:text-white">
          آلية وخطوات إصدار البطاقة
        </h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 font-sans">
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white dark:bg-emerald-500">
              ١
            </div>
            <div>
              <h4 className="font-display text-xs font-bold text-gray-900 dark:text-white">الحصول على كتاب الشمول</h4>
              <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                بعد ظهور اسمك في لوائح الوجبات المقبولة، يتم تزويدك بكتاب رسمي موجه إلى الهيئة لإصدار البطاقة.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white dark:bg-emerald-500">
              ٢
            </div>
            <div>
              <h4 className="font-display text-xs font-bold text-gray-900 dark:text-white">حجز موعد عبر المنصة</h4>
              <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                يتم حجز موعد المراجعة لتجنب الازدحام واختيار أقرب مركز إصدار تابع للوزارة أو مصرف الرافدين.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white dark:bg-emerald-500">
              ٣
            </div>
            <div>
              <h4 className="font-display text-xs font-bold text-gray-900 dark:text-white">التبصيم الإلكتروني والاستلام</h4>
              <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                الحضور للمركز بالموعد المحدد مع المستمسكات، وإجراء التبصيم البايومتري (قزحية العين والبصمة) واستلام البطاقة.
              </p>
            </div>
          </div>
        </div>
      </div>

    </motion.div>
  );
}
