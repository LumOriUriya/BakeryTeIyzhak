/* BakeryTeIyzhak: everything brand-specific. Source: the bakery's Instagram (@bakery_telyzhak) and its ordering site
   bakery.telyzhak.co.il, used with the owners' permission. Prices as listed there on 2026-12-10 (ILS, incl. VAT). */
window.BRAND = {
  id: "telyzhak",
  order: "https://bakery.telyzhak.co.il/",
  product: function (id) { return "https://bakery.telyzhak.co.il/product/" + id; },
  /* the client asked for no phone numbers on the site for now (2026-12-17): the numbers stay here, hidden.
     Set showPhones: true to bring back the call and WhatsApp buttons (branch cards + footer). */
  showPhones: false,
  phone: "09-7411110",
  whatsapp: "972549942044",
  whatsappShow: "054-994-2044",
  email: "bakery@telyzhak.co.il",
  instagram: "https://www.instagram.com/bakery_telyzhak/",
  facebook: "https://www.facebook.com/bakerytelyzhak",
  followers: "13K",
  branches: [
    { id: "telyzhak", maps: "הבייקרי של תל יצחק, חומה ומגדל 1, תל יצחק",
      name: { he: "תל יצחק", en: "Tel Yitzhak", ru: "Тель-Ицхак", ar: "تل يتسحاق" },
      address: { he: "חומה ומגדל 1, בכניסה לקיבוץ תל יצחק", en: "1 Homa uMigdal, at the entrance to Kibbutz Tel Yitzhak", ru: "Хома у-Мигдаль 1, у въезда в кибуц Тель-Ицхак", ar: "حوما وميغدال 1، عند مدخل كيبوتس تل يتسحاق" },
      hours: [
        { d: { he: "א׳, ב׳, ג׳, ו׳", en: "Sun, Mon, Tue, Fri", ru: "Вс, Пн, Вт, Пт", ar: "الأحد، الاثنين، الثلاثاء، الجمعة" }, h: "07:00–16:00" },
        { d: { he: "ד׳, ה׳, שבת", en: "Wed, Thu, Sat", ru: "Ср, Чт, Сб", ar: "الأربعاء، الخميس، السبت" }, h: "07:00–17:00" }
      ] },
    { id: "havatzelet", maps: "הבייקרי של תל יצחק חבצלת השרון",
      name: { he: "חבצלת השרון", en: "Havatzelet HaSharon", ru: "Хавацелет ха-Шарон", ar: "حفتسيليت هشارون" },
      address: { he: "מושב חבצלת השרון", en: "Moshav Havatzelet HaSharon", ru: "мошав Хавацелет ха-Шарон", ar: "موشاف حفتسيليت هشارون" },
      hours: [
        { d: { he: "א׳–ה׳", en: "Sun–Thu", ru: "Вс–Чт", ar: "الأحد–الخميس" }, h: "06:00–19:00" },
        { d: { he: "שישי", en: "Friday", ru: "Пятница", ar: "الجمعة" }, h: "06:00–16:00" },
        { d: { he: "שבת", en: "Saturday", ru: "Суббота", ar: "السبت" }, h: "06:00–20:00" }
      ] }
  ]
};

/* The scroll film: one sufganiya after another (their real photos, colour-matched to one backdrop).
   fx = particle recipe in app.js, s = visual scale so every pastry reads the same size, word = the big word behind it. */
window.STORY = [
  { key: "plain", id: "691444824a9c898d6243cb0f", price: 7, s: 1.32, fx: "sugar", tone: "#E2DBD0",
    name: { he: "סופגנייה ריקה קלאסית", en: "Classic plain sufganiya", ru: "Классический пончик без начинки", ar: "سفغانية كلاسيكية سادة" },
    word: { he: "אבקה", en: "SUGAR", ru: "САХАР", ar: "سكر" },
    line: { he: "בצק שמרים אוורירי, טיגון זהוב ושלג של אבקת סוכר.", en: "Airy yeast dough, a golden fry and a snowfall of powdered sugar.", ru: "Воздушное дрожжевое тесто, золотистая обжарка и снег сахарной пудры.", ar: "عجينة خميرة هشة، قلي ذهبي وثلج من السكر الناعم." } },
  { key: "jam", id: "691442fc4a9c898d6243c989", price: 8, s: 1.3, fx: "jam", tone: "#E6D8D0",
    name: { he: "סופגניית ריבת תות קלאסית", en: "Classic strawberry jam", ru: "Классический с клубничным джемом", ar: "سفغانية مربى الفراولة الكلاسيكية" },
    word: { he: "תות", en: "JAM", ru: "ДЖЕМ", ar: "فراولة" },
    line: { he: "הקלאסיקה: ריבת תות בלב רך, כמו שצריך.", en: "The classic: strawberry jam in a soft heart, the way it should be.", ru: "Классика: клубничный джем в мягкой серединке.", ar: "الكلاسيكية: مربى الفراولة في قلب طري، كما يجب." } },
  { key: "halav", id: "6914424a4a9c898d6243c898", price: 8, s: 1.28, fx: "caramel", tone: "#E4D7C8",
    name: { he: "סופגניית ריבת חלב", en: "Dulce de leche", ru: "С варёной сгущёнкой", ar: "سفغانية دولسي دي ليتشي" },
    word: { he: "ריבת חלב", en: "DULCE", ru: "СГУЩЁНКА", ar: "كراميل" },
    line: { he: "ריבת חלב סמיכה מלמעלה ובפנים.", en: "Thick dulce de leche on top and inside.", ru: "Густая варёная сгущёнка сверху и внутри.", ar: "دولسي دي ليتشي كثيف في الأعلى وفي الداخل." } },
  { key: "brulee", id: "691442d74a9c898d6243c984", price: 16, s: 0.98, fx: "brulee", tone: "#E6D9C2",
    name: { he: "סופגניית קרם ברולה", en: "Crème brûlée sufganiya", ru: "Пончик крем-брюле", ar: "سفغانية كريم بروليه" },
    word: { he: "ברולה", en: "BRÛLÉE", ru: "БРЮЛЕ", ar: "بروليه" },
    line: { he: "קרם וניל וקרום סוכר שרוף שנשבר בביס.", en: "Vanilla cream under a burnt-sugar crust that cracks at first bite.", ru: "Ванильный крем под хрустящей карамельной корочкой.", ar: "كريمة فانيليا تحت قشرة سكر محروق تتكسر مع أول قضمة." } },
  { key: "bday", id: "691443844a9c898d6243c9dc", price: 12, s: 1.06, fx: "sprinkles", tone: "#E8DCD3",
    name: { he: "סופגניית יום הולדת", en: "Birthday sufganiya", ru: "Пончик «День рождения»", ar: "سفغانية عيد الميلاد" },
    word: { he: "חגיגה", en: "PARTY", ru: "ПРАЗДНИК", ar: "احتفال" },
    line: { he: "שוקולד, קצפת וסוכריות צבעוניות. כל יום הוא חג.", en: "Chocolate, cream and rainbow sprinkles. Every day is a party.", ru: "Шоколад, крем и цветная посыпка. Каждый день праздник.", ar: "شوكولاتة وكريمة ورشات ملونة. كل يوم عيد." } },
  { key: "pistachio", id: "691441e54a9c898d6243c845", price: 18, s: 1.06, fx: "pistachio", tone: "#DEDCD2",
    name: { he: "סופגניית פיסטוק פטל", en: "Pistachio & raspberry", ru: "Фисташка и малина", ar: "فستق وتوت العليق" },
    word: { he: "פיסטוק", en: "PISTACHIO", ru: "ФИСТАШКА", ar: "فستق" },
    line: { he: "קרם פיסטוק, פטל טרי ופירורי פיסטוק קלוי.", en: "Pistachio cream, fresh raspberries and toasted pistachio crumbs.", ru: "Фисташковый крем, свежая малина и жареная фисташка.", ar: "كريمة فستق، توت عليق طازج وفتات فستق محمص." } },
  { key: "popcorn", id: "6af4238f51b5b6c1ad137c1e", price: 16, s: 1.04, fx: "popcorn", tone: "#E4DCCD",
    name: { he: "סופגניית פופקורן קרמל מלוח", en: "Salted-caramel popcorn", ru: "Попкорн с солёной карамелью", ar: "فشار بالكراميل المملح" },
    word: { he: "קרמל", en: "CARAMEL", ru: "КАРАМЕЛЬ", ar: "كراميل" },
    line: { he: "קרם קרמל מלוח ופופקורן מקורמל מלמעלה.", en: "Salted-caramel cream crowned with caramel popcorn.", ru: "Крем из солёной карамели и карамельный попкорн сверху.", ar: "كريمة كراميل مملح يعلوها فشار مكرمل." } }
];
window.FINALE = { key: "box", id: "691444374a9c898d6243ca78", price: 200,
  name: { he: "מארז מיקס 12 סופגניות ספיישל", en: "Special mix box · 12 sufganiyot", ru: "Специальный набор · 12 пончиков", ar: "علبة مشكلة خاصة · 12 سفغانية" } };

/* curated menu (the full catalogue of 140+ items stays on their ordering site).
   tone = the menu section colour while that category is open (breads cream, sweet pastries honey, savoury olive), rule = its chapter rule */
window.CATS = [
  { id: "bread", tone: "#F6EFE3", rule: "#B08A55", line: { he: "חלות, לחמים, בורקס וקישים.", en: "Challah, loaves, bourekas and quiches.", ru: "Халы, хлеб, бурекасы и киши.", ar: "خبز الحلة، أرغفة، بوريكاس وكيش." }, name: { he: "מאפים ולחמים", en: "Breads & bakes", ru: "Хлеб и выпечка", ar: "مخبوزات وخبز" } },
  { id: "deli", tone: "#EDEFE1", rule: "#5F6E32", line: { he: "ממרחים, סלטים ודגים מעושנים.", en: "Spreads, salads and smoked fish.", ru: "Намазки, салаты и копчёная рыба.", ar: "ممرّحات وسلطات وسمك مدخّن." }, name: { he: "מעדניה וסלטים", en: "Deli & salads", ru: "Деликатесы и салаты", ar: "أطعمة جاهزة وسلطات" } },
  { id: "cheese", tone: "#EFF0DF", rule: "#5F6E32", line: { he: "גבינות, רביולי, ניוקי ומגשי גבינות.", en: "Cheeses, ravioli, gnocchi and cheese platters.", ru: "Сыры, равиоли, ньокки и сырные тарелки.", ar: "أجبان ورافيولي ونيوكي وصواني أجبان." }, name: { he: "גבינות ופסטות", en: "Cheese & pasta", ru: "Сыры и паста", ar: "أجبان ومعكرونة" } },
  { id: "cakes", tone: "#F6E7C9", rule: "#B9791F", line: { he: "עוגות בחיתוך, פאים ובלינצ׳ס.", en: "Cake bars, pies and blintzes.", ru: "Торты, пироги и блинчики.", ar: "كعك وفطائر وبلينتشيس." }, name: { he: "עוגות וקינוחים", en: "Cakes & desserts", ru: "Торты и десерты", ar: "كعك وحلويات" } },
  { id: "cookies", tone: "#F5E5C6", rule: "#B9791F", line: { he: "עוגיות, ביסקוטי, קרקרים וגרנולה.", en: "Cookies, biscotti, crackers and granola.", ru: "Печенье, бискотти, крекеры и гранола.", ar: "بسكويت وبسكوتي وكراكرز وغرانولا." }, name: { he: "עוגיות וקרקרים", en: "Cookies & crackers", ru: "Печенье и крекеры", ar: "بسكويت وكراكرز" } },
  { id: "wine", tone: "#F3E8E6", rule: "#8A4655", line: { he: "יינות מדבר וסנגרייה.", en: "Midbar wines and sangria.", ru: "Вина «Мидбар» и сангрия.", ar: "نبيذ ميدبار وسانغريا." }, name: { he: "משקאות ויין", en: "Drinks & wine", ru: "Напитки и вино", ar: "مشروبات ونبيذ" } },
  { id: "pantry", tone: "#F1ECE2", rule: "#857A66", line: { he: "ממרח פיסטוק, שמן זית, מלח ים וכמהין.", en: "Pistachio spread, olive oil, sea salt and truffle.", ru: "Фисташковая паста, оливковое масло, морская соль и трюфель.", ar: "كريمة فستق، زيت زيتون، ملح بحري وكمأة." }, name: { he: "מוצרי מזווה", en: "Pantry", ru: "Бакалея", ar: "مؤن" } }
];
const P = (cat, id, price, he, en, ru, ar, unit) => ({ cat, id, price, unit: unit || "", name: { he, en, ru, ar } });
window.MENU = [
  P("bread", "646565377a861980910cff80", 20, "חלה", "Challah", "Хала", "خبز الحلة"),
  P("bread", "64655f497a861980910cff27", 27, "לחם דגנים", "Multigrain loaf", "Многозерновой хлеб", "خبز الحبوب"),
  P("bread", "64655f937a861980910cff2e", 27, "לחם זיתים", "Olive loaf", "Хлеб с оливками", "خبز الزيتون"),
  P("bread", "6a843904811a9c030cfa7560", 29, "לחם אגוזים וצימוקים", "Walnut & raisin loaf", "Хлеб с орехами и изюмом", "خبز الجوز والزبيب"),
  P("bread", "69b94018985e3aa0046aa180", 18, "בגט צרפתי", "French baguette", "Французский багет", "باغيت فرنسي"),
  P("bread", "64674b017a861980910d3251", 35, "פוקצ'ה אנטיפסטי", "Antipasti focaccia", "Фокачча с антипасти", "فوكاتشا أنتيباستي"),
  P("bread", "64673add7a861980910d3041", 39, "בורקס לוינסקי", "Levinsky bourekas", "Бурекас «Левински»", "بوريكاس ليفينسكي"),
  P("bread", "69bc6d9d46b082ff0362c9b5", 45, "מארז 3 בורקס פילו גבינה", "3 cheese filo bourekas", "3 бурекаса из фило с сыром", "3 بوريكاس فيلو بالجبن"),
  P("bread", "69bc6c1246b082ff0362c99c", 89, "מארז מיני קיש", "Mini quiche box", "Набор мини-киш", "علبة ميني كيش"),
  P("bread", "6465633e7a861980910cff62", 89, "קיש פטריות", "Mushroom quiche", "Киш с грибами", "كيش الفطر"),
  P("bread", "646561517a861980910cff53", 65, "קובנה", "Kubaneh", "Кубане", "كوبانه"),
  P("bread", "665840afbba41b173822500e", 54, "מארז בורקיטס קפוא", "Frozen bourekitas box", "Замороженные буррекитас", "علبة بوريكيتاس مجمدة"),
  P("deli", "6467371b7a861980910d2fe2", 17, "חמאת עשבי תיבול", "Herb butter", "Масло с травами", "زبدة بالأعشاب"),
  P("deli", "69bbdeece8e0beaeab88efb2", 26, "גבינת שמנת טבעית", "Natural cream cheese", "Натуральный сливочный сыр", "جبنة كريمية طبيعية"),
  P("deli", "64663d477a861980910d15cc", 56, "סלמון מעושן", "Smoked salmon", "Копчёный лосось", "سلمون مدخن"),
  P("deli", "6b100335015bcea26d809a72", 224, "גרבלקס סלמון מעושן + שמנת", "Salmon gravlax & cream", "Гравлакс из лосося со сметаной", "غرافلاكس سلمون مع قشدة", "400g"),
  P("deli", "64655b527a861980910cfe96", 159, "סלט יווני גדול", "Large Greek salad", "Большой греческий салат", "سلطة يونانية كبيرة"),
  P("deli", "69bc252346b082ff03629aef", 159, "סלט לה שוק גדול", "Large market salad", "Большой салат «Ле шук»", "سلطة السوق الكبيرة"),
  P("deli", "665476848b9d3cc0f2c7a53e", 28, "חציל קוסמוי", "Kosmoi aubergine", "Баклажан «Космой»", "باذنجان كوسموي", "250g"),
  P("deli", "646734337a861980910d2f8b", 28, "לאבנה סומק", "Labneh with sumac", "Лабане с сумахом", "لبنة بالسماق"),
  P("cheese", "64663e767a861980910d163e", 25, "מוצרלה פרסקה", "Fresh mozzarella", "Свежая моцарелла", "موتزاريلا طازجة"),
  P("cheese", "64674dbe7a861980910d33e2", 34, "גאודה עיזים צעירה", "Young goat gouda", "Молодая козья гауда", "غاودا ماعز طرية", "220g"),
  P("cheese", "646751d47a861980910d3472", 40, "גבינת אולד אמסטרדם", "Old Amsterdam cheese", "Сыр Old Amsterdam", "جبنة أولد أمستردام", "220g"),
  P("cheese", "6a05818a84c7e59065c1f0c9", 48, "רביולי גבינות", "Cheese ravioli", "Равиоли с сыром", "رافيولي بالأجبان", "400g"),
  P("cheese", "6a05843884c7e59065c1f241", 59, "ארנצ'יני פטריות", "Mushroom arancini", "Аранчини с грибами", "أرانشيني بالفطر"),
  P("cheese", "6a0583f684c7e59065c1f23a", 35, "ניוקי", "Gnocchi", "Ньокки", "نيوكي"),
  P("cheese", "64673a5a7a861980910d303a", 220, "מגש גבינות גדול", "Large cheese platter", "Большое сырное ассорти", "صينية أجبان كبيرة"),
  P("cakes", "6465e9757a861980910d0c0d", 56, "קראנץ שוקולד", "Chocolate crunch", "Шоколадный кранч", "كرانش الشوكولاتة"),
  P("cakes", "6465ea7f7a861980910d0c1b", 56, "קראנץ קינמון", "Cinnamon crunch", "Коричный кранч", "كرانش القرفة"),
  P("cakes", "646610ef7a861980910d1025", 65, "פאי מרנג לימון", "Lemon meringue pie", "Лимонный пирог с меренгой", "فطيرة الليمون بالميرينغ"),
  P("cakes", "64662e717a861980910d1319", 65, "פס עוגת גבינה אפויה", "Baked cheesecake bar", "Запечённый чизкейк", "تشيز كيك مخبوز"),
  P("cakes", "646637ed7a861980910d147e", 70, "פס בראוניז", "Brownie bar", "Брауни", "براونيز"),
  P("cakes", "64beda3e2477f42da956ff5c", 65, "עוגת ביסקוויטים פס", "Biscuit cake", "Торт из печенья", "كعكة البسكويت"),
  P("cakes", "646567477a861980910cffc3", 52, "בלינצ'ס מסקרפונה ודובדבני אמרנה", "Mascarpone & amarena blintzes", "Блинчики с маскарпоне и амареной", "بلينتشيس ماسكاربوني وكرز أمارينا", "×5"),
  P("cookies", "66587024bba41b17382278ac", 42, "עוגיות אלפחורס", "Alfajores", "Альфахорес", "ألفاخوريس"),
  P("cookies", "665870cbbba41b17382278ba", 42, "עוגיות מתפוצצות שוקולד", "Chocolate crinkles", "Шоколадное печенье с трещинками", "بسكويت الشوكولاتة المتشقق"),
  P("cookies", "69b5c797985e3aa004680ce5", 42, "עוגיות חמאה צרפתית", "French butter cookies", "Французское масляное печенье", "بسكويت الزبدة الفرنسي"),
  P("cookies", "69b5d6cd985e3aa0046822e3", 42, "עוגיות ביסקוטי שקדים", "Almond biscotti", "Миндальное бискотти", "بسكوتي اللوز"),
  P("cookies", "6a057a0084c7e59065c1e9f6", 39, "קרקר גרעינים ספייסי", "Spicy seed cracker", "Острые крекеры с семечками", "كراكرز البذور الحار"),
  P("cookies", "64b97366a0fc9dc223238f4d", 34, "גרנולה", "Granola", "Гранола", "غرانولا"),
  P("wine", "646749dd7a861980910d3214", 60, "מדבר שרדונה", "Midbar Chardonnay", "Мидбар Шардоне", "ميدبار شاردونيه"),
  P("wine", "646749377a861980910d31ff", 60, "מדבר רוזה", "Midbar Rosé", "Мидбар Розе", "ميدبار روزيه"),
  P("wine", "646751f77a861980910d3479", 60, "מדבר קברנה סובניון", "Midbar Cabernet Sauvignon", "Мидбар Каберне Совиньон", "ميدبار كابيرنيه سوفينيون"),
  P("wine", "6a843cec811a9c030cfa7d6c", 75, "סנגרייה", "Sangria", "Сангрия", "سانغريا"),
  P("pantry", "6a84318f811a9c030cfa709f", 42, "ממרח פיסטוק", "Pistachio spread", "Фисташковая паста", "كريمة الفستق"),
  P("pantry", "6a843eac811a9c030cfa8545", 70, "פח שמן זית", "Olive oil tin", "Оливковое масло в жестянке", "علبة زيت زيتون"),
  P("pantry", "6a8596b7811a9c030cfcad39", 36, "פתיתי מלח ים מלדון", "Maldon sea salt flakes", "Морская соль Maldon", "رقائق ملح مالدون", "250g"),
  P("pantry", "6a8440c8811a9c030cfa85ae", 49, "מחית פטריות כמהין", "Truffle mushroom paste", "Грибная паста с трюфелем", "معجون الفطر بالكمأة")
];

/* img/<path>.jpg. Ordered by colour, warm to cool (red antipasti, orange doughnuts, lemon, golden challah, pink, pink-blue, pale-blue
   mozzarella), shown as square tiles with one centre crop; phones scroll the same strip sideways. The person (ig12) and palm (ig22-patio)
   tiles were dropped from the strip (2026-12-18 upgrade brief); ig13 "LOVE" and ig20 "crunchy sugar" stay out (text baked into the photo). */
window.IG = ["menu/64674b017a861980910d3251", "ig/ig18", "menu/646610ef7a861980910d1025", "menu/646565377a861980910cff80", "ig/ig16", "ig/ig17", "menu/64663e767a861980910d163e"];

/* Films: real 4K 16:9 footage (Pexels / Mixkit free licences, see credits.html), cut into frames:
   Since 2026-12-22 each hold is a plain looping video: film/<id>/loop/h<k>-d.mp4 (landscape), -m.mp4 (portrait, 720 px), posters in film/<id>/poster.
   Chapters: [from, to] = share of the film's scroll. */
window.FILMS = {
  coffee: { accent: "#E0A15E", frames: 265, intro: true,
    title: { he: "ככה נולד קפוצ׳ינו", en: "How a cappuccino is born", ru: "Как рождается капучино", ar: "هكذا يولد الكابتشينو" },
    chapters: [
      { from: 0, to: 0.18, still: 20,
        tag: { he: "נולד *בלחץ*", en: "Born under *pressure*", ru: "Рождён под *давлением*", ar: "وُلد تحت *الضغط*" },
        word: { he: "אספרסו", en: "ESPRESSO", ru: "ЭСПРЕССО", ar: "إسبريسو" },
        name: { he: "אספרסו", en: "Espresso", ru: "Эспрессо", ar: "إسبريسو" },
        line: { he: "שוט טרי יורד מהמכונה, סמיך וזהוב. זה הבסיס של כל כוס.", en: "A fresh shot runs from the machine, thick and golden. The base of every cup.", ru: "Свежий шот стекает из машины, густой и золотистый. Основа каждой чашки.", ar: "جرعة طازجة تنساب من الآلة، كثيفة وذهبية. أساس كل فنجان." } },
      { from: 0.18, to: 0.404, still: 85,
        tag: { he: "מוקצף *בקיטור*", en: "Whipped by *steam*", ru: "Взбит *паром*", ar: "مخفوق *بالبخار*" },
        word: { he: "קצף", en: "FOAM", ru: "ПЕНА", ar: "رغوة" },
        name: { he: "קצף חלב", en: "Steamed milk", ru: "Молочная пена", ar: "رغوة الحليب" },
        line: { he: "הקיטור מקציף את החלב עד שהוא נהיה חם, משיי ומבריק.", en: "Steam turns the milk warm, silky and glossy.", ru: "Пар делает молоко горячим, шелковистым и блестящим.", ar: "يحوّل البخار الحليب إلى دافئ وحريري ولامع." } },
      { from: 0.404, to: 0.8, still: 170,
        tag: { he: "מצויר *ביד*", en: "Drawn by *hand*", ru: "Нарисован *рукой*", ar: "مرسوم *باليد*" },
        word: { he: "ציור", en: "ART", ru: "УЗОР", ar: "رسم" },
        name: { he: "ציור בחלב", en: "Latte art", ru: "Латте-арт", ar: "الرسم بالحليب" },
        line: { he: "מוזגים לאט, מקרוב, והקצף מצייר רוזטה על הקרמה.", en: "A slow, close pour, and the foam draws a rosetta on the crema.", ru: "Медленно и близко льём, и пена рисует розетту на креме.", ar: "صبّ بطيء وقريب، فترسم الرغوة وردة على الكريما." } },
      { from: 0.8, to: 1, still: 255,
        tag: { he: "מוגש *חם*", en: "Served *warm*", ru: "Подан *горячим*", ar: "يُقدَّم *ساخنًا*" },
        word: { he: "קפוצ׳ינו", en: "CAPPUCCINO", ru: "КАПУЧИНО", ar: "كابتشينو" },
        name: { he: "הקפוצ׳ינו מוכן", en: "Your cappuccino", ru: "Ваш капучино", ar: "الكابتشينو جاهز" },
        line: { he: "קצף עשיר, ציור עדין, וריח של בוקר טוב. מחכה לכם בבייקרי.", en: "Rich foam, a delicate pattern, the smell of a good morning. Waiting for you at the bakery.", ru: "Густая пена, нежный узор и запах доброго утра. Ждёт вас в пекарне.", ar: "رغوة غنية ورسم رقيق ورائحة صباح جميل. بانتظاركم في المخبز." } }
    ],
    cta: { href: "#visit", key: "filmVisit" } },
  matcha: { accent: "#A8C66C", frames: 431, single: true, heroZoom: 1.45, heroFocus: 0.56, audio: "film/matcha/sound.m4a", duration: 35.9, intro: true,
    title: { he: "ככה נבנה מנגו מאצ׳ה", en: "How a mango matcha is built", ru: "Как собирается манго-матча", ar: "هكذا يُحضَّر ماتشا المانجو" },
    chapters: [
      { from: 0, to: 0.224, still: 90,
        tag: { he: "מתחיל *בקור*", en: "Born in *ice*", ru: "Рождён во *льду*", ar: "وُلد في *الثلج*" },
        name: { he: "קרח", en: "Ice", ru: "Лёд", ar: "الثلج" },
        line: { he: "כוס שקופה מתמלאת בקוביות קרח, אחת אחרי השנייה.", en: "A clear glass fills with ice cubes, one after another.", ru: "Прозрачный стакан наполняется кубиками льда, один за другим.", ar: "كأس شفافة تمتلئ بمكعبات الثلج، واحدًا تلو الآخر." } },
      { from: 0.224, to: 0.448, still: 187,
        tag: { he: "נצבע *בזהב*", en: "Painted in *gold*", ru: "Окрашен *золотом*", ar: "مصبوغ *بالذهب*" },
        name: { he: "מנגו", en: "Mango", ru: "Манго", ar: "المانجو" },
        line: { he: "מחית מנגו סמיכה יורדת לתחתית ויוצרת שכבה זהובה.", en: "Thick mango purée sinks to the bottom in a golden layer.", ru: "Густое манговое пюре опускается на дно золотым слоем.", ar: "هريس مانجو كثيف ينزل إلى القاع ليصنع طبقة ذهبية." } },
      { from: 0.448, to: 0.672, still: 283,
        tag: { he: "נח *בשכבות*", en: "Laid in *layers*", ru: "Уложен *слоями*", ar: "مرتّب في *طبقات*" },
        name: { he: "חלב", en: "Milk", ru: "Молоко", ar: "الحليب" },
        line: { he: "חלב קר נמזג לאט מעל המנגו, והשכבות נשארות נפרדות.", en: "Cold milk poured slowly over the mango, the layers staying apart.", ru: "Холодное молоко медленно льётся поверх манго, слои не смешиваются.", ar: "حليب بارد يُسكب ببطء فوق المانجو، وتبقى الطبقات منفصلة." } },
      { from: 0.672, to: 0.896, still: 380,
        tag: { he: "מתערבל *בירוק*", en: "Swirled in *green*", ru: "Закручен в *зелёном*", ar: "يدور في *الأخضر*" },
        name: { he: "מאצ׳ה", en: "Matcha", ru: "Матча", ar: "الماتشا" },
        line: { he: "מאצ׳ה ירוקה מוקצפת נשפכת מלמעלה ומתערבלת בחלב.", en: "Whisked green matcha pours in from above and swirls into the milk.", ru: "Взбитая зелёная матча льётся сверху и закручивается в молоке.", ar: "ماتشا خضراء مخفوقة تُسكب من الأعلى وتدور في الحليب." } },
      { from: 0.896, to: 1, still: 428,
        tag: { he: "מוכן *ללגימה*", en: "Ready to *sip*", ru: "Готов к *глотку*", ar: "جاهز *للرشف*" },
        name: { he: "שלוש שכבות", en: "Three layers", ru: "Три слоя", ar: "ثلاث طبقات" },
        line: { he: "מנגו, חלב ומאצ׳ה. מערבבים, ושותים קר.", en: "Mango, milk and matcha. Stir, and drink it cold.", ru: "Манго, молоко и матча. Размешайте и пейте холодным.", ar: "مانجو وحليب وماتشا. حرّكوا واشربوها باردة." } }
    ],
    cta: { href: "#visit", key: "filmVisit" } },
  breakfast: { accent: "#F0A04B", frames: 253, intro: true,
    title: { he: "ככה נראה בוקר בבייקרי", en: "A morning at the bakery", ru: "Утро в пекарне", ar: "صباح في المخبز" },
    chapters: [
      { from: 0, to: 0.2, still: 25,
        tag: { he: "השולחן *נערך*", en: "The table is *set*", ru: "Стол *накрыт*", ar: "المائدة *جاهزة*" },
        name: { he: "השולחן נערך", en: "The table is set", ru: "Стол накрыт", ar: "المائدة جاهزة" },
        line: { he: "סל לחמים טריים, מיץ סחוט ושולחן עץ גדול. ככה מתחיל בוקר טוב.", en: "A basket of fresh bread, squeezed juice and a big wooden table. That's how a good morning starts.", ru: "Корзина свежего хлеба, свежевыжатый сок и большой деревянный стол. Так начинается доброе утро.", ar: "سلة خبز طازج وعصير معصور وطاولة خشبية كبيرة. هكذا يبدأ صباح جميل." } },
      { from: 0.2, to: 0.432, still: 80,
        tag: { he: "יוצא *מהתנור*", en: "Out of the *oven*", ru: "Прямо из *печи*", ar: "خارج من *الفرن*" },
        name: { he: "מהתנור", en: "From the oven", ru: "Из печи", ar: "من الفرن" },
        line: { he: "חמאה, ריבה ומאפה עם אבקת סוכר, ישר מהתנור.", en: "Butter, jam and a sugar-dusted pastry, straight from the oven.", ru: "Масло, варенье и выпечка в сахарной пудре, прямо из печи.", ar: "زبدة ومربى ومعجنات بالسكر الناعم، مباشرة من الفرن." } },
      { from: 0.432, to: 0.645, still: 135,
        tag: { he: "נפרס *טרי*", en: "Sliced *fresh*", ru: "Нарезан *свежим*", ar: "مقطّع *طازجًا*" },
        name: { he: "לחם טרי", en: "Fresh bread", ru: "Свежий хлеб", ar: "خبز طازج" },
        line: { he: "כיכר מחמצת עם קרום פריך, פרוסה עכשיו על קרש העץ.", en: "A sourdough loaf with a crisp crust, sliced just now on the wooden board.", ru: "Буханка на закваске с хрустящей коркой, только что нарезанная на доске.", ar: "رغيف خبز بالعجين المخمّر بقشرة مقرمشة، مقطّع للتو على لوح الخشب." } },
      { from: 0.645, to: 1, still: 225,
        tag: { he: "בוקר *טוב*", en: "Good *morning*", ru: "Доброе *утро*", ar: "صباح *الخير*" },
        name: { he: "בוקר טוב", en: "Good morning", ru: "Доброе утро", ar: "صباح الخير" },
        line: { he: "מיץ תפוזים, פירות ולחם חם. בואו לשבת אצלנו בבוסתן.", en: "Orange juice, fruit and warm bread. Come sit with us in the orchard.", ru: "Апельсиновый сок, фрукты и тёплый хлеб. Приходите посидеть у нас в саду.", ar: "عصير برتقال وفواكه وخبز دافئ. تعالوا اجلسوا عندنا في البستان." } }
    ],
    cta: { href: "#visit", key: "filmVisit" } },
  croissant: { accent: "#E8B04A", frames: 238, intro: true,
    /* frames shown (1-based, inclusive): opens on the shaped croissant (55), skips all the kneading (1-54), the dripping egg-wash brush (77-115),
       the crossfades (116-119, 167-169) and ends on the open layers (207) before the hand covers the frame (208-238). Checked at 390px. */
    keep: [[55, 76], [120, 166], [170, 207]],
    title: { he: "ככה נולד קרואסון", en: "How a croissant is born", ru: "Как рождается круассан", ar: "هكذا يولد الكرواسون" },
    chapters: [
      { from: 0, to: 0.2, still: 57, f0: 55, f1: 60,
        tag: { he: "נולד *מבצק*", en: "Born from *dough*", ru: "Рождён из *теста*", ar: "وُلد من *العجين*" },
        word: { he: "בצק", en: "DOUGH", ru: "ТЕСТО", ar: "عجين" },
        name: { he: "הכול מתחיל בבצק", en: "It all starts with dough", ru: "Всё начинается с теста", ar: "كل شيء يبدأ بالعجين" },
        line: { he: "קמח, חמאה, מים ושמרים, וידיים שלא ממהרות.", en: "Flour, butter, water and yeast, and hands that take their time.", ru: "Мука, масло, вода и дрожжи, и руки, которые не спешат.", ar: "طحين وزبدة وماء وخميرة، وأيدٍ لا تستعجل." } },
      { from: 0.2, to: 0.48, still: 71, f0: 61, f1: 119,
        tag: { he: "מגולגל *ביד*", en: "Rolled by *hand*", ru: "Свёрнут *вручную*", ar: "ملفوف *باليد*" },
        word: { he: "סהר", en: "CRESCENT", ru: "ПОЛУМЕСЯЦ", ar: "هلال" },
        name: { he: "מגלגלים ומברישים", en: "Rolled and brushed", ru: "Скручиваем и смазываем", ar: "لفّ ودهن" },
        line: { he: "משולש בצק מתגלגל לסהר, ומקבל הברשה עדינה בשביל הברק.", en: "A triangle of dough rolls into a crescent and gets a gentle brush for the shine.", ru: "Треугольник теста сворачивается в полумесяц и получает лёгкую смазку для блеска.", ar: "مثلث العجين يُلف على شكل هلال ويُدهن برفق ليلمع." } },
      { from: 0.48, to: 0.7, still: 150, f0: 120, f1: 169,
        tag: { he: "נאפה *לזהב*", en: "Baked to *gold*", ru: "Испечён до *золота*", ar: "مخبوز حتى *الذهب*" },
        word: { he: "זהב", en: "GOLDEN", ru: "ЗОЛОТО", ar: "ذهبي" },
        name: { he: "קרום זהוב", en: "A golden crust", ru: "Золотая корочка", ar: "قشرة ذهبية" },
        line: { he: "התנור עושה את שלו: קרום פריך, מבריק, וריח של חמאה בכל החדר.", en: "The oven does its part: a crisp, glossy crust and the smell of butter everywhere.", ru: "Печь делает своё: хрустящая блестящая корочка и запах масла повсюду.", ar: "يقوم الفرن بدوره: قشرة مقرمشة لامعة ورائحة زبدة في كل مكان." } },
      { from: 0.7, to: 1, still: 202, f0: 170, f1: 207,
        tag: { he: "נשבר *לשכבות*", en: "Broken into *layers*", ru: "Разломан на *слои*", ar: "مكسور إلى *طبقات*" },
        word: { he: "שכבות", en: "LAYERS", ru: "СЛОИ", ar: "طبقات" },
        name: { he: "שוברים ושומעים", en: "Break it and listen", ru: "Разломите и услышите", ar: "اكسره واستمع" },
        line: { he: "בפנים מחכות השכבות. בוויטרינה שלנו: קרואסון חמאה, קרואסון שקדים ופן או שוקולד.", en: "The layers wait inside. In our vitrine: butter croissant, almond croissant and pain au chocolat.", ru: "Внутри ждут слои. На нашей витрине: круассан с маслом, миндальный круассан и пэн-о-шоколя.", ar: "الطبقات تنتظر في الداخل. في واجهتنا: كرواسون بالزبدة، كرواسون باللوز وبان أو شوكولا." } }
    ],
    cta: { href: "https://bakery.telyzhak.co.il/", key: "filmOrder", ext: true } }
};
