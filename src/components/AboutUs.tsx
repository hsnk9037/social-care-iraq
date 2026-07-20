/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Building2, 
  Target, 
  Award, 
  Users2, 
  HeartHandshake, 
  FileText 
} from 'lucide-react';
import { motion } from 'motion/react';

export default function AboutUs() {
  const values = [
    { title: 'العدالة والمساواة', desc: 'توزيع الدعم الحكومي بكل موضوعية ونزاهة للفئات المستحقة حصرًا دون تمييز أو انحياز.', icon: ScaleIcon },
    { title: 'النزاهة والشفافية', desc: 'تطبيق أحدث الأنظمة التقنية للتحقق المتقاطع والمقارنة لمنع التلاعب وضمان نزاهة لوائح الشمول.', icon: Award },
    { title: 'تمكين وسد العوز', desc: 'مساعدة العائلات والأفراد على تأمين متطلباتهم الأساسية ودفعهم نحو الإنتاجية والاستقلال المالي.', icon: HeartHandshake },
    { title: 'التميز والرقمنة', desc: 'تحويل كافة المعاملات الحكومية الورقية المعقدة إلى خدمات رقمية ميسرة للمواطنين وسهلة الوصول.', icon: Building2 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-12 py-8"
      dir="rtl"
    >
      {/* Title Header */}
      <div className="space-y-2 border-b border-gray-100 pb-6 dark:border-gray-800">
        <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          من نحن ورسالتنا
        </h2>
        <p className="font-sans text-sm text-gray-500 dark:text-gray-400">
          تعرّف على الهيكل التنظيمي، الأهداف الوطنية، والمسار الإداري لهيئة الرعاية الاجتماعية.
        </p>
      </div>

      {/* Intro Mission Section */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
        <div className="space-y-4">
          <h3 className="font-display text-xl font-bold text-emerald-700 dark:text-emerald-400">
            هيئة الحماية الاجتماعية في العراق
          </h3>
          <p className="font-sans text-sm leading-relaxed text-gray-600 dark:text-gray-450">
            تأسست هيئة الحماية الاجتماعية كإحدى الركائز السيادية لوزارة العمل والشؤون الاجتماعية، بهدف رسم وتطبيق الخطط والبرامج المعنية برعاية الأسر والأفراد الذين يعانون من وطأة الظروف الاقتصادية الاستثنائية ودون خط الفقر الوطني.
          </p>
          <p className="font-sans text-sm leading-relaxed text-gray-600 dark:text-gray-450">
            نعمل جاهدين وبشكل مستمر على تطوير آلياتنا التنفيذية لتكون مؤتمتة ورقمية بالكامل، تماشياً مع التوجهات العامة لتبسيط الإجراءات الحكومية، ومحاربة البيروقراطية، وإتاحة الخدمات لكل مواطن بكرامة وسرية تامة من منزله.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-6 sm:p-8 space-y-6 dark:border-gray-800 dark:bg-gray-950/20">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white dark:bg-emerald-500">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold text-gray-900 dark:text-white">رؤيتنا الإستراتيجية</h4>
              <p className="mt-1 font-sans text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                بناء مجتمع عراقي متماسك ومحمي اجتماعياً وصحياً ومادياً، يرتكز على شبكة حماية ذكية ومستدامة تلبي الاحتياجات الملحة للطبقات الأكثر ضعفاً وهشاشة، وتحث على التنمية المستدامة.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Values Grid */}
      <div className="space-y-6">
        <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white text-center sm:text-right">
          القيم والمبادئ الأساسية التي نرتكز عليها
        </h3>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((val, idx) => {
            const Icon = val.icon;
            return (
              <div 
                key={idx}
                className="rounded-xl border border-gray-100 bg-white p-5 space-y-3 dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="font-display text-sm font-bold text-gray-900 dark:text-white">
                  {val.title}
                </h4>
                <p className="font-sans text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                  {val.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats/Summary Box */}
      <div className="rounded-2xl bg-emerald-900/10 p-6 sm:p-8 dark:bg-emerald-950/20 text-center space-y-4">
        <h3 className="font-display text-lg font-bold text-emerald-800 dark:text-emerald-400">
          مسيرة مستمرة من الدعم والتمكين الاجتماعي
        </h3>
        <p className="font-sans text-sm leading-relaxed text-emerald-900/90 dark:text-gray-350 max-w-2xl mx-auto">
          نواصل العمل ليل نهار بالتنسيق مع اللجان الفنية والبحثية لزيادة نطاق الحماية الاجتماعية، وتفعيل الروافد الرقمية التي تمنح المواطنين سهولة التسجيل والمتابعة دون مغادرة منازلهم. شكرًا لثقتكم وتفهمكم.
        </p>
      </div>

    </motion.div>
  );
}

// Minimal scale icon placeholder for About us to prevent import errors
function ScaleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m16 16 3-8 3 8c-.87.65-2.24 1-3 1s-2.13-.35-3-1Z" />
      <path d="m2 16 3-8 3 8c-.87.65-2.24 1-3 1s-2.13-.35-3-1Z" />
      <path d="M7 21h10" />
      <path d="M12 3v18" />
      <path d="M3 7h18" />
    </svg>
  );
}
