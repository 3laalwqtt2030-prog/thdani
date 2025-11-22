
import { Category } from './types';

export const CATEGORIES: Category[] = [
  // --- 🕌 إسلاميات ودين ---
  { id: 'islamic_general', name: 'ثقافة إسلامية', icon: '🕌', promptKeyword: 'معلومات إسلامية عامة، غزوات، فقه ميسر، صحابة' },
  { id: 'prophets_stories', name: 'قصص الأنبياء', icon: '📜', promptKeyword: 'قصص الأنبياء والرسل والمعجزات والأقوام السابقة' },
  { id: 'quran_knowledge', name: 'القرآن الكريم', icon: '📖', promptKeyword: 'معلومات عن سور القرآن، عدد الآيات، أسباب النزول، مكي ومدني' },
  { id: 'seerah', name: 'السيرة النبوية', icon: 'ﷺ', promptKeyword: 'أحداث السيرة النبوية الشريفة، حياة الرسول، زوجاته، وأولاده' },

  // --- 📺 ترفيه ونوستالجيا ---
  { id: 'spacetoon_old', name: 'سبيستون (الذهبي)', icon: '🪐', promptKeyword: 'كرتون سبيستون القديم، شارات البداية، أسماء الشخصيات (جيل الطيبين)' },
  { id: 'spacetoon_new', name: 'سبيستون (الجديد)', icon: '🚀', promptKeyword: 'كرتون وانمي سبيستون الحديث وكوكب مغامرات وأكشن' },
  { id: 'disney_movies', name: 'أفلام ديزني', icon: '🏰', promptKeyword: 'أفلام ديزني وبيكسار، شخصيات الأميرات، الأسد الملك، توي ستوري' },
  { id: 'arabic_series_old', name: 'مسلسلات قديمة', icon: '📺', promptKeyword: 'مسلسلات عربية وخليجية قديمة كلاسيكية (طاش، درب الزلق، رأفت الهجان)' },
  { id: 'arabic_series_new', name: 'مسلسلات حديثة', icon: '🎬', promptKeyword: 'مسلسلات عربية وخليجية حديثة وترندات رمضان' },
  { id: 'emoji_movie', name: 'خمن الفيلم (إيموجي)', icon: '🤔', promptKeyword: 'وصف فيلم مشهور باستخدام الإيموجي والمطلوب معرفة اسم الفيلم' },
  
  // --- 🌍 جغرافيا وسفر (بصري) ---
  { id: 'flags', name: 'أعلام الدول', icon: '🏳️', promptKeyword: 'صورة علم دولة والمطلوب معرفة اسم الدولة (IMAGE REQUIRED)' },
  { id: 'landmarks', name: 'معالم سياحية', icon: '🗽', promptKeyword: 'صورة معلم سياحي مشهور (برج، تمثال، مبنى) والمطلوب معرفة الدولة أو المدينة (IMAGE REQUIRED)' },
  { id: 'capitals', name: 'عواصم الدول', icon: '📍', promptKeyword: 'ما هي عاصمة الدولة الفلانية؟ (أسئلة جغرافية)' },
  { id: 'maps_shapes', name: 'خريطة الدولة', icon: '🗺️', promptKeyword: 'صورة صامتة لخريطة دولة والمطلوب معرفة اسمها (IMAGE REQUIRED)' },
  { id: 'currencies', name: 'عملات الدول', icon: '💵', promptKeyword: 'ما هي عملة الدولة الفلانية؟' },

  // --- 🧠 ذكاء وألغاز ---
  { id: 'riddles', name: 'ألعاز وفوازير', icon: '🧩', promptKeyword: 'ألعاز منطقية، فوازير شعبية، شيء كلما زاد نقص، إلخ' },
  { id: 'math_puzzles', name: 'أرقام ورياضيات', icon: '🔢', promptKeyword: 'مسائل حسابية بسيطة، أنماط عددية، تكملة المتسلسلة' },
  { id: 'proverbs', name: 'أمثال شعبية', icon: '👵', promptKeyword: 'تكملة أمثال شعبية عربية وسعودية مشهورة' },
  { id: 'meanings', name: 'معاني كلمات', icon: '📖', promptKeyword: 'معاني كلمات عربية فصحى صعبة أو كلمات عامية' },

  // --- 🛍️ براندات وشعارات (بصري) ---
  { id: 'car_logos', name: 'شعارات سيارات', icon: '🚗', promptKeyword: 'صورة شعار شركة سيارات (مقطوع أو كامل) والمطلوب معرفة الشركة (IMAGE REQUIRED)' },
  { id: 'brand_logos', name: 'شعارات تجارية', icon: '🏷️', promptKeyword: 'صورة شعار براند عالمي (تكنلوجيا، ملابس، مطاعم) والمطلوب معرفة الشركة (IMAGE REQUIRED)' },
  { id: 'food_guess', name: 'أكلات شعبية', icon: '🥘', promptKeyword: 'صورة لأكلة شعبية عربية أو عالمية والمطلوب معرفة اسمها (IMAGE REQUIRED)' },

  // --- 🇸🇦 وطنيات (السعودية) ---
  { id: 'saudi_history', name: 'تاريخ السعودية', icon: '🇸🇦', promptKeyword: 'تاريخ المملكة العربية السعودية، الملوك، التأسيس، الرؤية' },
  { id: 'saudi_regions', name: 'مدن ومناطق', icon: '🌴', promptKeyword: 'معلومات عن مدن ومناطق السعودية، لهجات، أكلات' },
  
  // --- 🔬 علوم ومعلومات عامة ---
  { id: 'human_body', name: 'جسم الإنسان', icon: '🫀', promptKeyword: 'معلومات طبية، أعضاء الجسم، وظائف الأعضاء' },
  { id: 'animals', name: 'عالم الحيوان', icon: '🦁', promptKeyword: 'معلومات عن الحيوانات، أصواتها، صغارها، بيئتها' },
  { id: 'inventions', name: 'اختراعات ومكتشفون', icon: '💡', promptKeyword: 'من هو مخترع المصباح؟ من اكتشف الجاذبية؟' },
  { id: 'zoom_in', name: 'زووم إن (قرّب)', icon: '🔍', promptKeyword: 'صورة مقربة جداً لشيء يومي والمطلوب معرفة ما هو (IMAGE REQUIRED)' },

  // --- ⚽ رياضة (الأندية والدوريات) ---
  { id: 'saudi_league', name: 'الدوري السعودي', icon: '🇸🇦⚽', promptKeyword: 'دوري روشن السعودي: أرقام، تاريخ، إحصائيات، أبطال سابقين' },
  { id: 'premier_league', name: 'الدوري الإنجليزي', icon: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', promptKeyword: 'الدوري الإنجليزي الممتاز: أرقام قياسية، هدافين، تاريخ الأندية' },
  { id: 'la_liga', name: 'الدوري الإسباني', icon: '🇪🇸', promptKeyword: 'الدوري الإسباني: الكلاسيكو، أرقام تاريخية، أبطال الليغا' },
  { id: 'ucl', name: 'دوري أبطال أوروبا', icon: '🏆', promptKeyword: 'تاريخ دوري أبطال أوروبا، نهائيات لا تنسى، هدافين تاريخيين' },
  { id: 'world_cup', name: 'كأس العالم', icon: '🌎', promptKeyword: 'تاريخ كأس العالم، الدول المستضيفة، الهدافين، النهائيات' },

  // --- 🏟️ تحديات رياضية بصرية ---
  { id: 'celebration', name: 'احتفالية لاعب', icon: '🎉', promptKeyword: 'صورة لاحتفالية لاعب مشهور والمطلوب معرفة اللاعب (IMAGE REQUIRED)' },
  { id: 'jersey', name: 'تيشيرت رياضي', icon: '👕', promptKeyword: 'صورة لقميص نادي أو منتخب (كلاسيكي أو حديث) والمطلوب معرفة الفريق (IMAGE REQUIRED)' },
  { id: 'where_ball', name: 'أين الكرة', icon: '👀', promptKeyword: 'صورة من مباراة مع إخفاء الكرة والمطلوب تخمين مكانها (IMAGE REQUIRED)' },
  { id: 'player_childhood', name: 'طفولة لاعب', icon: '👶', promptKeyword: 'صورة للاعب كرة قدم وهو طفل صغير والمطلوب معرفته (IMAGE REQUIRED)' },
  { id: 'stadiums', name: 'ملاعب عالمية', icon: '🏟️', promptKeyword: 'صورة ملعب كرة قدم مشهور والمطلوب معرفة اسمه أو النادي (IMAGE REQUIRED)' },

  // --- 🐅 الأندية السعودية ---
  { id: 'ittihad', name: 'نادي الاتحاد', icon: '🐅', promptKeyword: 'تاريخ نادي الاتحاد السعودي ولاعبيه وإنجازاته' },
  { id: 'hilal', name: 'نادي الهلال', icon: '🦈', promptKeyword: 'تاريخ نادي الهلال السعودي ولاعبيه وإنجازاته' },
  { id: 'nassr', name: 'نادي النصر', icon: '💛', promptKeyword: 'تاريخ نادي النصر السعودي ولاعبيه وإنجازاته' },
  { id: 'ahli', name: 'نادي الأهلي', icon: '🏰', promptKeyword: 'تاريخ نادي الأهلي السعودي ولاعبيه وإنجازاته' },

  // --- 👑 الأندية العالمية ---
  { id: 'real_madrid', name: 'ريال مدريد', icon: '👑', promptKeyword: 'تاريخ نادي ريال مدريد الإسباني ولاعبيه وألقابه' },
  { id: 'barcelona', name: 'برشلونة', icon: '🔴🔵', promptKeyword: 'تاريخ نادي برشلونة الإسباني ولاعبيه وألقابه' },
  { id: 'man_city', name: 'مانشستر سيتي', icon: '🔵', promptKeyword: 'تاريخ نادي مانشستر سيتي ولاعبيه وألقابه' },
  { id: 'liverpool', name: 'ليفربول', icon: '🔴', promptKeyword: 'تاريخ نادي ليفربول الإنجليزي ولاعبيه وألقابه' },

  // --- 🎤 منوعات رياضية ---
  { id: 'fares_awad', name: 'فارس عوض', icon: '🎙️', promptKeyword: 'إكمال تعليق شهير للمعلق فارس عوض أو معرفة المباراة من التعليق' },
  { id: 'teammates', name: 'زملاء الملعب', icon: '🤝', promptKeyword: 'لاعبين اثنين مشهورين لعبوا معاً في نفس الفريق والمطلوب معرفة الفريق المشترك' },
  { id: 'who_am_i_sports', name: 'من أنا (رياضة)', icon: '❓', promptKeyword: 'ألغاز من أنا للاعبين كرة قدم (أنا لعبت مع فلان وفزت بلقب كذا...)' },
];

export const POINTS_TIERS = [200, 200, 400, 400, 600, 600]; 
export const TIMER_SECONDS = 30;
