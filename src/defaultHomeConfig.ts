/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HomepageConfig {
  sectionsOrder: string[];
  sectionsVisibility: Record<string, boolean>;
  hero: {
    title: string;
    subtitle: string;
    description: string;
    image: string;
  };
  about: {
    title: string;
    description1: string;
    description2: string;
    image: string;
    points: string[];
  };
  services: Array<{
    id: string;
    title: string;
    desc: string;
    icon: string;
    color: string;
    visible: boolean;
  }>;
  beneficiaries: Array<{
    id: string;
    title: string;
    desc: string;
    icon: string;
    badge: string;
    visible: boolean;
  }>;
  steps: Array<{
    id: string;
    number: string;
    title: string;
    desc: string;
    icon: string;
    bg: string;
    visible: boolean;
  }>;
  features: Array<{
    id: string;
    title: string;
    desc: string;
    icon: string;
    color: string;
    visible: boolean;
  }>;
  stats: {
    visible: boolean;
    items: Array<{
      id: string;
      number: string;
      title: string;
      icon: string;
      color: string;
      visible: boolean;
    }>;
  };
  news: Array<{
    id: string;
    title: string;
    date: string;
    summary: string;
    badge: string;
    badgeColor: string;
    image: string;
    featured: boolean;
    visible: boolean;
  }>;
  faqs: Array<{
    id: string;
    q: string;
    a: string;
    visible: boolean;
  }>;
}

export const DEFAULT_HOMEPAGE_CONFIG: HomepageConfig = {
  sectionsOrder: ['hero', 'about', 'services', 'beneficiaries', 'steps', 'features', 'stats', 'news', 'faqs'],
  sectionsVisibility: {
    hero: true,
    about: true,
    services: true,
    beneficiaries: true,
    steps: true,
    features: true,
    stats: true,
    news: true,
    faqs: true
  },
  hero: {
    title: 'منصة التقديم الإلكترونية للرعاية الاجتماعية',
    subtitle: 'وزارة العمل والشؤون الاجتماعية',
    description: 'بوابتكم الحكومية الموحدة لتقديم طلبات الرعاية الاجتماعية، والاستعلام المباشر والشفاف عن حالة طلباتكم، وحجز مواعيد إصدار بطاقات الدفع الذكي (كي كارد) بكل سهولة وأمان دون وسطاء.',
    image: ''
  },
  about: {
    title: 'هيئة الحماية الاجتماعية بوزارة العمل والشؤون الاجتماعية',
    description1: 'تُعد هيئة الحماية الاجتماعية إحدى التشكيلات الرسمية الأساسية في وزارة العمل والشؤون الاجتماعية بجمهورية العراق. تضطلع الهيئة بمسؤولية وطنية وقانونية رفيعة المستوى لتقديم برامج وشبكات الحماية الاجتماعية والمنح النقدية المتخصصة للفئات والأسر الأكثر احتياجاً ودون خط الفقر المعتمد.',
    description2: 'تعمل الهيئة جاهدة بموجب القوانين النافذة والتعليمات الرسمية لتأمين حياة كريمة ومستقرة للأسر المتعففة وتسهيل وصول الخدمات والمساعدات الطبية والتعليمية والمالية بنزاهة وشفافية وببحث ميداني موثق.',
    image: '',
    points: [
      'الالتزام بالقوانين النافذة وتطبيق المعايير العادلة لمنح الإعانة.',
      'البحث الميداني والاجتماعي المباشر للتحقق المعيشي الواقعي.',
      'تحقيق النزاهة والربط الرقمي المتقاطع لمنع استغلال المال العام.'
    ]
  },
  services: [
    {
      id: 'srv-1',
      title: 'التقديم على الرعاية الاجتماعية',
      desc: 'بوابة إلكترونية لتسجيل الأسر المستحقة والأفراد المتعففين في قاعدة بيانات هيئة الحماية الاجتماعية للحصول على مبالغ الإعانة المقررة.',
      icon: 'FileSpreadsheet',
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400',
      visible: true
    }
  ],
  beneficiaries: [
    {
      id: 'ben-1',
      title: 'الأسر دون خط الفقر',
      desc: 'العوائل المتعففة التي لا تمتلك أي معيل أو دخل شهري ثابت يضمن عيشها الكريم وفق مسوحات البحث الميداني.',
      icon: 'Users',
      badge: 'الضابط المعيشي',
      visible: true
    },
    {
      id: 'ben-2',
      title: 'الأيتام والقاصرين',
      desc: 'الأطفال دون سن البلوغ ممن فقدوا الأب أو كلا الأبوين وليس لديهم مصدر دخل كافٍ أو راعٍ شرعي مقتدر.',
      icon: 'Sparkles',
      badge: 'الضابط الاجتماعي',
      visible: true
    },
    {
      id: 'ben-3',
      title: 'ذوي الاحتياجات الخاصة',
      desc: 'المواطنون من ذوي الإعاقات الجسدية أو الذهنية التامة أو الجزئية التي تمنعهم من ممارسة العمل أو كسب العيش.',
      icon: 'UserCheck',
      badge: 'التقرير الطبي',
      visible: true
    },
    {
      id: 'ben-4',
      title: 'كبار السن والعجزة',
      desc: 'الرجال الذين بلغوا سن (٦٥) عاماً، والنساء اللواتي بلغن سن (٦٠) عاماً ممن ليس لديهم رواتب تقاعدية أو دخل آخر.',
      icon: 'Clock',
      badge: 'السن القانوني',
      visible: true
    },
    {
      id: 'ben-5',
      title: 'الأرامل والمطلقات',
      desc: 'النساء اللواتي فقدن المعيل بسبب الطلاق أو الوفاة وليس لديهن وظيفة حكومية أو سكن مأجور يؤمن عيشهن.',
      icon: 'ShieldCheck',
      badge: 'الحالة الاجتماعية',
      visible: true
    }
  ],
  steps: [
    {
      id: 'step-1',
      number: '١',
      title: 'تعبئة البيانات الشخصية',
      desc: 'ملء استمارة التقديم ببيانات الهوية الوطنية، تفاصيل السكن، والوضع الاجتماعي والأسري بدقة بالغة.',
      icon: 'ClipboardCheck',
      bg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/35 dark:text-emerald-400',
      visible: true
    },
    {
      id: 'step-2',
      number: '٢',
      title: 'رفع المستمسكات الرسمية',
      desc: 'إرفاق صور واضحة للبطاقة الموحدة، بطاقة السكن، والوثائق الثبوتية الداعمة لحالتك الاجتماعية عبر النظام.',
      icon: 'FileUp',
      bg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/35 dark:text-blue-400',
      visible: true
    },
    {
      id: 'step-3',
      number: '٣',
      title: 'إرسال ومراجعة الطلب',
      desc: 'التحقق النهائي من البيانات المدخلة وتأكيدها، ثم الضغط على زر الإرسال للحصول على رقم معاملة فريد.',
      icon: 'Send',
      bg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/35 dark:text-indigo-400',
      visible: true
    },
    {
      id: 'step-4',
      number: '٤',
      title: 'انتظار المراجعة والبحث الميداني',
      desc: 'تتم مطابقة البيانات رقمياً وتكليف الباحث الاجتماعي بزيارة السكن الفعلي تمهيداً لإشعارك بقرار القبول.',
      icon: 'BellRing',
      bg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/35 dark:text-amber-400',
      visible: true
    }
  ],
  features: [
    {
      id: 'feat-1',
      title: 'سرعة الإنجاز والتدقيق',
      desc: 'معالجة آلية متقدمة تضمن تقليص الفترات الزمنية اللازمة لمطابقة البيانات والتحقق من الاستحقاق الفعلي.',
      icon: 'Zap',
      color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-150/40',
      visible: true
    },
    {
      id: 'feat-2',
      title: 'سهولة الاستخدام والوصول',
      desc: 'واجهات مصممة بعناية لتناسب مختلف الفئات العمرية والاجتماعية مع دعم كامل للتصفح عبر الهاتف الذكي.',
      icon: 'Smartphone',
      color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-150/40',
      visible: true
    },
    {
      id: 'feat-3',
      title: 'متابعة حالة الطلب الفورية',
      desc: 'شفافية كاملة تمكنك من معرفة مستجدات المعاملة وموعد زيارة الباحث الاجتماعي دون الحاجة لزيارة مقراتنا.',
      icon: 'Search',
      color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/20 border-blue-150/40',
      visible: true
    },
    {
      id: 'feat-4',
      title: 'أمن وحماية البيانات الشخصية',
      desc: 'تشفير شامل لبيانات ومعلومات الأسر العراقية لضمان الخصوصية والسرية ومنع التلاعب أو استغلال المعاملات.',
      icon: 'Lock',
      color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-150/40',
      visible: true
    },
    {
      id: 'feat-5',
      title: 'تقليل المراجعات الورقية والبيروقراطية',
      desc: 'الاستغناء عن كثرة المستندات المستنسخة والمراجعات الروتينية الشاقة للدوائر لتوفير وقت وجهد المواطن الكريم.',
      icon: 'FileMinus',
      color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-150/40',
      visible: true
    }
  ],
  stats: {
    visible: true,
    items: []
  },
  news: [],
  faqs: []
};
