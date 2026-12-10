export type TranslationKeys = {
  greeting: {
    morning: string;
    afternoon: string;
    evening: string;
    night: string;
  };
  home: {
    thisMonth: string;
    vsLastMonth: string;
    noChange: string;
  };
  tabs: {
    home: string;
    clients: string;
    work: string;
    profile: string;
  };
};

export type LocaleCode =
  | 'en'
  | 'fr'
  | 'es'
  | 'de'
  | 'pt'
  | 'it'
  | 'nl'
  | 'pl'
  | 'ru'
  | 'ja'
  | 'ko'
  | 'zh'
  | 'ar'
  | 'tr'
  | 'hi'
  | 'sv'
  | 'da'
  | 'nb'
  | 'fi'
  | 'cs'
  | 'ro'
  | 'uk'
  | 'he'
  | 'th'
  | 'vi'
  | 'id'
  | 'ms'
  | 'el'
  | 'hu';

const en: TranslationKeys = {
  greeting: {
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
    night: 'Good night',
  },
  home: {
    thisMonth: 'This month',
    vsLastMonth: 'vs last month',
    noChange: 'No change vs last month',
  },
  tabs: {
    home: 'Home',
    clients: 'Clients',
    work: 'Work',
    profile: 'Profile',
  },
};

export const translations: Record<LocaleCode, TranslationKeys> = {
  en,
  fr: {
    greeting: {
      morning: 'Bonjour',
      afternoon: 'Bon après-midi',
      evening: 'Bonsoir',
      night: 'Bonne nuit',
    },
    home: {
      thisMonth: 'Ce mois-ci',
      vsLastMonth: 'vs le mois dernier',
      noChange: 'Aucun changement vs le mois dernier',
    },
    tabs: { home: 'Accueil', clients: 'Clients', work: 'Travail', profile: 'Profil' },
  },
  es: {
    greeting: {
      morning: 'Buenos días',
      afternoon: 'Buenas tardes',
      evening: 'Buenas noches',
      night: 'Buenas noches',
    },
    home: {
      thisMonth: 'Este mes',
      vsLastMonth: 'vs el mes pasado',
      noChange: 'Sin cambios vs el mes pasado',
    },
    tabs: { home: 'Inicio', clients: 'Clientes', work: 'Trabajo', profile: 'Perfil' },
  },
  de: {
    greeting: {
      morning: 'Guten Morgen',
      afternoon: 'Guten Tag',
      evening: 'Guten Abend',
      night: 'Gute Nacht',
    },
    home: {
      thisMonth: 'Diesen Monat',
      vsLastMonth: 'vs letzten Monat',
      noChange: 'Keine Änderung vs letzten Monat',
    },
    tabs: { home: 'Start', clients: 'Kunden', work: 'Arbeit', profile: 'Profil' },
  },
  pt: {
    greeting: {
      morning: 'Bom dia',
      afternoon: 'Boa tarde',
      evening: 'Boa noite',
      night: 'Boa noite',
    },
    home: {
      thisMonth: 'Este mês',
      vsLastMonth: 'vs mês passado',
      noChange: 'Sem alteração vs mês passado',
    },
    tabs: { home: 'Início', clients: 'Clientes', work: 'Trabalho', profile: 'Perfil' },
  },
  it: {
    greeting: {
      morning: 'Buongiorno',
      afternoon: 'Buon pomeriggio',
      evening: 'Buonasera',
      night: 'Buonanotte',
    },
    home: {
      thisMonth: 'Questo mese',
      vsLastMonth: 'vs mese scorso',
      noChange: 'Nessuna variazione vs mese scorso',
    },
    tabs: { home: 'Home', clients: 'Clienti', work: 'Lavoro', profile: 'Profilo' },
  },
  nl: {
    greeting: {
      morning: 'Goedemorgen',
      afternoon: 'Goedemiddag',
      evening: 'Goedenavond',
      night: 'Goedenacht',
    },
    home: {
      thisMonth: 'Deze maand',
      vsLastMonth: 'vs vorige maand',
      noChange: 'Geen verandering vs vorige maand',
    },
    tabs: { home: 'Home', clients: 'Klanten', work: 'Werk', profile: 'Profiel' },
  },
  pl: {
    greeting: {
      morning: 'Dzień dobry',
      afternoon: 'Dzień dobry',
      evening: 'Dobry wieczór',
      night: 'Dobranoc',
    },
    home: {
      thisMonth: 'Ten miesiąc',
      vsLastMonth: 'vs poprzedni miesiąc',
      noChange: 'Bez zmian vs poprzedni miesiąc',
    },
    tabs: { home: 'Start', clients: 'Klienci', work: 'Praca', profile: 'Profil' },
  },
  ru: {
    greeting: {
      morning: 'Доброе утро',
      afternoon: 'Добрый день',
      evening: 'Добрый вечер',
      night: 'Доброй ночи',
    },
    home: {
      thisMonth: 'В этом месяце',
      vsLastMonth: 'к прошлому месяцу',
      noChange: 'Без изменений к прошлому месяцу',
    },
    tabs: { home: 'Главная', clients: 'Клиенты', work: 'Работа', profile: 'Профиль' },
  },
  ja: {
    greeting: {
      morning: 'おはようございます',
      afternoon: 'こんにちは',
      evening: 'こんばんは',
      night: 'おやすみなさい',
    },
    home: {
      thisMonth: '今月',
      vsLastMonth: '先月比',
      noChange: '先月と変わらず',
    },
    tabs: { home: 'ホーム', clients: 'クライアント', work: '仕事', profile: 'プロフィール' },
  },
  ko: {
    greeting: {
      morning: '좋은 아침이에요',
      afternoon: '좋은 오후예요',
      evening: '좋은 저녁이에요',
      night: '안녕히 주무세요',
    },
    home: {
      thisMonth: '이번 달',
      vsLastMonth: '지난달 대비',
      noChange: '지난달과 동일',
    },
    tabs: { home: '홈', clients: '클라이언트', work: '업무', profile: '프로필' },
  },
  zh: {
    greeting: {
      morning: '早上好',
      afternoon: '下午好',
      evening: '晚上好',
      night: '晚安',
    },
    home: {
      thisMonth: '本月',
      vsLastMonth: '较上月',
      noChange: '与上月持平',
    },
    tabs: { home: '首页', clients: '客户', work: '工作', profile: '我的' },
  },
  ar: {
    greeting: {
      morning: 'صباح الخير',
      afternoon: 'مساء الخير',
      evening: 'مساء الخير',
      night: 'تصبح على خير',
    },
    home: {
      thisMonth: 'هذا الشهر',
      vsLastMonth: 'مقارنة بالشهر الماضي',
      noChange: 'لا تغيير مقارنة بالشهر الماضي',
    },
    tabs: { home: 'الرئيسية', clients: 'العملاء', work: 'العمل', profile: 'الملف' },
  },
  tr: {
    greeting: {
      morning: 'Günaydın',
      afternoon: 'İyi günler',
      evening: 'İyi akşamlar',
      night: 'İyi geceler',
    },
    home: {
      thisMonth: 'Bu ay',
      vsLastMonth: 'geçen aya göre',
      noChange: 'Geçen aya göre değişiklik yok',
    },
    tabs: { home: 'Ana sayfa', clients: 'Müşteriler', work: 'İş', profile: 'Profil' },
  },
  hi: {
    greeting: {
      morning: 'सुप्रभात',
      afternoon: 'नमस्ते',
      evening: 'शुभ संध्या',
      night: 'शुभ रात्रि',
    },
    home: {
      thisMonth: 'इस महीने',
      vsLastMonth: 'पिछले महीने की तुलना में',
      noChange: 'पिछले महीने जैसा',
    },
    tabs: { home: 'होम', clients: 'ग्राहक', work: 'काम', profile: 'प्रोफ़ाइल' },
  },
  sv: {
    greeting: {
      morning: 'God morgon',
      afternoon: 'God eftermiddag',
      evening: 'God kväll',
      night: 'God natt',
    },
    home: {
      thisMonth: 'Denna månad',
      vsLastMonth: 'jämfört med förra månaden',
      noChange: 'Oförändrat jämfört med förra månaden',
    },
    tabs: { home: 'Hem', clients: 'Kunder', work: 'Arbete', profile: 'Profil' },
  },
  da: {
    greeting: {
      morning: 'God morgen',
      afternoon: 'God eftermiddag',
      evening: 'God aften',
      night: 'God nat',
    },
    home: {
      thisMonth: 'Denne måned',
      vsLastMonth: 'vs sidste måned',
      noChange: 'Uændret vs sidste måned',
    },
    tabs: { home: 'Hjem', clients: 'Kunder', work: 'Arbejde', profile: 'Profil' },
  },
  nb: {
    greeting: {
      morning: 'God morgen',
      afternoon: 'God ettermiddag',
      evening: 'God kveld',
      night: 'God natt',
    },
    home: {
      thisMonth: 'Denne måneden',
      vsLastMonth: 'vs forrige måned',
      noChange: 'Uendret vs forrige måned',
    },
    tabs: { home: 'Hjem', clients: 'Kunder', work: 'Arbeid', profile: 'Profil' },
  },
  fi: {
    greeting: {
      morning: 'Hyvää huomenta',
      afternoon: 'Hyvää iltapäivää',
      evening: 'Hyvää iltaa',
      night: 'Hyvää yötä',
    },
    home: {
      thisMonth: 'Tässä kuussa',
      vsLastMonth: 'vs viime kuukausi',
      noChange: 'Ei muutosta vs viime kuukausi',
    },
    tabs: { home: 'Koti', clients: 'Asiakkaat', work: 'Työ', profile: 'Profiili' },
  },
  cs: {
    greeting: {
      morning: 'Dobré ráno',
      afternoon: 'Dobré odpoledne',
      evening: 'Dobrý večer',
      night: 'Dobrou noc',
    },
    home: {
      thisMonth: 'Tento měsíc',
      vsLastMonth: 'oproti minulému měsíci',
      noChange: 'Beze změny oproti minulému měsíci',
    },
    tabs: { home: 'Domů', clients: 'Klienti', work: 'Práce', profile: 'Profil' },
  },
  ro: {
    greeting: {
      morning: 'Bună dimineața',
      afternoon: 'Bună ziua',
      evening: 'Bună seara',
      night: 'Noapte bună',
    },
    home: {
      thisMonth: 'Luna aceasta',
      vsLastMonth: 'față de luna trecută',
      noChange: 'Fără schimbare față de luna trecută',
    },
    tabs: { home: 'Acasă', clients: 'Clienți', work: 'Muncă', profile: 'Profil' },
  },
  uk: {
    greeting: {
      morning: 'Доброго ранку',
      afternoon: 'Добрий день',
      evening: 'Добрий вечір',
      night: 'Надобраніч',
    },
    home: {
      thisMonth: 'Цього місяця',
      vsLastMonth: 'до минулого місяця',
      noChange: 'Без змін до минулого місяця',
    },
    tabs: { home: 'Головна', clients: 'Клієнти', work: 'Робота', profile: 'Профіль' },
  },
  he: {
    greeting: {
      morning: 'בוקר טוב',
      afternoon: 'צהריים טובים',
      evening: 'ערב טוב',
      night: 'לילה טוב',
    },
    home: {
      thisMonth: 'החודש',
      vsLastMonth: 'לעומת החודש שעבר',
      noChange: 'ללא שינוי לעומת החודש שעבר',
    },
    tabs: { home: 'בית', clients: 'לקוחות', work: 'עבודה', profile: 'פרופיל' },
  },
  th: {
    greeting: {
      morning: 'สวัสดีตอนเช้า',
      afternoon: 'สวัสดีตอนบ่าย',
      evening: 'สวัสดีตอนเย็น',
      night: 'ราตรีสวัสดิ์',
    },
    home: {
      thisMonth: 'เดือนนี้',
      vsLastMonth: 'เทียบกับเดือนที่แล้ว',
      noChange: 'ไม่เปลี่ยนแปลงเทียบกับเดือนที่แล้ว',
    },
    tabs: { home: 'หน้าแรก', clients: 'ลูกค้า', work: 'งาน', profile: 'โปรไฟล์' },
  },
  vi: {
    greeting: {
      morning: 'Chào buổi sáng',
      afternoon: 'Chào buổi chiều',
      evening: 'Chào buổi tối',
      night: 'Chúc ngủ ngon',
    },
    home: {
      thisMonth: 'Tháng này',
      vsLastMonth: 'so với tháng trước',
      noChange: 'Không đổi so với tháng trước',
    },
    tabs: { home: 'Trang chủ', clients: 'Khách hàng', work: 'Công việc', profile: 'Hồ sơ' },
  },
  id: {
    greeting: {
      morning: 'Selamat pagi',
      afternoon: 'Selamat siang',
      evening: 'Selamat malam',
      night: 'Selamat malam',
    },
    home: {
      thisMonth: 'Bulan ini',
      vsLastMonth: 'vs bulan lalu',
      noChange: 'Tidak berubah vs bulan lalu',
    },
    tabs: { home: 'Beranda', clients: 'Klien', work: 'Kerja', profile: 'Profil' },
  },
  ms: {
    greeting: {
      morning: 'Selamat pagi',
      afternoon: 'Selamat petang',
      evening: 'Selamat malam',
      night: 'Selamat malam',
    },
    home: {
      thisMonth: 'Bulan ini',
      vsLastMonth: 'berbanding bulan lepas',
      noChange: 'Tiada perubahan berbanding bulan lepas',
    },
    tabs: { home: 'Laman utama', clients: 'Pelanggan', work: 'Kerja', profile: 'Profil' },
  },
  el: {
    greeting: {
      morning: 'Καλημέρα',
      afternoon: 'Καλό απόγευμα',
      evening: 'Καλησπέρα',
      night: 'Καληνύχτα',
    },
    home: {
      thisMonth: 'Αυτόν τον μήνα',
      vsLastMonth: 'σε σχέση με τον προηγ. μήνα',
      noChange: 'Χωρίς αλλαγή σε σχέση με τον προηγ. μήνα',
    },
    tabs: { home: 'Αρχική', clients: 'Πελάτες', work: 'Εργασία', profile: 'Προφίλ' },
  },
  hu: {
    greeting: {
      morning: 'Jó reggelt',
      afternoon: 'Jó napot',
      evening: 'Jó estét',
      night: 'Jó éjszakát',
    },
    home: {
      thisMonth: 'Ebben a hónapban',
      vsLastMonth: 'az előző hónaphoz képest',
      noChange: 'Nincs változás az előző hónaphoz képest',
    },
    tabs: { home: 'Kezdőlap', clients: 'Ügyfelek', work: 'Munka', profile: 'Profil' },
  },
};
