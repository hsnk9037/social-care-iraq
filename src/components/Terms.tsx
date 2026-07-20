/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Scale, 
  HelpCircle,
  FileText
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Terms() {
  const [activeTab, setActiveTab] = useState<'eligibility' | 'exclusions' | 'obligations' | 'penalties'>('eligibility');

  const tabs = [
    { id: 'eligibility', label: 'شروط الأهلية العامة', icon: ShieldCheck },
    { id: 'exclusions', label: 'موانع الشمول والاستبعاد', icon: AlertTriangle },
    { id: 'obligations', label: 'التزامات المستفيدين', icon: Scale },
    { id: 'penalties', label: 'العقوبات والمسؤولية القانونية', icon: FileText },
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
      {/* Title */}
      <div className="space-y-2 border-b border-gray-100 pb-6 dark:border-gray-800">
        <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          الشروط والتعليمات القانونية
        </h2>
        <p className="font-sans text-sm text-gray-500 dark:text-gray-400">
          اللوائح والأنظمة المنظمة لقانون الحماية الاجتماعية رقم ١١ لسنة ٢٠١٤ وتعديلاته الرسمية الصادرة عن مجلس الوزراء.
        </p>
      </div>

      {/* Tab controls */}
      <div className="flex flex-wrap gap-2 border-b border-gray-100 pb-2 dark:border-gray-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 font-sans text-xs font-semibold transition-all cursor-pointer ${
                isActive 
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10 dark:bg-emerald-500' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="min-h-80 rounded-2xl border border-gray-100 bg-white p-6 sm:p-8 shadow-xs dark:border-gray-800 dark:bg-gray-900">
        {activeTab === 'eligibility' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="space-y-6"
          >
            <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              المعايير المعتمدة لشمول الأسر والأفراد
            </h3>
            <div className="space-y-4 font-sans text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <p>
                وفقاً للمادة المعتمدة في قانون شبكة الحماية الاجتماعية العراقي، يشترط في مقدم الطلب استيفاء المعايير التالية كلياً للشمول:
              </p>
              <ul className="list-disc list-inside space-y-3 pr-4">
                <li>أن يكون مقدم الطلب حاملاً للجنسية العراقية أو مقيماً إقامة دائمة ومستمرة داخل الأراضي العراقية بصفة قانونية.</li>
                <li>أن يكون مستوى الدخل الكلي الفعلي للأسرة تحت خط الفقر المعتمد رسمياً لدى وزارة التخطيط بالتنسيق مع الصندوق الوطني للرعاية.</li>
                <li>عدم امتلاك رب الأسرة أو أي من أفرادها المعالين مسجلاً باسمهم أي سجل تجاري، شركة، عقار استثماري، أو راتب تقاعدي أو وظيفة حكومية حكومية عامة.</li>
                <li>عدم الاستفادة مسبقاً من أي برامج دعم مالي دوري متقاطع مقدم من وزارة الهجرة والمهجرين أو الصناديق السيادية الأخرى.</li>
              </ul>
              <div className="rounded-xl bg-gray-50 p-4 text-xs text-gray-500 dark:bg-gray-950/40">
                ملاحظة: تعتمد الوزارة آلية استبعاد تلقائية بالتعاون مع مديرية المرور العامة والتسجيل العقاري ومسجل الشركات لمطابقة البيانات بشكل صارم والحد من حالات الاستغلال والتجاوز.
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'exclusions' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="space-y-6"
          >
            <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              أسباب الاستبعاد التلقائي وحظر الأهلية
            </h3>
            <div className="space-y-4 font-sans text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <p>
                يتم رفض الطلب أو إلغاء الشمول القائم تلقائياً في حال تحقق أي من الموانع التالية في سجلات الأسرة:
              </p>
              <ul className="list-disc list-inside space-y-3 pr-4 text-rose-600 dark:text-rose-400">
                <li>وجود قيد وظيفي مستمر للمتقدم أو زوجته في الدوائر الحكومية، القطاع العام، أو العقود الدائمة والمؤقتة.</li>
                <li>تقاضي مقدم الطلب لراتب تقاعدي، أو راتب رعاية آخر مستمر، أو استحقاق مالي دوري من صندوق الضمان الاجتماعي والعمال.</li>
                <li>امتلاك المتقدم لسيارة صالون أو شاحنة أو آلية زراعية/إنتاجية مسجلة باسمه لا يتجاوز عمر تصنيعها الحد المسموح به قانونياً.</li>
                <li>امتلاك عقارات سكنية أو أراضي زراعية بملكيات تجارية تتعدى السكن الأساسي الطبيعي المخصص للأسرة.</li>
                <li>وجود سجل سفر دوري ومستمر للمتقدم خارج البلاد لغايات السياحة أو الاستثمار لا يندرج تحت بند الاستشفاء الطبي الضروري.</li>
              </ul>
            </div>
          </motion.div>
        )}

        {activeTab === 'obligations' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="space-y-6"
          >
            <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Scale className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              مسؤوليات والتزامات مقدم الطلب والمستفيد
            </h3>
            <div className="space-y-4 font-sans text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <p>
                يتحمل المستفيد من مخصصات الرعاية الاجتماعية الالتزامات التالية تحت طائلة المسؤولية:
              </p>
              <ul className="list-disc list-inside space-y-3 pr-4">
                <li>الإبلاغ الفوري عن أي تغيير يطرأ على الحالة الاجتماعية للأسرة (وفاة، زواج، طلاق، استقلال الأبناء) خلال مدة أقصاها ٣٠ يوماً من تاريخ التغيير.</li>
                <li>تحديث البيانات السنوية عبر استمارة "بيان السنوية" التي تطلقها الوزارة لضمان استمرار الصرف وعدم تجميد الكي كارد.</li>
                <li>تسهيل مهمة الباحث الاجتماعي أثناء الزيارة الميدانية للتحقق وتزويده بكافة المستمسكات والأدلة الحقيقية دون إخفاء أي معالم معيشية.</li>
                <li>الإبلاغ فوراً في حال الحصول على عمل دائم أو تحسن مستوى الدخل الفردي للأسرة لتمكين فئات أخرى أكثر استحقاقاً للفرصة.</li>
              </ul>
            </div>
          </motion.div>
        )}

        {activeTab === 'penalties' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="space-y-6"
          >
            <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-red-600 dark:text-red-400" />
              العواقب والتبعات القانونية للمتجاوزين على المال العام
            </h3>
            <div className="space-y-4 font-sans text-sm text-red-700/90 dark:text-red-400 leading-relaxed">
              <p className="font-semibold text-red-800 dark:text-red-300">
                الحماية الاجتماعية هي حق حصري ومقدس للعوائل والأفراد تحت خط الفقر الفعلي. إن التلاعب أو تقديم معلومات زائفة يندرج قانوناً تحت بند التجاوز على المال العام.
              </p>
              <ul className="list-disc list-inside space-y-3 pr-4">
                <li>في حال ثبوت تقديم مستندات مزورة أو إخفاء بيانات دخل وظيفي، يتم قطع الراتب فوراً وحظر المتقدم من التسجيل مجدداً بشكل نهائي.</li>
                <li>إحالة الملف إلى الدوائر القانونية لإقامة دعوى استرداد المبالغ المصروفة بغير وجه حق بشكل تضامني ودفعة واحدة أو بأقساط جبرية مضافاً إليها الغرامات الإدارية.</li>
                <li>تتحمل الجهة أو الفرد المسؤولية الجنائية الكاملة وفق أحكام قانون العقوبات العراقي رقم ١١١ لسنة ١٩٦٩ المعدل بتهمة تضليل السلطات الرسمية والتزوير.</li>
              </ul>
            </div>
          </motion.div>
        )}
      </div>

    </motion.div>
  );
}
