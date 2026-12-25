// Answer pages per niche ("knowledge hub" in the niche standard): short, factual,
// answer first, so Google and AI answer engines can quote them. Arabic and English.
// Keep claims general and true; no health claims, no "best in Egypt".

export interface Guide {
  slug: string;
  /** Shown on guide cards. */
  emoji?: string;
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  /** One- or two-sentence answer shown first. */
  short: { ar: string; en: string };
  sections: { h: { ar: string; en: string }; p: { ar: string; en: string } }[];
  faq: { q: { ar: string; en: string }; a: { ar: string; en: string } }[];
  /** Live price table from the catalog (every coffee: sizes, prices, price per 100 g). */
  priceTable?: boolean;
  /** Products to suggest under the guide. */
  related?: { family?: string; category?: string };
  /** Coffees this page is about, in this order (sold-out ones too): the price table and the cards show only these. */
  products?: string[];
  /** A box this page recommends: a link with its live price under the short answer. */
  box?: string;
  /** The brewing method this page teaches (a value id of the niche's brew choice) and its recipe in one line, for coffee pages. */
  brew?: { method: string; recipe: { ar: string; en: string } };
  /** First published, when the text changed later. */
  published?: string;
  updated: string;
}

const COFFEE: Guide[] = [
  {
    slug: 'choose-specialty-coffee',
    emoji: '🎯',
    title: { ar: 'إزاي تختار القهوة المختصة المناسبة ليك؟', en: 'How to choose the right specialty coffee for you' },
    description: { ar: 'دليل بسيط لاختيار حبوب القهوة المختصة في مصر حسب الطعم وطريقة التحضير.', en: 'A simple guide to choosing specialty coffee beans in Egypt by taste and brewing method.' },
    short: {
      ar: 'ابدأ بالطعم اللي بتحبه: لو بتحب القهوة ناعمة وبتشربها باللبن اختار نكهات الشوكولاتة والمكسرات. لو بتحب الطعم الأخف والمختلف جرّب القهوة أحادية المصدر بنكهات الفواكه.',
      en: 'Start with the taste you enjoy: if you like smooth coffee, often with milk, pick chocolate and nut notes. If you like a lighter, more distinctive cup, try a single-origin coffee with fruity notes.',
    },
    sections: [
      { h: { ar: 'اقرأ النكهات المكتوبة', en: 'Read the tasting notes' }, p: { ar: 'المحمصة بتكتب 2–4 نكهات زي "كراميل، شوكولاتة، مكسرات". دي مش إضافات، دي الطعم الطبيعي للبن بعد التحميص. اختار النكهات اللي بتحبها في الأكل.', en: 'Roasters list 2–4 notes such as "caramel, chocolate, nuts". These are not added flavours; they describe how the roasted coffee naturally tastes. Pick notes you enjoy in food.' } },
      { h: { ar: 'القوام والحموضة', en: 'Body and acidity' }, p: { ar: 'القوام التقيل بيدي إحساس غني في البق ويمشي كويس مع اللبن. الحموضة العالية مش "حمضان"، دي إحساس منعش زي الفاكهة. لو جديد على القهوة المختصة ابدأ بقوام متوسط لتقيل وحموضة منخفضة.', en: 'A full body feels rich and pairs well with milk. High acidity is not sourness; it is a bright, fruit-like freshness. New to specialty coffee? Start with a medium-to-full body and low acidity.' } },
      { h: { ar: 'طريقة التحضير', en: 'Your brewing method' }, p: { ar: 'مكنة الاسبريسو والموكا بوت بيحبوا البلندات بقوام غني. الفلتر و V60 بيبينوا تفاصيل القهوة أحادية المصدر. لو هتطحن في البيت اشتري حبوب كاملة، هتفضل طازة أكتر.', en: 'Espresso machines and moka pots suit rich-bodied blends. Filter and V60 bring out the detail of single origins. If you grind at home, buy whole beans: they stay fresh longer.' } },
      { h: { ar: 'جرّب قبل ما تكبر الكمية', en: 'Try before buying big' }, p: { ar: 'اشتري 250 جم الأول من أكتر من نوع، أو صندوق اكتشاف فيه 3 قهوات، وبعدين خد الكيلو من اللي حبيته.', en: 'Buy 250 g of a few coffees first, or a discovery box with three, then get the kilo of the one you love.' } },
    ],
    faq: [
      { q: { ar: 'إيه الفرق بين القهوة المختصة والعادية؟', en: 'What is the difference between specialty and regular coffee?' }, a: { ar: 'القهوة المختصة بن عالي الجودة معروف مصدره وبيتحمص بعناية علشان يظهر طعمه الطبيعي، بدل التحميص الغامق جداً اللي بيخفي العيوب.', en: 'Specialty coffee is high-grade coffee with a known origin, roasted carefully to show its natural flavour, rather than very dark roasting that hides defects.' } },
      { q: { ar: 'أبدأ بإيه لو أول مرة؟', en: 'What should I start with as a beginner?' }, a: { ar: 'بلند بنكهات الشوكولاتة والكراميل وقوام غني. سهل يتحب سادة أو باللبن.', en: 'A blend with chocolate and caramel notes and a rich body. Easy to enjoy black or with milk.' } },
    ],
    related: { family: 'chocolate' },
    updated: '2026-11-11',
  },
  {
    slug: 'blend-vs-single-origin',
    emoji: '🫘',
    title: { ar: 'الفرق بين البلند والقهوة أحادية المصدر', en: 'Blend vs single-origin coffee: what is the difference?' },
    description: { ar: 'امتى تختار بلند وامتى تختار قهوة أحادية المصدر، وإيه اللي بيفرق في الطعم.', en: 'When to choose a blend and when to choose a single origin, and how they taste different.' },
    short: {
      ar: 'البلند خلطة من أكتر من مصدر معمولة علشان طعم متوازن وثابت، ومناسب جداً للاسبريسو واللبن. أحادية المصدر من بلد أو منطقة واحدة، وبتبين طعم المكان ده بوضوح.',
      en: 'A blend mixes coffees from several origins for a balanced, consistent taste, great for espresso and milk drinks. A single origin comes from one country or region and shows that place’s character clearly.',
    },
    sections: [
      { h: { ar: 'البلند', en: 'Blends' }, p: { ar: 'المحمصة بتختار كذا بن يكملوا بعض: واحد للقوام، وواحد للحلاوة، وواحد للنكهة. النتيجة طعم مريح كل يوم.', en: 'The roaster combines coffees that complement each other, one for body, one for sweetness, one for flavour, for an easy everyday cup.' } },
      { h: { ar: 'أحادية المصدر', en: 'Single origin' }, p: { ar: 'بن من منطقة واحدة زي ليمو في إثيوبيا أو سيرادو في البرازيل. كل منطقة ليها طعم: إثيوبيا غالباً فواكه وشاي، البرازيل غالباً شوكولاتة ومكسرات وحلاوة.', en: 'Coffee from one region, such as Limu in Ethiopia or Cerrado in Brazil. Each region has its character: Ethiopia often fruity and tea-like, Brazil often chocolatey, nutty and sweet.' } },
      { h: { ar: 'طريقة المعالجة', en: 'Processing method' }, p: { ar: 'المعالجة الطبيعية (ناشف بالكرز) بتدي حلاوة ونكهات فواكه أوضح. المغسولة بتدي طعم أنضف وأوضح.', en: 'Natural processing (dried in the cherry) gives more sweetness and fruit. Washed coffees taste cleaner and crisper.' } },
    ],
    faq: [
      { q: { ar: 'أيهم أحسن للاسبريسو؟', en: 'Which is better for espresso?' }, a: { ar: 'البلندات غالباً أسهل وأثبت في الاسبريسو. أحادية المصدر ممكن تبقى حلوة جداً بس بتحتاج ضبط أكتر.', en: 'Blends are usually easier and more consistent for espresso. Single origins can be wonderful but need more dialling in.' } },
    ],
    related: { category: 'single-origin' },
    updated: '2026-11-11',
  },
  {
    slug: 'grind-size-guide',
    emoji: '⚙️',
    title: { ar: 'الطحنة الصح لكل طريقة تحضير', en: 'The right grind size for every brewing method' },
    description: { ar: 'جدول بسيط للطحنة المناسبة للكنكة والاسبريسو والموكا والفلتر والفرنش بريس.', en: 'A simple chart of grind sizes for Turkish coffee, espresso, moka pot, filter and French press.' },
    short: {
      ar: 'كل ما وقت التحضير يقل، الطحنة لازم تبقى أنعم: الكنكة ناعم جداً زي البودرة، الاسبريسو ناعم، الموكا ناعم متوسط، الفلتر متوسط، والفرنش بريس خشن.',
      en: 'The shorter the brew, the finer the grind: Turkish coffee is powder-fine, espresso fine, moka pot fine-medium, filter medium, and French press coarse.',
    },
    sections: [
      { h: { ar: 'ليه الطحنة مهمة؟', en: 'Why grind size matters' }, p: { ar: 'الطحنة الناعمة زيادة عن اللزوم بتطلع قهوة مرة. الخشنة زيادة بتطلع قهوة خفيفة وحامضة. الطحنة المظبوطة بتطلع الحلاوة والنكهات.', en: 'Too fine tastes bitter; too coarse tastes weak and sour. The right grind brings out sweetness and flavour.' } },
      { h: { ar: 'الجدول', en: 'The chart' }, p: { ar: 'كنكة: ناعم جداً · اسبريسو: ناعم · موكا بوت: ناعم متوسط · V60 وفلتر: متوسط · مكنة تقطير: متوسط · فرنش بريس: خشن · كولد برو: خشن جداً.', en: 'Turkish: extra fine · Espresso: fine · Moka pot: fine-medium · V60 and filter: medium · Drip machine: medium · French press: coarse · Cold brew: extra coarse.' } },
      { h: { ar: 'اطحن قبل التحضير', en: 'Grind just before brewing' }, p: { ar: 'القهوة المطحونة بتفقد ريحتها أسرع من الحبوب. لو عندك مطحنة اشتري حبوب كاملة واطحن على قد الكوباية. لو مفيش، اطحن الحبوب عند أي محل بن قريب منك على طريقة تحضيرك، واشربها في أول أسبوعين.', en: 'Ground coffee loses aroma faster than beans. With a grinder, buy whole beans and grind per cup. Without one, have a local coffee shop grind the beans for your brewing method, and drink it within two weeks.' } },
    ],
    faq: [
      { q: { ar: 'ينفع أعمل قهوة تركي من بن مختص؟', en: 'Can I make Turkish coffee from specialty beans?' }, a: { ar: 'أيوه، لو اتطحن ناعم جداً. الطعم هيبقى أوضح وأحلى من البن العادي.', en: 'Yes, if it is ground extra fine. It will taste clearer and sweeter than regular coffee.' } },
    ],
    published: '2026-11-11',
    updated: '2026-12-22',
  },
  {
    slug: 'keep-coffee-fresh',
    emoji: '🫙',
    title: { ar: 'إزاي تحفظ حبوب القهوة طازة؟', en: 'How to keep coffee beans fresh' },
    description: { ar: 'خطوات بسيطة لحفظ القهوة في البيت في جو مصر، وإمتى تشربها علشان أحلى طعم.', en: 'Simple steps to store coffee at home in Egypt’s climate, and when to drink it for the best taste.' },
    short: {
      ar: 'احفظ القهوة في الكيس الأصلي مقفول كويس، في مكان ناشف وضلمة بعيد عن البوتاجاز والشمس. متحطهاش في التلاجة. أحلى طعم غالباً في أول 2–4 أسابيع بعد الفتح.',
      en: 'Keep coffee in its original bag, sealed well, somewhere dry and dark, away from the stove and sunlight. Don’t keep it in the fridge. It usually tastes best within 2–4 weeks of opening.',
    },
    sections: [
      { h: { ar: 'أعداء القهوة الأربعة', en: 'Coffee’s four enemies' }, p: { ar: 'الهوا، والرطوبة، والحرارة، والنور. الكيس اللي فيه صمام وسوستة معمول علشان يحميها منهم.', en: 'Air, moisture, heat and light. A bag with a valve and zip is designed to protect against them.' } },
      { h: { ar: 'ليه مش التلاجة؟', en: 'Why not the fridge?' }, p: { ar: 'كل ما تطلعها وترجعها بيتكون بخار ماية على الحبوب، وده بيبوظ الطعم وبيخليها تشرب روايح الأكل.', en: 'Taking it in and out creates condensation on the beans, which spoils the taste and makes them absorb food smells.' } },
      { h: { ar: 'اشتري على قد استهلاكك', en: 'Buy what you’ll use' }, p: { ar: 'لو بتشرب كوباية في اليوم (حوالي 15 جم)، كيس 250 جم بيكفي حوالي 16 يوم، والكيلو حوالي شهرين.', en: 'At one cup a day (about 15 g), a 250 g bag lasts about 16 days and a kilo about two months.' } },
    ],
    faq: [
      { q: { ar: 'القهوة بتبوظ؟', en: 'Does coffee go off?' }, a: { ar: 'مش بتبوظ بمعنى إنها تضر، بس بتفقد ريحتها وطعمها مع الوقت، خصوصاً بعد الطحن.', en: 'It doesn’t become unsafe, but it loses aroma and flavour over time, especially once ground.' } },
    ],
    updated: '2026-11-11',
  },
  {
    slug: 'turkish-coffee-kanaka',
    brew: { method: 'kanaka', recipe: { ar: 'طحنة ناعمة جداً زي البودرة، حوالي 7 جم للفنجان، مية ساقعة ونار هادية.', en: 'Extra-fine grind, about 7 g per cup, cold water and a low heat.' } },
    emoji: '🫖',
    title: { ar: 'طريقة عمل القهوة التركي في الكنكة خطوة بخطوة', en: 'How to make Turkish coffee in a kanaka, step by step' },
    description: { ar: 'الطريقة المظبوطة لقهوة تركي بوش في الكنكة: الكمية، الطحنة، والنار، وأنهي بن ينفع.', en: 'How to make Turkish coffee with a good foam in a kanaka: amounts, grind, heat, and which beans suit it.' },
    short: {
      ar: 'لكل فنجان: معلقة صغيرة مليانة (حوالي 7 جم) بن مطحون ناعم جداً، وفنجان مية ساقعة، وسكر حسب ذوقك. قلّب قبل النار بس، وسيبها على نار هادية لحد ما الوش يعلى، وشيلها قبل ما تفور.',
      en: 'For each cup: one heaped small spoon (about 7 g) of extra-fine coffee, one cup of cold water, and sugar to taste. Stir only before heating, keep the heat low until the foam rises, and take it off before it boils.',
    },
    sections: [
      { h: { ar: 'الطحنة أهم حاجة', en: 'The grind matters most' }, p: { ar: 'القهوة التركي محتاجة طحنة ناعمة جداً زي البودرة. لو الطحنة أخشن، الوش مش هيطلع والطعم هيبقى خفيف. البن المختص عندنا حبوب كاملة: اطحنه "كنكة" عند أي محل بن قريب منك، أو اطحنه في البيت بمطحنة بتوصل للنعومة دي.', en: 'Turkish coffee needs an extra-fine, powder-like grind. Coarser coffee gives little foam and a thin taste. Our specialty coffee comes as whole beans: have a local coffee shop grind it for the kanaka, or grind it at home with a grinder that goes that fine.' } },
      { h: { ar: 'المقادير', en: 'Amounts' }, p: { ar: 'فنجان القهوة التركي حوالي 70–80 مل. حط معلقة صغيرة مليانة بن لكل فنجان، وزوّد شوية لو بتحبها أتقل. استخدم مية ساقعة، والسكر يتحط مع المية قبل النار.', en: 'A Turkish coffee cup holds about 70–80 ml. Use one heaped small spoon of coffee per cup, a little more if you like it stronger. Start with cold water and add any sugar before heating.' } },
      { h: { ar: 'على النار', en: 'On the heat' }, p: { ar: 'قلّب المية والبن والسكر كويس قبل ما تحط الكنكة على النار، وبعد كده متقلبش تاني. خلي النار هادية: الوش بيتكوّن على مهله. أول ما الوش يبدأ يعلى ناحية الحرف، شيل الكنكة وصب الوش الأول في الفناجين وبعدين القهوة.', en: 'Stir the water, coffee and sugar well before the kanaka goes on the heat, then do not stir again. Keep the heat low so the foam builds slowly. As soon as the foam starts climbing to the rim, take it off, spoon the foam into the cups first, then pour the coffee.' } },
      { h: { ar: 'أنهي بن ينفع للتركي؟', en: 'Which beans suit Turkish coffee?' }, p: { ar: 'البلندات بنكهات الشوكولاتة والمكسرات وقوام غني بتدي فنجان تركي تقيل ومريح، وده الطعم اللي أغلب الناس متعودة عليه. القهوة أحادية المصدر بنكهات الفواكه بتدي فنجان أخف وطعم مختلف لو حابب تجرب.', en: 'Blends with chocolate and nut notes and a rich body make a full, comforting Turkish cup, the taste most people know. Fruity single origins give a lighter, different cup if you want to experiment.' } },
    ],
    faq: [
      { q: { ar: 'ليه القهوة التركي مش بتعمل وش؟', en: 'Why does my Turkish coffee have no foam?' }, a: { ar: 'غالباً الطحنة مش ناعمة كفاية، أو النار عالية، أو بتقلب بعد ما الكنكة تسخن، أو البن قديم. البن الطازة المطحون ناعم جداً على نار هادية بيعمل أحسن وش.', en: 'Usually the grind is not fine enough, the heat is too high, you stir after it warms, or the coffee is old. Fresh, extra-fine coffee on low heat makes the best foam.' } },
      { q: { ar: 'ينفع أعمل تركي ببن مختص؟', en: 'Can I use specialty coffee for Turkish coffee?' }, a: { ar: 'أيوه، طالما مطحون ناعم جداً. هتلاحظ إن طعم النكهات أوضح من البن العادي.', en: 'Yes, as long as it is ground extra fine. You will taste the coffee’s notes more clearly than with regular coffee.' } },
      { q: { ar: 'البن المطحون للكنكة يفضل طازة قد إيه؟', en: 'How long does coffee ground for the kanaka stay fresh?' }, a: { ar: 'أحلى طعم في أول أسبوعين بعد الطحن، في كيس مقفول بعيد عن الشمس والرطوبة.', en: 'It tastes best within about two weeks of grinding, kept sealed away from sunlight and moisture.' } },
    ],
    related: { family: 'chocolate' },
    published: '2026-11-12',
    updated: '2026-12-22',
  },
  {
    slug: 'buy-specialty-coffee-online-egypt',
    emoji: '🛒',
    title: { ar: 'إزاي تشتري بن مختص أونلاين في مصر؟', en: 'How to buy specialty coffee online in Egypt' },
    description: { ar: 'تعرف البن المختص الكويس من الوصف قبل ما تطلبه: المحمصة، المنشأ، النكهات، الطحنة، والتغليف.', en: 'How to judge specialty coffee from its listing before you order: roaster, origin, tasting notes, grind and packaging.' },
    short: {
      ar: 'دوّر على اسم المحمصة، ومنشأ البن أو نوع البلند، والنكهات المكتوبة، واتأكد هو حبوب كاملة ولا مطحون. إحنا بنبيع حبوب كاملة بس. ابدأ بـ 250 جم، وفضّل الدفع عند الاستلام لو أول مرة تطلب من المكان.',
      en: 'Look for the roaster’s name, the origin or blend type, and the tasting notes, and check whether it comes as whole beans or ground. We sell whole beans only. Start with 250 g, and prefer cash on delivery the first time you order from a shop.',
    },
    sections: [
      { h: { ar: 'اسم المحمصة والمنشأ', en: 'Roaster and origin' }, p: { ar: 'البن المختص بيبقى معروف مين حمّصه ومنين جه: بلد زي إثيوبيا أو البرازيل أو كولومبيا، وأحياناً المنطقة والسلالة وطريقة المعالجة. كل ما المعلومات أوضح، كل ما ده علامة على جودة واهتمام.', en: 'Specialty coffee states who roasted it and where it comes from: a country such as Ethiopia, Brazil or Colombia, sometimes the region, variety and process. Clearer information is a good sign of quality and care.' } },
      { h: { ar: 'النكهات والقوام', en: 'Tasting notes and body' }, p: { ar: 'الوصف الكويس بيقولك الطعم: شوكولاتة ومكسرات، كراميل، أو فواكه وزهور، ومعاه القوام والحموضة. اختار حسب الطعم اللي بتحبه مش حسب الاسم.', en: 'A good listing tells you the taste: chocolate and nuts, caramel, or fruit and florals, plus body and acidity. Choose by the taste you enjoy, not by the name.' } },
      { h: { ar: 'الطحنة والتغليف', en: 'Grind and packaging' }, p: { ar: 'قهوتنا بتوصلك حبوب كاملة. لو معندكش مطحنة، اطحنها عند أي محل بن قريب منك على طريقتك: كنكة، اسبريسو، موكا، فلتر أو فرنش بريس. البن بيتحفظ أحسن في كيس مقفول بصمام، والحبوب الكاملة بتفضل طازة أطول من المطحونة.', en: 'Our coffee comes as whole beans. Without a grinder, have a local coffee shop grind it for your method: kanaka, espresso, moka pot, filter or French press. Coffee keeps best in a sealed bag with a valve, and whole beans stay fresh longer than ground coffee.' } },
      { h: { ar: 'الكمية والدفع', en: 'Quantity and payment' }, p: { ar: 'جرّب 250 جم من أكتر من نوع، أو صندوق اكتشاف، وبعدين خد الكيلو من اللي حبيته. الدفع عند الاستلام بيديك ثقة في أول طلب، واعرف مصاريف الشحن قبل ما تأكد.', en: 'Try 250 g of a few coffees, or a discovery box, then buy the kilo of your favourite. Cash on delivery gives you confidence on a first order; check the delivery fee before you confirm.' } },
    ],
    faq: [
      { q: { ar: 'سعر البن المختص في مصر بيتحدد بإيه؟', en: 'What sets the price of specialty coffee in Egypt?' }, a: { ar: 'المنشأ والجودة وندرة البن، والقهوة أحادية المصدر غالباً أغلى من البلندات. قارن السعر لكل 100 جم بين الأحجام.', en: 'Origin, grade and rarity; single origins usually cost more than blends. Compare the price per 100 g across sizes.' } },
      { q: { ar: 'أطلب حبوب ولا مطحون؟', en: 'Should I order beans or ground coffee?' }, a: { ar: 'الحبوب بتفضل طازة أطول، وإحنا بنبيع حبوب كاملة بس. لو مفيش مطحنة، اطحن كمية صغيرة على طريقتك عند أي محل بن قريب منك.', en: 'Beans stay fresh longer, and we sell whole beans only. If you have no grinder, have a local coffee shop grind a small amount for your method.' } },
    ],
    related: { category: 'blends' },
    published: '2026-11-12',
    updated: '2026-12-22',
  },
  {
    slug: 'espresso-beans-home',
    brew: { method: 'espresso', recipe: { ar: 'طحنة ناعمة، حوالي 18 جم بن يطلعوا 36 جم قهوة في 25–30 ثانية.', en: 'Fine grind, about 18 g of coffee for 36 g of espresso in 25–30 seconds.' } },
    emoji: '☕',
    title: { ar: 'أنهي بن ينفع لمكنة الاسبريسو في البيت؟', en: 'Which coffee beans suit a home espresso machine?' },
    description: { ar: 'إزاي تختار حبوب الاسبريسو المناسبة لمكنة البيت، والطحنة والكمية الصح لأول شوت.', en: 'How to choose beans for a home espresso machine, plus the grind and dose for a good first shot.' },
    short: {
      ar: 'لمكنة الاسبريسو في البيت ابدأ ببلند بنكهات الشوكولاتة والكراميل وقوام غني وحموضة خفيفة: بيطلع شوت ناعم وحلو سادة أو مع اللبن. اطحن البن ناعم قبل التحضير مباشرة.',
      en: 'For a home espresso machine, start with a blend with chocolate and caramel notes, a rich body and low acidity: it makes a smooth, sweet shot on its own or with milk. Grind fine just before brewing.',
    },
    sections: [
      { h: { ar: 'ليه البلند مناسب للاسبريسو؟', en: 'Why blends suit espresso' }, p: { ar: 'الاسبريسو بيركّز الطعم، فأي حموضة عالية بتبان أقوى. البلندات بقوام غني ونكهات شوكولاتة ومكسرات بتدي شوت متوازن وكريمة حلوة، وبتمشي كويس مع اللاتيه والكابتشينو.', en: 'Espresso concentrates flavour, so high acidity tastes stronger. Blends with a rich body and chocolate or nut notes give a balanced shot with sweet crema, and work well in lattes and cappuccinos.' } },
      { h: { ar: 'وينفع قهوة أحادية المصدر؟', en: 'Can I use a single origin?' }, p: { ar: 'أيوه، لو بتحب الشوت بطعم فواكه وأخف. ابدأ بقهوة قوامها متوسط وحموضتها ناعمة، وخلي الشوت أطول شوية لو طلع حامض.', en: 'Yes, if you enjoy a lighter, fruitier shot. Start with a medium-bodied coffee with gentle acidity, and pull the shot a little longer if it tastes sour.' } },
      { h: { ar: 'الكمية والطحنة لأول شوت', en: 'Dose and grind for your first shot' }, p: { ar: 'قاعدة بداية شائعة: حوالي 18 جم بن مطحون ناعم يطلع حوالي 36 جم قهوة في 25–30 ثانية. لو الشوت طلع مر اطحن أخشن شوية، ولو طلع حامض أو بسرعة اطحن أنعم.', en: 'A common starting point: about 18 g of finely ground coffee giving about 36 g of espresso in 25–30 seconds. If it tastes bitter, grind slightly coarser; if sour or fast, grind finer.' } },
      { h: { ar: 'اطحن قبل التحضير', en: 'Grind right before brewing' }, p: { ar: 'البن المطحون بيفقد ريحته بسرعة. إحنا بنبعت حبوب كاملة في أكياس مقفولة، فاطحن كمية الشوت بس قبل ما تحضّره، واحفظ الباقي مقفول بعيد عن الشمس والحرارة.', en: 'Ground coffee loses its aroma quickly. We send whole beans in sealed bags, so grind only what each shot needs and keep the rest sealed, away from sun and heat.' } },
    ],
    faq: [
      { q: { ar: 'إيه أحسن بن للاسبريسو باللبن؟', en: 'What coffee is best for espresso with milk?' }, a: { ar: 'بلند بقوام غني ونكهات شوكولاتة وكراميل، لأن الطعم ده بيفضل واضح بعد ما تضيف اللبن.', en: 'A rich-bodied blend with chocolate and caramel notes, since those flavours stay clear after you add milk.' } },
      { q: { ar: 'محتاج مطحنة لمكنة الاسبريسو؟', en: 'Do I need a grinder for espresso?' }, a: { ar: 'أيوه، الاسبريسو محتاج طحنة ناعمة ومظبوطة، وأحسن نتيجة بتيجي من حبوب بتتطحن قبل الشوت مباشرة.', en: 'Yes. Espresso needs a fine, consistent grind, and the best results come from beans ground right before each shot.' } },
      { q: { ar: 'الشوت طالع مر، أعمل إيه؟', en: 'My shot tastes bitter. What should I change?' }, a: { ar: 'اطحن أخشن شوية أو قلل وقت الشوت. المرارة غالباً معناها إن القهوة استخلصت أكتر من اللازم.', en: 'Grind a little coarser or shorten the shot. Bitterness usually means the coffee was over-extracted.' } },
    ],
    related: { family: 'chocolate' },
    updated: '2026-11-14',
  },
  {
    slug: 'v60-pour-over',
    brew: { method: 'filter', recipe: { ar: 'طحنة وسط لناعمة، 15 جم بن لـ 250 مل مية (92–96 درجة)، في 2:30–3:30 دقيقة.', en: 'Medium-fine grind, 15 g to 250 ml of water at 92–96 °C, in 2:30–3:30 minutes.' } },
    emoji: '💧',
    title: { ar: 'طريقة عمل القهوة في V60 خطوة بخطوة', en: 'How to brew coffee in a V60, step by step' },
    description: { ar: 'الكمية والطحنة ودرجة المية والوقت لكوباية V60 مظبوطة، وأنهي قهوة تختارها.', en: 'Dose, grind, water temperature and timing for a good V60 cup, and which coffee to choose.' },
    short: {
      ar: 'لكوباية V60: حوالي 15 جم بن مطحون وسط لناعم مع 250 مل مية سخنة (حوالي 92–96 درجة)، صب على مراحل في 2:30–3:30 دقيقة. القهوة أحادية المصدر بنكهات الفواكه بتبان أحلى في الـ V60.',
      en: 'For one V60 cup: about 15 g of medium-fine coffee with 250 ml of hot water (about 92–96 °C), poured in stages over 2:30–3:30 minutes. Fruity single origins shine in a V60.',
    },
    sections: [
      { h: { ar: 'اللي محتاجه', en: 'What you need' }, p: { ar: 'V60 وفلتر ورق، ميزان، غلاية (ويفضل بزبونة رفيعة)، مطحنة، وبن طازة. الميزان بيخليك تكرر نفس الطعم كل مرة.', en: 'A V60 and paper filter, a scale, a kettle (ideally gooseneck), a grinder and fresh beans. The scale lets you repeat the same cup every time.' } },
      { h: { ar: 'الخطوات', en: 'The steps' }, p: { ar: 'اغسل الفلتر بمية سخنة وارمي المية. حط 15 جم بن مطحون، وصب حوالي 30–40 مل مية واستنى 30–40 ثانية (التزهير). كمّل الصب بالراحة في دواير لحد 250 مل. القهوة المفروض تخلص تنزل في 2:30–3:30 دقيقة.', en: 'Rinse the filter with hot water and discard it. Add 15 g of ground coffee, pour about 30–40 ml of water and wait 30–40 seconds (the bloom). Keep pouring slowly in circles up to 250 ml. It should finish draining in 2:30–3:30 minutes.' } },
      { h: { ar: 'ظبط الطعم', en: 'Adjusting the taste' }, p: { ar: 'لو الكوباية حامضة أو خفيفة والمية نزلت بسرعة، اطحن أنعم. لو مرة أو تقيلة والمية نزلت ببطء، اطحن أخشن. غيّر حاجة واحدة بس كل مرة.', en: 'If the cup is sour or thin and drained fast, grind finer. If it is bitter or heavy and drained slowly, grind coarser. Change one thing at a time.' } },
      { h: { ar: 'أنهي قهوة؟', en: 'Which coffee?' }, p: { ar: 'الـ V60 بيبيّن تفاصيل القهوة، فالقهوة أحادية المصدر بنكهات الفواكه والشاي والزهور بتطلع أوضح فيه. لو بتحب الطعم الأتقل، البلندات بتنفع برضه بطحنة أخشن شوية.', en: 'A V60 shows a coffee’s detail, so single origins with fruit, tea or floral notes taste clearest. If you prefer a heavier cup, blends work too with a slightly coarser grind.' } },
    ],
    faq: [
      { q: { ar: 'نسبة البن للمية في V60 كام؟', en: 'What is the coffee-to-water ratio for V60?' }, a: { ar: 'نقطة بداية شائعة 1 لـ 15 لـ 1 لـ 17، يعني 15 جم بن لحوالي 225–255 مل مية.', en: 'A common starting point is 1:15 to 1:17, so 15 g of coffee to about 225–255 ml of water.' } },
      { q: { ar: 'ينفع أستخدم مية مغلية على طول؟', en: 'Can I use water straight off the boil?' }, a: { ar: 'سيبها 30 ثانية تقريباً بعد الغليان علشان تبقى حوالي 92–96 درجة.', en: 'Let it rest about 30 seconds after boiling so it is around 92–96 °C.' } },
      { q: { ar: 'الطحنة المناسبة للـ V60 إيه؟', en: 'What grind suits a V60?' }, a: { ar: 'وسط لناعم، أخشن من الاسبريسو وأنعم من الفرنش بريس، قريبة من ملح الطعام.', en: 'Medium-fine: coarser than espresso and finer than French press, close to table salt.' } },
    ],
    related: { family: 'fruity' },
    updated: '2026-11-14',
  },
  {
    slug: 'french-press',
    brew: { method: 'french', recipe: { ar: 'طحنة خشنة، 30 جم بن لـ 500 مل مية سخنة، وسيبها 4 دقايق.', en: 'Coarse grind, 30 g to 500 ml of hot water, steeped for 4 minutes.' } },
    emoji: '🫖',
    title: { ar: 'طريقة عمل القهوة في الفرنش بريس', en: 'How to make coffee in a French press' },
    description: { ar: 'الكمية والطحنة والوقت لفرنش بريس من غير تفل في الكوباية، وأنهي بن يناسبه.', en: 'Dose, grind and timing for a French press without sludge in the cup, and which beans suit it.' },
    short: {
      ar: 'في الفرنش بريس استخدم بن مطحون خشن، حوالي 30 جم لـ 500 مل مية سخنة، سيبه 4 دقايق ودوس المكبس بالراحة. بيطلع كوباية بقوام غني، وبيناسب نكهات الشوكولاتة والمكسرات والفواكه.',
      en: 'For a French press use a coarse grind, about 30 g of coffee to 500 ml of hot water, steep 4 minutes and press gently. It makes a full-bodied cup that suits chocolate, nutty and fruity coffees.',
    },
    sections: [
      { h: { ar: 'الخطوات', en: 'The steps' }, p: { ar: 'سخّن الفرنش بريس بمية سخنة وارميها. حط 30 جم بن مطحون خشن، وصب 500 مل مية حوالي 93–96 درجة، قلّب بالراحة وغطيه. بعد 4 دقايق دوس المكبس ببطء وصب القهوة كلها على طول علشان متكملش استخلاص.', en: 'Warm the press with hot water and discard it. Add 30 g of coarse coffee, pour 500 ml of water at about 93–96 °C, stir gently and cover. After 4 minutes press slowly and pour all the coffee out so it stops brewing.' } },
      { h: { ar: 'ليه الطحنة الخشنة؟', en: 'Why a coarse grind?' }, p: { ar: 'الفلتر المعدني بيعدّي الحبيبات الصغيرة، فالطحنة الناعمة بتعمل تفل ومرارة. الطحنة الخشنة زي فتافيت البقسماط بتدي كوباية نضيفة.', en: 'The metal mesh lets fine particles through, so a fine grind gives sludge and bitterness. A coarse grind, like breadcrumbs, gives a cleaner cup.' } },
      { h: { ar: 'أنهي قهوة؟', en: 'Which coffee?' }, p: { ar: 'الفرنش بريس بيحافظ على زيوت القهوة فبيدي قوام تقيل. البلندات بنكهات الشوكولاتة بتطلع ناعمة ودافية، والقهوة أحادية المصدر بنكهات الفواكه بتطلع غنية ومختلفة.', en: 'A French press keeps the coffee’s oils, so the body is heavy. Chocolatey blends taste smooth and warm; fruity single origins taste rich and distinctive.' } },
    ],
    faq: [
      { q: { ar: 'القهوة طالعة مرة في الفرنش بريس، ليه؟', en: 'Why is my French press coffee bitter?' }, a: { ar: 'غالباً الطحنة ناعمة أو القهوة فضلت في الإبريق بعد ما ضغطت. اطحن أخشن وصبها كلها بعد 4 دقايق.', en: 'Usually the grind is too fine or the coffee stayed in the press after pressing. Grind coarser and pour it all out after 4 minutes.' } },
      { q: { ar: 'نسبة البن للمية كام؟', en: 'What ratio should I use?' }, a: { ar: 'حوالي 1 لـ 15 لـ 1 لـ 17: يعني 30 جم بن لـ 450–500 مل مية.', en: 'About 1:15 to 1:17: 30 g of coffee to 450–500 ml of water.' } },
    ],
    related: { family: 'chocolate' },
    updated: '2026-11-14',
  },
  {
    slug: 'roast-levels',
    emoji: '🔥',
    title: { ar: 'الفرق بين التحميص الفاتح والوسط والغامق', en: 'Light, medium and dark roast: what is the difference?' },
    description: { ar: 'درجة التحميص بتغيّر الطعم والحموضة والقوام. اعرف تختار أنهي درجة على ذوقك.', en: 'Roast level changes flavour, acidity and body. How to pick the one you will enjoy.' },
    short: {
      ar: 'التحميص الفاتح بيبيّن طعم البن الطبيعي: حموضة أعلى ونكهات فواكه وزهور. الوسط متوازن بنكهات كراميل وشوكولاتة. الغامق أتقل وأمرّ بطعم محروق أو مدخن وحموضة قليلة.',
      en: 'Light roasts show the bean’s own flavour: brighter acidity, fruit and floral notes. Medium roasts are balanced, with caramel and chocolate. Dark roasts are heavier and more bitter, with roasty or smoky notes and little acidity.',
    },
    sections: [
      { h: { ar: 'التحميص الفاتح', en: 'Light roast' }, p: { ar: 'بيتوقف بدري، فبيفضل طعم المنشأ واضح: فواكه، شاي، زهور. بيبان أحلى في الفلتر والـ V60.', en: 'Stopped early, so the origin’s flavour stays clear: fruit, tea, flowers. It shines in filter and V60.' } },
      { h: { ar: 'التحميص الوسط', en: 'Medium roast' }, p: { ar: 'حلاوة أكتر وحموضة أهدى: كراميل وشوكولاتة ومكسرات. سهل يتحب، وبيمشي مع الاسبريسو والفرنش بريس والكنكة.', en: 'More sweetness and calmer acidity: caramel, chocolate, nuts. Easy to enjoy, and suits espresso, French press and the kanaka.' } },
      { h: { ar: 'التحميص الغامق', en: 'Dark roast' }, p: { ar: 'طعم التحميص نفسه بيغلب على طعم البن: مرارة ودخان وقوام تقيل. ناس كتير بتحبه باللبن، بس بيخفي تفاصيل المنشأ.', en: 'The roast itself dominates: bitterness, smoke and a heavy body. Many people like it with milk, but it hides the origin’s detail.' } },
      { h: { ar: 'يعني أختار إيه؟', en: 'So which should I choose?' }, p: { ar: 'اختار بالطعم مش باللون: لو بتحب الشوكولاتة والمكسرات اختار نكهات زيها، ولو بتحب الفواكه والشاي جرّب قهوة أحادية المصدر. النكهات المكتوبة على الكيس بتقولك أكتر من لون الحبوب.', en: 'Choose by taste, not colour: if you like chocolate and nuts, pick those notes; if you like fruit and tea, try a single origin. The notes on the bag tell you more than the colour of the beans.' } },
    ],
    faq: [
      { q: { ar: 'التحميص الغامق فيه كافيين أكتر؟', en: 'Does dark roast have more caffeine?' }, a: { ar: 'لأ تقريباً. الفرق في الكافيين بين درجات التحميص صغير، والطعم القوي مش معناه كافيين أعلى.', en: 'Not really. The caffeine difference between roast levels is small, and a stronger taste does not mean more caffeine.' } },
      { q: { ar: 'أنهي تحميص للقهوة التركي؟', en: 'Which roast for Turkish coffee?' }, a: { ar: 'الوسط لحد الغامق شوية بيدي الطعم المعتاد في الكنكة، والقهوة بنكهات الشوكولاتة بتطلع ناعمة ومن غير مرارة زيادة.', en: 'Medium to slightly darker gives the familiar kanaka taste; chocolatey coffees come out smooth without extra bitterness.' } },
    ],
    related: { category: 'blends' },
    updated: '2026-11-14',
  },
  {
    slug: 'specialty-coffee-prices-egypt',
    emoji: '🏷️',
    title: { ar: 'سعر البن المختص في مصر: إزاي تقارن صح؟', en: 'Specialty coffee prices in Egypt: how to compare properly' },
    description: { ar: 'أسعار القهوة المختصة النهارده لكل حجم ولكل 100 جم، وإيه اللي بيفرق في السعر.', en: 'Today’s specialty coffee prices per bag and per 100 g, and what makes one coffee cost more than another.' },
    short: {
      ar: 'قارن السعر لكل 100 جم مش سعر الكيس. البلندات غالباً أرخص من القهوة أحادية المصدر، والمنشأ والندرة وطريقة المعالجة بيرفعوا السعر. الجدول تحت فيه أسعار محمصة القاهرة الحالية لكل قهوة.',
      en: 'Compare the price per 100 g, not per bag. Blends usually cost less than single origins, and origin, rarity and processing push the price up. The table below lists Cairo Roast’s current price for every coffee.',
    },
    sections: [
      { h: { ar: 'ليه القهوة أحادية المصدر أغلى؟', en: 'Why single origins cost more' }, p: { ar: 'جاية من منطقة واحدة معروفة، كميتها محدودة، وبتتختار علشان طعمها المميز. البلند بيخلط أكتر من بن علشان طعم ثابت ومتوازن، وده غالباً بيخلي سعره أقل.', en: 'They come from one known region, in limited amounts, chosen for a distinctive taste. A blend mixes several coffees for a steady, balanced flavour, which usually keeps the price lower.' } },
      { h: { ar: 'السعر لكل 100 جم', en: 'Price per 100 g' }, p: { ar: 'اقسم سعر الكيس على وزنه واضربه في 100. ده بيخليك تقارن بين أكياس 250 جم و1 كجم، وبين محل ومحل، بشكل عادل.', en: 'Divide the bag price by its weight and multiply by 100. That lets you compare 250 g and 1 kg bags, and one shop with another, fairly.' } },
      { h: { ar: 'إيه اللي يستاهل تدفع فيه؟', en: 'What is worth paying for' }, p: { ar: 'تاريخ تحميص حديث أو كيس مقفول بصمام، منشأ ونكهات مكتوبة بوضوح، وحبوب كاملة لو عندك مطحنة. ده أهم من الاسم أو شكل الكيس.', en: 'A recent roast or a sealed valve bag, a clearly stated origin and tasting notes, and whole beans if you have a grinder. These matter more than the name or the packaging.' } },
    ],
    faq: [
      { q: { ar: 'سعر كيلو البن المختص في مصر كام؟', en: 'How much does a kilo of specialty coffee cost in Egypt?' }, a: { ar: 'بيختلف حسب المنشأ والنوع. الجدول في الصفحة دي فيه أسعار الكيلو والـ 250 جم الحالية لكل قهوة عندنا.', en: 'It depends on origin and type. The table on this page shows our current 250 g and 1 kg prices for every coffee.' } },
      { q: { ar: 'الكيلو أوفر من 250 جم؟', en: 'Is a kilo cheaper than 250 g bags?' }, a: { ar: 'قارن السعر لكل 100 جم في الجدول. ولو هتشرب الكيلو في شهر تقريباً، بيفضل طازة لو حفظته مقفول.', en: 'Compare the price per 100 g in the table. If you will finish the kilo in about a month, it stays fresh when kept sealed.' } },
    ],
    priceTable: true,
    updated: '2026-11-14',
  },
  {
    slug: 'ethiopian-coffee',
    emoji: '🇪🇹',
    title: { ar: 'القهوة الإثيوبي: طعمها إيه وتختار أنهي نوع؟', en: 'Ethiopian coffee: what it tastes like and which to choose' },
    description: { ar: 'ليه القهوة الإثيوبي مشهورة، والفرق بين جوجي وليمو، والمعالجة الطبيعية بتعمل إيه في الطعم.', en: 'Why Ethiopian coffee is famous, the difference between Guji and Limu, and what natural processing does to the taste.' },
    short: {
      ar: 'إثيوبيا موطن البن العربي، وقهوتها معروفة بنكهات الفواكه والزهور والشاي. جوجي غالباً أخف بنكهات توت وزهور ومشمش، وليمو بنكهات شوكولاتة داكنة وشاي أسود وبرتقال.',
      en: 'Ethiopia is the home of arabica coffee, and its coffees are known for fruit, floral and tea notes. Guji tends to be lighter with berry, floral and apricot notes; Limu brings dark chocolate, black tea and orange.',
    },
    sections: [
      { h: { ar: 'ليه القهوة الإثيوبي مختلفة؟', en: 'Why Ethiopian coffee is different' }, p: { ar: 'البن بيتزرع في إثيوبيا من مئات السنين، وفيه أصناف محلية كتير بتتسمى "هيرلوم". الارتفاع العالي والتنوع ده بيدوا نكهات فواكه وزهور مش بتلاقيها في مناطق تانية بنفس الوضوح.', en: 'Coffee has grown in Ethiopia for centuries, with many local varieties known as "heirloom". High altitude and that diversity give fruit and floral notes rarely found as clearly elsewhere.' } },
      { h: { ar: 'جوجي ولا ليمو؟', en: 'Guji or Limu?' }, p: { ar: 'جوجي (من هامبيلا) بنكهات توت وزهور ومشمش وزهر البرتقال وقوام رقيق: اختارها لو بتحب الطعم الفاكهي الواضح. ليمو بنكهات شوكولاتة داكنة وشاي أسود وسكر بني ولمسة برتقال: أنسب لو عايز فواكه مع حلاوة وقوام أتقل.', en: 'Guji (from Hambela) brings berries, florals, apricot and orange blossom with a delicate body: choose it for a clear fruity cup. Limu brings dark chocolate, black tea, brown sugar and a touch of orange: better if you want fruit with sweetness and more body.' } },
      { h: { ar: 'المعالجة الطبيعية', en: 'Natural processing' }, p: { ar: 'في المعالجة الطبيعية حبة البن بتنشف جوه الثمرة، فبتاخد حلاوة ونكهات فواكه أوضح. القهوتين الإثيوبي عندنا معالجتهم طبيعية.', en: 'In natural processing the bean dries inside the coffee cherry, picking up more sweetness and fruit. Both of our Ethiopian coffees are natural process.' } },
      { h: { ar: 'تحضّرها إزاي؟', en: 'How to brew it' }, p: { ar: 'الـ V60 والفلتر بيبيّنوا نكهات الفواكه أحسن حاجة، والفرنش بريس بيدي قوام أغنى. في الاسبريسو بتطلع شوت فاكهي ومختلف.', en: 'V60 and filter show the fruit best; a French press gives a richer body. As espresso it makes a fruity, distinctive shot.' } },
    ],
    faq: [
      { q: { ar: 'القهوة الإثيوبي حامضة؟', en: 'Is Ethiopian coffee sour?' }, a: { ar: 'فيها حموضة منعشة زي الفواكه، مش حمضان. لو حسيتها حامضة زيادة، اطحن أنعم شوية أو جرّب ليمو لأنها أحلى وأتقل.', en: 'It has a bright, fruit-like acidity, not sourness. If it tastes too sharp, grind a little finer or try Limu, which is sweeter and fuller.' } },
      { q: { ar: 'ينفع القهوة الإثيوبي في الكنكة؟', en: 'Can I use Ethiopian coffee in a kanaka?' }, a: { ar: 'ينفع، بس هتطلع أخف وأكتر فاكهية من القهوة التركي المعتادة. لو بتحب الطعم التقليدي اختار بلند بنكهات شوكولاتة.', en: 'Yes, but it will taste lighter and fruitier than usual Turkish coffee. For the traditional taste, choose a chocolatey blend.' } },
    ],
    related: { family: 'fruity' },
    updated: '2026-11-14',
  },
  {
    slug: 'moka-pot',
    brew: { method: 'moka', recipe: { ar: 'طحنة ناعمة متوسطة، املا السلة من غير ضغط، ونار هادية.', en: 'Fine-medium grind, a full basket without pressing, and a low heat.' } },
    emoji: '🔥',
    title: { ar: 'طريقة عمل القهوة في الموكا بوت خطوة بخطوة', en: 'How to make coffee in a moka pot, step by step' },
    description: { ar: 'الكمية والطحنة والنار لقهوة موكا بوت من غير مرارة، والفرق بينها وبين الاسبريسو، وأنهي بن يناسبها.', en: 'Dose, grind and heat for moka pot coffee without bitterness, how it differs from espresso, and which beans suit it.' },
    short: {
      ar: 'املأ الخزان مية سخنة لحد تحت صمام الأمان، واملأ السلة بن مطحون ناعم متوسط من غير ما تضغطه، وسيبها على نار هادية. أول ما القهوة تفتح لونها وتبدأ تكركر، شيلها من على النار.',
      en: 'Fill the base with hot water to just below the safety valve, fill the basket with fine-medium coffee without pressing it, and use a low heat. When the coffee turns pale and starts to gurgle, take it off the heat.',
    },
    sections: [
      { h: { ar: 'الخطوات', en: 'The steps' }, p: { ar: 'سخّن المية الأول وصبها في الخزان لحد تحت الصمام. ركّب السلة واملاها بن وسوّي الوش من غير ضغط. اقفل الموكا كويس وانت ماسك الجزء السخن بفوطة، وحطها على نار هادية والغطا مفتوح. القهوة هتطلع بالراحة، وأول ما لونها يفتح وتسمع كركرة شيلها وقلّبها وصبها.', en: 'Heat the water first and pour it into the base, up to just below the valve. Fit the basket, fill it with coffee and level it without pressing. Hold the hot base with a towel, screw the pot shut and put it on a low heat with the lid open. The coffee rises slowly; when it turns pale and gurgles, take it off, stir and pour.' } },
      { h: { ar: 'الطحنة والكمية', en: 'Grind and dose' }, p: { ar: 'الطحنة ناعم متوسط: أخشن من الاسبريسو وأنعم من الـ V60. الكمية بيحددها حجم السلة: املاها للآخر واستخدم مقاس الموكا المناسب لعدد الفناجين، لأن نص سلة بتطلع قهوة خفيفة.', en: 'Grind fine-medium: coarser than espresso and finer than V60. The basket sets the dose: fill it completely and use a pot size that matches the number of cups, since a half-full basket brews weak coffee.' } },
      { h: { ar: 'موكا بوت ولا اسبريسو؟', en: 'Moka pot or espresso?' }, p: { ar: 'الموكا بتطلع قهوة مركزة وتقيلة، بس بضغط أقل بكتير من مكنة الاسبريسو، فمش هتلاقي نفس الكريمة. لو بتحب اللاتيه في البيت من غير مكنة، الموكا مع لبن سخن بديل عملي.', en: 'A moka pot makes strong, heavy coffee, but at far lower pressure than an espresso machine, so you won’t get the same crema. For a latte at home without a machine, moka coffee with hot milk is a practical alternative.' } },
      { h: { ar: 'أنهي بن ينفع للموكا؟', en: 'Which beans suit a moka pot?' }, p: { ar: 'البلندات بنكهات الشوكولاتة والمكسرات وحموضة هادية بتطلع ناعمة في الموكا، سادة أو باللبن. القهوة الفاكهية تنفع برضه، بس حموضتها هتبان أكتر.', en: 'Blends with chocolate and nut notes and gentle acidity come out smooth in a moka pot, black or with milk. Fruity coffees work too, but their acidity shows more.' } },
    ],
    faq: [
      { q: { ar: 'قهوة الموكا بوت طالعة مرة، ليه؟', en: 'Why is my moka pot coffee bitter?' }, a: { ar: 'غالباً النار عالية، أو الطحنة ناعمة زيادة، أو الموكا فضلت على النار بعد الكركرة. هدّي النار واطحن أخشن شوية وشيلها بدري.', en: 'Usually the heat is too high, the grind is too fine, or the pot stayed on after gurgling. Lower the heat, grind a little coarser and take it off earlier.' } },
      { q: { ar: 'أضغط البن في السلة زي الاسبريسو؟', en: 'Should I tamp the coffee like espresso?' }, a: { ar: 'لأ. سوّي الوش بس. الضغط بيصعّب مرور المية وبيطلع قهوة مرة.', en: 'No, just level it. Pressing makes it hard for water to pass and gives bitter coffee.' } },
      { q: { ar: 'ليه مية سخنة مش ساقعة؟', en: 'Why start with hot water?' }, a: { ar: 'علشان الموكا تقعد وقت أقل على النار، فالبن في السلة ما يسخنش زيادة قبل ما القهوة تطلع.', en: 'The pot spends less time on the heat, so the coffee in the basket doesn’t overheat before it brews.' } },
    ],
    related: { family: 'chocolate' },
    updated: '2026-12-22',
  },
  {
    slug: 'brazilian-colombian-ethiopian-coffee',
    emoji: '🌍',
    title: { ar: 'الفرق بين القهوة البرازيلي والكولومبي والإثيوبي', en: 'Brazilian vs Colombian vs Ethiopian coffee: what is the difference?' },
    description: { ar: 'مقارنة بسيطة في الطعم والقوام والحموضة، وأنهي بن تختار لطريقة تحضيرك، بأسعار اليوم.', en: 'A simple comparison of taste, body and acidity, which one suits your brewing method, and today’s prices.' },
    short: {
      ar: 'البرازيلي غالباً مكسرات وشوكولاتة بحموضة منخفضة، والكولومبي غالباً متوازن بكراميل وفواكه، والإثيوبي غالباً فواكه وزهور وشاي. دي قاعدة عامة: النكهات المكتوبة على الكيس أدق من اسم البلد.',
      en: 'Brazilian coffee is usually nutty and chocolatey with low acidity, Colombian is usually balanced with caramel and fruit, and Ethiopian is usually fruity, floral and tea-like. These are general rules: the notes on the bag tell you more than the country.',
    },
    sections: [
      { h: { ar: 'القهوة البرازيلي', en: 'Brazilian coffee' }, p: { ar: 'لو بتحب القهوة الناعمة ابدأ بيها. البرازيل سيرادو عندنا بنكهات بندق محمص وقصب السكر وعين جمل، بحموضة منخفضة وقوام كريمي. بتنفع للاسبريسو والموكا والفرنش بريس، ومع اللبن.', en: 'Start here if you like smooth coffee. Our Brazil Cerrado has notes of roasted hazelnut, sugar cane and walnut, with low acidity and a creamy body. It suits espresso, moka pot and French press, and works with milk.' } },
      { h: { ar: 'القهوة الكولومبي', en: 'Colombian coffee' }, p: { ar: 'في النص بين الاتنين: حلاوة واضحة ومعاها فواكه. كولومبيا كاستيو من فالي ديل كاوكا بنكهات فواكه استوائية وكراميل باللبن ويوسفي ولمسة خشب البلوط، فهي أقرب للفواكه.', en: 'Between the two: clear sweetness with some fruit. Our Colombia Castillo from Valle del Cauca has notes of tropical fruit, milk caramel, tangerine and a touch of oak, so it leans fruity.' } },
      { h: { ar: 'القهوة الإثيوبي', en: 'Ethiopian coffee' }, p: { ar: 'الأخف والأكتر اختلافاً. إثيوبيا جوجي بنكهات توت وزهور ومشمش وزهر البرتقال، وإثيوبيا ليمو بنكهات شوكولاتة داكنة وشاي أسود وبرتقال. بتبان أحلى في الـ V60 والفلتر.', en: 'The lightest and most distinctive. Our Ethiopia Guji has berries, florals, apricot and orange blossom; Ethiopia Limu has dark chocolate, black tea and orange. Both show best in a V60 or filter.' } },
      { h: { ar: 'أختار أنهي؟', en: 'Which should I choose?' }, p: { ar: 'بتشربها باللبن أو اسبريسو: البرازيلي. عايز حلاوة مع فواكه: الكولومبي. بتحب الطعم الفاكهي وبتحضّر فلتر: الإثيوبي. ولو محتار، جرّب 250 جم من نوعين وقارن بينهم بنفس الطريقة.', en: 'With milk or as espresso: Brazilian. Sweetness with fruit: Colombian. A fruity cup from a filter: Ethiopian. If you are unsure, try 250 g of two of them and brew both the same way.' } },
    ],
    faq: [
      { q: { ar: 'أنهي أحسن للاسبريسو: البرازيلي ولا الكولومبي؟', en: 'Which is better for espresso, Brazilian or Colombian?' }, a: { ar: 'البرازيلي أسهل: حموضته منخفضة وقوامه كريمي، فالشوت بيطلع ناعم. الكولومبي بيدي شوت فاكهي أكتر، وممكن يحتاج ضبط.', en: 'Brazilian is easier: low acidity and a creamy body give a smooth shot. Colombian makes a fruitier shot and may need more adjusting.' } },
      { q: { ar: 'أنهي واحدة حموضتها أقل؟', en: 'Which has the lowest acidity?' }, a: { ar: 'البرازيلي في الغالب. الإثيوبي والكولومبي حموضتهم أوضح، زي طعم الفاكهة.', en: 'Usually Brazilian. Ethiopian and Colombian coffees have a clearer, fruit-like acidity.' } },
    ],
    priceTable: true,
    products: ['brazil-red-catuai', 'colombia-castillo', 'ethiopia-guji', 'ethiopia-limu'],
    updated: '2026-12-22',
  },
  {
    slug: 'low-acidity-chocolate-coffee',
    emoji: '🍫',
    title: { ar: 'قهوة حموضتها قليلة بنكهة الشوكولاتة: تختار أنهي؟', en: 'Low-acidity, chocolatey coffee: which one to choose' },
    description: { ar: '4 قهوات بنكهات شوكولاتة ومكسرات وحموضة هادية، والفرق بينهم في القوام والطعم، بأسعار اليوم.', en: 'Four coffees with chocolate and nut notes and gentle acidity, how they differ in body and taste, and today’s prices.' },
    short: {
      ar: 'لو مش بتحب الطعم الحامض، اختار نكهات شوكولاتة ومكسرات وحموضة منخفضة. عندنا أمبر وسيينا والبرازيل سيرادو حموضتهم منخفضة، وكروم حموضته خفيفة وقوامه الأتقل.',
      en: 'If you don’t enjoy sharp coffee, look for chocolate and nut notes with low acidity. Our Amber, Sienna and Brazil Cerrado are low in acidity; Chrome is mild, with the fullest body.',
    },
    sections: [
      { h: { ar: 'أمبر بلند', en: 'Amber Blend' }, p: { ar: 'شوكولاتة داكنة وعسل أسود وبندق محمص، بقوام غني وحموضة منخفضة. اختاره لو عايز طعم شوكولاتة واضح.', en: 'Dark chocolate, molasses and roasted hazelnut, with a rich body and low acidity. Choose it for a clear chocolate taste.' } },
      { h: { ar: 'كروم بلند', en: 'Chrome Blend' }, p: { ar: 'كراميل وشوكولاتة داكنة ومكسرات محمصة، بقوام غني وممتلئ وحموضة خفيفة. حلو سادة أو باللبن.', en: 'Caramel, dark chocolate and roasted nuts, with a full, rich body and mild acidity. Great black or with milk.' } },
      { h: { ar: 'سيينا بلند', en: 'Sienna Blend' }, p: { ar: 'سكر بني وكاكاو ومكسرات محمصة، بقوام متوسط وحموضة منخفضة. أخف من أمبر وكروم.', en: 'Brown sugar, cocoa and roasted nuts, with a medium body and low acidity. Lighter than Amber and Chrome.' } },
      { h: { ar: 'البرازيل سيرادو', en: 'Brazil Cerrado' }, p: { ar: 'بندق محمص وقصب السكر وعين جمل، بحموضة منخفضة وقوام كريمي. اختارها لو عايز قهوة أحادية المصدر وطعمها مكسرات أكتر من شوكولاتة.', en: 'Roasted hazelnut, sugar cane and walnut, with low acidity and a creamy body. Choose it for a single origin that is nuttier than it is chocolatey.' } },
      { h: { ar: 'التحضير بيفرق برضه', en: 'Brewing matters too' }, p: { ar: 'لو القهوة طلعت حامضة، غالباً محتاجة استخلاص أكتر: اطحن أنعم شوية أو زوّد وقت التحضير. الكنكة والموكا والفرنش بريس بيبيّنوا الشوكولاتة والقوام.', en: 'If a cup tastes sour, it usually needs more extraction: grind a little finer or brew a little longer. A kanaka, moka pot or French press brings out chocolate and body.' } },
    ],
    faq: [
      { q: { ar: 'يعني إيه حموضة منخفضة في القهوة؟', en: 'What does low acidity mean in coffee?' }, a: { ar: 'وصف للطعم: مفيش لسعة زي الليمون أو الفاكهة، والطعم أقرب للشوكولاتة والمكسرات. مش معلومة صحية.', en: 'It describes the taste: no lemony or fruity sharpness, and flavours closer to chocolate and nuts. It is not a health claim.' } },
      { q: { ar: 'نكهة الشوكولاتة مضافة؟', en: 'Is the chocolate flavour added?' }, a: { ar: 'لأ. دي نكهة طبيعية بتظهر من البن نفسه ومن التحميص، من غير أي إضافات.', en: 'No. It is a natural note that comes from the beans and the roasting, with nothing added.' } },
    ],
    priceTable: true,
    products: ['amber', 'chrome', 'sienna', 'brazil-red-catuai'],
    updated: '2026-12-22',
  },
  {
    slug: 'coffee-gift-egypt',
    emoji: '🎁',
    title: { ar: 'هدية لحد بيحب القهوة: تختار إيه؟', en: 'A coffee gift in Egypt: what to choose' },
    description: { ar: 'إزاي تختار هدية قهوة مختصة في مصر: اعرف بيحضّرها إزاي، وامتى تختار بوكس فيه كذا نوع.', en: 'How to choose a specialty coffee gift in Egypt: check how they brew, and when a mixed box is the safer choice.' },
    short: {
      ar: 'لو مش عارف ذوقه، هات له كذا نوع صغير بدل كيس كبير واحد. صندوق الاكتشاف عندنا فيه 3 أكياس 250 جم: كروم وإثيوبيا ليمو والبرازيل سيرادو. القهوة حبوب كاملة، فاتأكد إن عنده مطحنة.',
      en: 'If you don’t know their taste, give a few small bags instead of one big one. Our discovery box has three 250 g bags: Chrome, Ethiopia Limu and Brazil Cerrado. They are whole beans, so check that they have a grinder.',
    },
    sections: [
      { h: { ar: 'اسأل عن المطحنة الأول', en: 'Check for a grinder first' }, p: { ar: 'إحنا بنبيع حبوب كاملة بس. لو معندوش مطحنة، يقدر يطحنها عند أي محل بن قريب منه على طريقته. ولو بيستخدم مكنة كبسولات، الحبوب مش هتنفعه.', en: 'We sell whole beans only. Without a grinder, they can have a local coffee shop grind the beans for their method. If they only use a capsule machine, beans won’t work for them.' } },
      { h: { ar: 'اختار حسب هو بيشربها إزاي', en: 'Match how they drink it' }, p: { ar: 'بيشربها باللبن أو اسبريسو؟ اختار بلند بنكهات شوكولاتة وكراميل زي كروم. بيعمل V60 أو فلتر؟ هيستمتع أكتر بقهوة أحادية المصدر زي إثيوبيا.', en: 'With milk, or as espresso? Pick a blend with chocolate and caramel notes, such as Chrome. V60 or filter? They will enjoy a single origin more, such as one from Ethiopia.' } },
      { h: { ar: 'مش عارف ذوقه؟ هات كذا نوع', en: 'Not sure? Give variety' }, p: { ar: 'تلات قهوات مختلفة أحسن من كيلو من نوع واحد ممكن ميعجبوش. في صندوق الاكتشاف: كروم كراميل وشوكولاتة، وليمو شوكولاتة وشاي أسود وبرتقال، وسيرادو بندق وقصب السكر.', en: 'Three different coffees beat a kilo of one they may not like. In the discovery box, Chrome is caramel and chocolate, Limu is chocolate, black tea and orange, and Cerrado is hazelnut and sugar cane.' } },
      { h: { ar: 'اطلبها بدري وعلى عنوانك', en: 'Order early, to your own address' }, p: { ar: 'التوصيل بياخد 2–4 أيام، والدفع كاش للمندوب. فالأسهل تستلمها إنت الأول وبعدين تديها بإيدك، علشان محدش يدفع تمن هديته.', en: 'Delivery takes 2–4 days and payment is cash to the courier. It is easiest to receive it yourself and hand it over, so nobody pays for their own gift.' } },
    ],
    faq: [
      { q: { ar: 'صندوق الاكتشاف فيه إيه؟', en: 'What is in the discovery box?' }, a: { ar: '3 أكياس، كل كيس 250 جم حبوب كاملة: كروم بلند، وإثيوبيا ليمو، والبرازيل سيرادو.', en: 'Three bags of whole beans, 250 g each: Chrome Blend, Ethiopia Limu and Brazil Cerrado.' } },
      { q: { ar: 'القهوة تتشرب خلال قد إيه؟', en: 'How soon should they drink it?' }, a: { ar: 'غالباً بتبقى أحلى خلال 2–4 أسابيع من فتح الكيس. يفتح كيس كيس، ويسيب الباقي مقفول.', en: 'It usually tastes best within 2–4 weeks of opening. Open one bag at a time and keep the others sealed.' } },
    ],
    products: ['chrome', 'ethiopia-limu', 'brazil-red-catuai'],
    box: 'discovery_box',
    updated: '2026-12-23',
  },
  {
    slug: 'specialty-vs-commercial-coffee',
    emoji: '⚖️',
    title: { ar: 'الفرق بين البن المختص والبن التجاري', en: 'Specialty vs commercial coffee: what is the difference?' },
    description: { ar: 'يعني إيه بن مختص، وإيه حكاية الـ 80 درجة، وإزاي تفرّق بينه وبين البن التجاري قبل ما تشتري في مصر.', en: 'What specialty coffee means, what the 80-point score is, and how to tell it from commercial coffee before you buy in Egypt.' },
    short: {
      ar: 'البن المختص هو اللي بياخد 80 درجة أو أكتر من 100 في اختبار تذوق متخصص، وعيوبه قليلة. البن التجاري بيتباع بكميات كبيرة، وغالباً من غير تفاصيل عن مصدره، وبيركّز على السعر وثبات الطعم.',
      en: 'Specialty coffee is generally defined as coffee that scores 80 or more out of 100 in a professional tasting, with very few defects. Commercial coffee is sold in volume, often with little detail about its origin, and focuses on price and a steady taste.',
    },
    sections: [
      { h: { ar: 'يعني إيه 80 درجة؟', en: 'What does 80 points mean?' }, p: { ar: 'متذوقين مدربين بيقيّموا الريحة والنكهة والحموضة والقوام والتوازن، وبيدوا البن درجة من 100. من 80 وطالع هو الحد المتعارف عليه للبن المختص. الدرجة بتوصف الجودة، مش بتقول هيعجبك ولا لأ.', en: 'Trained tasters rate aroma, flavour, acidity, body and balance, and give the coffee a score out of 100. From 80 up is the widely accepted line for specialty. The score describes quality; it does not say whether you will like it.' } },
      { h: { ar: 'المعلومات اللي على الكيس', en: 'What the bag tells you' }, p: { ar: 'البن المختص غالباً مكتوب عليه البلد، وأحياناً المنطقة والسلالة وطريقة المعالجة والنكهات. البن التجاري غالباً مكتوب عليه درجة التحميص أو "سادة" و"محوّج" بس.', en: 'Specialty bags usually name the country, and sometimes the region, variety, process and tasting notes. Commercial bags often give only the roast level, or whether it is plain or spiced.' } },
      { h: { ar: 'الطعم', en: 'The taste' }, p: { ar: 'في البن المختص بتلاقي نكهات واضحة ومختلفة من بلد لبلد: شوكولاتة ومكسرات، أو فواكه وزهور. البن التجاري طعمه أقرب لبعضه، وكتير منه تحميصه أغمق.', en: 'Specialty coffee shows clear flavours that change from place to place: chocolate and nuts, or fruit and flowers. Commercial coffees taste more alike, and many are roasted darker.' } },
      { h: { ar: 'السعر، وامتى يستاهل', en: 'Price, and when it is worth it' }, p: { ar: 'البن المختص أغلى. لو بتشرب قهوتك محوّجة أو بسكر كتير، ممكن الفرق ميبانش قوي. لو بتشربها سادة أو V60 أو اسبريسو، الفرق بيبان أكتر. جرّب 250 جم قبل ما تاخد كيلو.', en: 'Specialty costs more. If you drink coffee spiced or with a lot of sugar, you may not notice much difference. Black, in a V60 or as espresso, it shows more. Try 250 g before you buy a kilo.' } },
    ],
    faq: [
      { q: { ar: 'البن المختص يعني أرابيكا؟', en: 'Does specialty mean arabica?' }, a: { ar: 'مش بالظبط. معظم البن المختص أرابيكا، بس مش كل أرابيكا مختص. اللي بيفرق هو الجودة ودرجة التذوق، مش كلمة "أرابيكا" على الكيس.', en: 'Not exactly. Most specialty coffee is arabica, but not all arabica is specialty. What counts is the quality and tasting score, not the word "arabica" on the bag.' } },
      { q: { ar: 'ينفع أعمل قهوة تركي ببن مختص؟', en: 'Can I make Turkish coffee with specialty beans?' }, a: { ar: 'آه، بطحنة ناعمة جداً. النكهات بتاعة الشوكولاتة والمكسرات بتطلع حلوة في الكنكة.', en: 'Yes, ground extra fine. Chocolate and nut flavours work well in a kanaka.' } },
    ],
    related: { category: 'single-origin' },
    updated: '2026-12-23',
  },
  {
    slug: 'egyptian-coffee',
    emoji: '🇪🇬',
    title: { ar: 'القهوة المصري: سادة ولا مظبوط ولا زيادة؟', en: 'Egyptian coffee: how to order it and make it at home' },
    description: { ar: 'يعني إيه سادة وعالريحة ومظبوط وزيادة، والفرق بين القهوة المصري والتركي، وإزاي تعملها في البيت.', en: 'What Egyptian coffee is, how it compares with Turkish coffee, what sada, mazboot and ziyada mean, and how to make it at home.' },
    short: {
      ar: 'القهوة المصري بتتعمل في الكنكة زي التركي: بن مطحون ناعم جداً ومية وسكر على نار هادية، وبتتقدم بالوش من غير تصفية. السكر بيتحدد قبل التحضير: سادة من غير سكر، عالريحة سكر خفيف، مظبوط متوسط، وزيادة سكر كتير.',
      en: 'Egyptian coffee (ahwa) is made like Turkish coffee: very finely ground coffee, water and sugar heated slowly in a small pot called a kanaka, then served unfiltered with its foam. You choose the sugar when you order: sada (none), ariha (a little), mazboot (medium) or ziyada (very sweet).',
    },
    sections: [
      { h: { ar: 'تطلبها إزاي؟', en: 'How to order coffee in Egypt' }, p: { ar: 'السكر بيتحط مع البن قبل النار، فلازم تحدده وانت بتطلب: "قهوة سادة"، "عالريحة"، "مظبوط" أو "زيادة". لو أول مرة، ابدأ بمظبوط. وممكن تطلبها "محوجة"، يعني البن عليه حبهان أو توابل.', en: 'The sugar goes in before brewing, so say how sweet you want it: "ahwa sada" (no sugar), "ariha" (a hint), "mazboot" (medium) or "ziyada" (extra sweet). For a first cup, try mazboot. You can also ask for it "mehawega", which means the coffee is blended with cardamom or other spices.' } },
      { h: { ar: 'مصري ولا تركي؟', en: 'Egyptian or Turkish coffee?' }, p: { ar: 'الطريقة واحدة تقريباً: طحنة زي البودرة، كنكة، ونار هادية. الفرق في الكلام أكتر من التحضير: أسماء السكر، ودرجة التحميص، والتحويجة. علشان كده ناس كتير في مصر بتقول "قهوة تركي" على نفس الفنجان.', en: 'The method is almost the same: a powder-fine grind, a small pot and a low heat. The differences are mostly in the words for sugar, the roast and the spices. That is why many people in Egypt call the same cup "Turkish coffee".' } },
      { h: { ar: 'إزاي تعملها في البيت؟', en: 'How to make it at home' }, p: { ar: 'لكل فنجان (70–80 مل): مية ساقعة، حوالي 7 جم بن مطحون ناعم جداً، والسكر على ذوقك. قلّب قبل النار، وبعدها سيبها على نار هادية لحد ما الوش يعلى، وشيلها قبل ما تغلي. وزّع الوش على الفناجين، صب، واستنى دقيقة لحد ما البن ينزل تحت.', en: 'For each small cup (70–80 ml): cold water, about 7 g of extra-fine coffee and sugar to taste. Stir before heating, then keep the heat low until the foam rises, and take it off before it boils. Share the foam between the cups, pour, and wait a minute for the grounds to settle. Don’t drink the last sip: that is the grounds.' } },
      { h: { ar: 'أنهي بن تختار؟', en: 'Which beans to choose' }, p: { ar: 'اختار بن بنكهات شوكولاتة ومكسرات وحموضة هادية، زي كروم أو أمبر. قهوتنا حبوب كاملة ومن غير تحويجة: اطحنها "تركي" عند أي محل بن قريب منك، وضيف حبهان لو بتحبه.', en: 'Pick coffee with chocolate and nut notes and gentle acidity, such as our Chrome or Amber blends. We sell whole beans without spices, so ask a local coffee shop to grind them for Turkish coffee, and add cardamom if you like it.' } },
    ],
    faq: [
      { q: { ar: 'يعني إيه قهوة مظبوط؟', en: 'What does mazboot mean?' }, a: { ar: 'سكر متوسط: لا سادة ولا مسكرة زيادة. وكمية السكر بتختلف شوية من مكان للتاني.', en: 'It means "just right": medium sweet. The exact amount of sugar varies a little from place to place.' } },
      { q: { ar: 'القهوة المصري بتتصفى؟', en: 'Is Egyptian coffee filtered?' }, a: { ar: 'لأ. البن بينزل في قاع الفنجان، فسيبها دقيقة قبل ما تشرب.', en: 'No. The grounds settle at the bottom of the cup, so let it rest for a minute before drinking.' } },
      { q: { ar: 'أجيب بن من مصر هدية؟', en: 'Can I take Egyptian-roasted coffee home as a gift?' }, a: { ar: 'أيوه. الحبوب الكاملة في كيس مقفول بتستحمل السفر أحسن من المطحون. راجع قواعد دخول الأكل في البلد اللي مسافرلها.', en: 'Yes. Whole beans in a sealed bag travel better than ground coffee. Check the food rules of the country you are flying to.' } },
    ],
    products: ['chrome', 'amber', 'sienna'],
    updated: '2026-12-25',
  },
  {
    slug: 'cold-brew',
    emoji: '🧊',
    title: { ar: 'طريقة عمل الكولد برو في البيت', en: 'How to make cold brew coffee at home' },
    description: { ar: 'كولد برو بـ 100 جم بن و800 مل مية: الطحنة، والوقت، والتخفيف، والحفظ، وأنهي بن ينفع.', en: 'Cold brew with 100 g of coffee and 800 ml of water: grind, time, diluting, storing, and which beans suit it.' },
    short: {
      ar: 'اخلط 100 جم بن مطحون خشن جداً مع 800 مل مية ساقعة، وسيبهم في التلاجة 12–18 ساعة، وبعدين صفّيهم. ده مركّز: خفّفه بنفس الكمية مية أو لبن وتلج.',
      en: 'Mix 100 g of extra-coarse coffee with 800 ml of cold water, leave it in the fridge for 12–18 hours, then strain it. This makes a concentrate: dilute it with the same amount of water or milk, over ice.',
    },
    sections: [
      { h: { ar: 'الخطوات', en: 'The steps' }, p: { ar: 'حط البن في برطمان نضيف، صب المية وقلّب لحد ما كل البن يتبل. اقفله وسيبه في التلاجة 12–18 ساعة. صفّيه بمصفاة ناعمة وبعدها بفلتر ورق أو قماشة نضيفة.', en: 'Put the coffee in a clean jar, add the water and stir until all the coffee is wet. Close it and leave it in the fridge for 12–18 hours. Strain it through a fine sieve, then through a paper filter or a clean cloth.' } },
      { h: { ar: 'النسبة', en: 'The ratio' }, p: { ar: 'للمركّز: 1 جم بن لكل 8 جم مية (100 جم لـ 800 مل). لو عايزها جاهزة للشرب من غير تخفيف: 1 لكل 12 تقريباً (70 جم لـ 840 مل). وظبطها على ذوقك المرة الجاية.', en: 'For a concentrate use 1 g of coffee to 8 g of water (100 g to 800 ml). For cold brew you drink without diluting, use about 1 to 12 (70 g to 840 ml). Adjust to taste next time.' } },
      { h: { ar: 'كولد برو ولا قهوة مثلجة؟', en: 'Cold brew or iced coffee?' }, p: { ar: 'الكولد برو بيتنقع في مية ساقعة ساعات، فطعمه ناعم وحموضته هادية. القهوة المثلجة بتتحضر سخنة وتتصب على تلج، فبتبقى أسرع ونكهاتها أوضح.', en: 'Cold brew steeps in cold water for hours, so it tastes smooth with gentle acidity. Iced coffee is brewed hot and poured over ice, so it is quicker and its flavours are brighter.' } },
      { h: { ar: 'أنهي بن ينفع؟', en: 'Which beans to use' }, p: { ar: 'نكهات الشوكولاتة والمكسرات زي البرازيل سيرادو أو كروم بتدي كولد برو ناعم وحلو مع اللبن. إثيوبيا جوجي بتدي كوباية أخف وفاكهية، أحلى من غير لبن.', en: 'Chocolate and nut notes, such as Brazil Cerrado or our Chrome blend, make a smooth cold brew that works with milk. Ethiopia Guji makes a lighter, fruity one that is better black.' } },
    ],
    faq: [
      { q: { ar: 'الكولد برو يقعد قد إيه في التلاجة؟', en: 'How long does cold brew keep in the fridge?' }, a: { ar: 'المركّز حوالي أسبوع في إزازة مقفولة بعد التصفية. لو خففته، اشربه في يومين.', en: 'The strained concentrate keeps for about a week in a closed bottle. Once diluted, drink it within two days.' } },
      { q: { ar: 'ينفع أنقعه بره التلاجة؟', en: 'Can I steep it outside the fridge?' }, a: { ar: 'في حر مصر التلاجة أضمن.', en: 'In Egypt’s heat, the fridge is the safer choice.' } },
      { q: { ar: 'ليه الكولد برو طالع خفيف؟', en: 'Why is my cold brew weak?' }, a: { ar: 'غالباً البن قليل أو الوقت قصير أو خففته زيادة. زوّد البن الأول قبل ما تطحن أنعم.', en: 'Usually too little coffee, too short a steep, or too much diluting. Add more coffee before you try a finer grind.' } },
    ],
    products: ['brazil-red-catuai', 'chrome', 'ethiopia-guji'],
    updated: '2026-12-25',
  },
  {
    slug: 'brazilian-coffee',
    emoji: '🇧🇷',
    title: { ar: 'القهوة البرازيلي: طعمها إيه وتنفع لإيه؟', en: 'Brazilian coffee: what it tastes like and how to brew it' },
    description: { ar: 'ليه القهوة البرازيلي ناعمة بنكهات مكسرات وشوكولاتة، وإيه اللي يميز سيرادو، وتحضّرها إزاي.', en: 'Why Brazilian coffee is smooth and nutty, what makes the Cerrado region special, and how to brew it.' },
    short: {
      ar: 'القهوة البرازيلي غالباً ناعمة، بنكهات مكسرات وشوكولاتة وحلاوة وحموضة منخفضة. علشان كده بتنفع للاسبريسو والموكا والفرنش بريس ومع اللبن.',
      en: 'Brazilian coffee is usually smooth, with nut and chocolate notes, natural sweetness and low acidity. That makes it an easy choice for espresso, moka pot, French press and milk drinks.',
    },
    sections: [
      { h: { ar: 'ليه طعمها كده؟', en: 'Why it tastes this way' }, p: { ar: 'البرازيل أكبر منتج للبن في العالم. كتير من مزارعها على ارتفاعات أقل من إثيوبيا وكولومبيا، وكتير من البن بينشف جوه الثمرة. ده بيدي حموضة أهدى وقوام أتقل وحلاوة أوضح.', en: 'Brazil is the world’s largest coffee producer. Many of its farms sit lower than those in Ethiopia or Colombia, and much of the coffee dries inside the cherry. Both tend to give gentler acidity, more body and clear sweetness.' } },
      { h: { ar: 'يعني إيه سيرادو؟', en: 'What is Cerrado?' }, p: { ar: 'سيرادو مينيرو منطقة في ولاية ميناس جيرايس، صيفها ممطر وشتاها ناشف وقت الحصاد، فالبن بينشف كويس. وهي أول منطقة بن في البرازيل تاخد "تسمية منشأ" محمية.', en: 'Cerrado Mineiro is a region in the state of Minas Gerais with wet summers and dry winters. The dry harvest season helps the coffee dry evenly. It was the first coffee region in Brazil to earn a protected Denomination of Origin.' } },
      { h: { ar: 'البرازيل سيرادو عندنا', en: 'Our Brazil Cerrado' }, p: { ar: 'بنكهات بندق محمص وقصب السكر وعين جمل، بحموضة منخفضة وقوام كريمي. بنبيعها حبوب كاملة 250 جم و1 كجم.', en: 'It has notes of roasted hazelnut, sugar cane and walnut, with low acidity and a creamy body. We sell it as whole beans in 250 g and 1 kg.' } },
      { h: { ar: 'تحضّرها إزاي؟', en: 'How to brew it' }, p: { ar: 'اسبريسو: 18 جم بن يطلعوا حوالي 36 جم قهوة. فرنش بريس: 30 جم لكل 500 مل و4 دقايق. وفي الكنكة بتدي فنجان ناعم بطحنة ناعمة جداً.', en: 'Espresso: 18 g of coffee for about 36 g in the cup. French press: 30 g per 500 ml for 4 minutes. Ground extra fine, it also makes a smooth Turkish coffee.' } },
    ],
    faq: [
      { q: { ar: 'القهوة البرازيلي تقيلة؟', en: 'Is Brazilian coffee strong?' }, a: { ar: 'قوامها ممتلئ وطعمها ناعم. "تقيلة" بتعتمد أكتر على كمية البن وطريقة التحضير.', en: 'It has a full body and a smooth taste. How strong the cup is depends more on how much coffee you use and how you brew it.' } },
      { q: { ar: 'تنفع مع اللبن؟', en: 'Is it good with milk?' }, a: { ar: 'أيوه، نكهات المكسرات والحلاوة بتبان كويس مع اللبن.', en: 'Yes. Its nutty sweetness still comes through in milk.' } },
    ],
    products: ['brazil-red-catuai'],
    updated: '2026-12-25',
  },
  {
    slug: 'colombian-coffee',
    emoji: '🇨🇴',
    title: { ar: 'القهوة الكولومبي: طعمها إيه ويعني إيه كاستيو؟', en: 'Colombian coffee: what it tastes like and what Castillo means' },
    description: { ar: 'طعم القهوة الكولومبي، وسلالة كاستيو، ومنطقة فالي ديل كاوكا، وأحسن طرق لتحضيرها.', en: 'How Colombian coffee tastes, what the Castillo variety is, where Valle del Cauca is, and how to brew it.' },
    short: {
      ar: 'القهوة الكولومبي غالباً متوازنة: حلاوة كراميل، وفواكه، وحموضة واضحة من غير ما تبقى حادة. بتنفع للفلتر والـ V60 والفرنش بريس، وللاسبريسو لو بتحب الشوت الفاكهي.',
      en: 'Colombian coffee is usually balanced: caramel sweetness, some fruit, and a clear but gentle acidity. It suits filter, V60 and French press, and espresso if you like a fruitier shot.',
    },
    sections: [
      { h: { ar: 'ليه متوازنة؟', en: 'Why it tastes balanced' }, p: { ar: 'البن الكولومبي أرابيكا بيتزرع على جبال الأنديز. الارتفاع بيخلي الثمرة تستوي على مهلها، فبتجمع حلاوة وحموضة مع بعض. والطعم بيختلف من منطقة للتانية.', en: 'Colombia grows arabica on the slopes of the Andes. At altitude the cherries ripen slowly and build both sweetness and acidity. The taste still changes from one region to the next.' } },
      { h: { ar: 'يعني إيه كاستيو؟', en: 'What is Castillo?' }, p: { ar: 'كاستيو سلالة بن طوّرها مركز أبحاث القهوة الكولومبي (سينيكافيه) علشان تقاوم مرض صدأ أوراق البن، واتوزعت على المزارعين من 2005. النهارده من أكتر السلالات زراعة في كولومبيا.', en: 'Castillo is a coffee variety developed by Cenicafé, Colombia’s coffee research centre, to resist coffee leaf rust. It was released to farmers in 2005 and is now one of the most widely planted varieties in the country.' } },
      { h: { ar: 'كولومبيا كاستيو عندنا', en: 'Our Colombia Castillo' }, p: { ar: 'من فالي ديل كاوكا في غرب كولومبيا، بنكهات فواكه استوائية وكراميل باللبن ويوسفي ولمسة خشب البلوط. يعني أقرب للفواكه من البرازيلي.', en: 'It comes from Valle del Cauca in western Colombia, with notes of tropical fruit, milk caramel, tangerine and a touch of oak, so it is fruitier than our Brazilian coffee.' } },
      { h: { ar: 'تحضّرها إزاي؟', en: 'How to brew it' }, p: { ar: 'V60: 15 جم بن لـ 250 مل مية بحرارة 92–96 درجة، في 2:30–3:30 دقيقة. فرنش بريس: 30 جم لـ 500 مل و4 دقايق لو عايز قوام أكتر.', en: 'V60: 15 g of coffee to 250 ml of water at 92–96°C, in 2:30–3:30 minutes. French press: 30 g to 500 ml for 4 minutes if you want more body.' } },
    ],
    faq: [
      { q: { ar: 'كولومبي ولا برازيلي؟', en: 'Colombian or Brazilian coffee?' }, a: { ar: 'كولومبي لو بتحب الفواكه وبتشرب فلتر. برازيلي لو بتحب المكسرات والحموضة القليلة أو بتشربها باللبن.', en: 'Colombian if you like some fruit and brew filter. Brazilian if you prefer nutty, low-acidity coffee or drink it with milk.' } },
      { q: { ar: 'تنفع للاسبريسو؟', en: 'Is it good for espresso?' }, a: { ar: 'أيوه، بس الشوت هيطلع فاكهي أكتر وممكن يحتاج ضبط للطحنة.', en: 'Yes, but the shot will be fruitier and you may need to adjust the grind.' } },
    ],
    products: ['colombia-castillo'],
    updated: '2026-12-25',
  },
];

const BY_NICHE: Record<string, Guide[]> = { coffee: COFFEE };

export const guidesFor = (niche: string): Guide[] => BY_NICHE[niche] ?? [];
/** Reading time in minutes (about 180 words a minute), for guide cards. */
export const readMinutes = (g: Guide, lang: 'ar' | 'en') => Math.max(1, Math.round([g.short, ...g.sections.map((x) => x.p), ...g.faq.map((f) => f.a)].map((x) => x[lang]).join(' ').split(/\s+/).length / 180));

/** Brewing pages for a coffee, in the order its taste family is best in. */
export const brewGuides = (niche: string, methods: string[] = []) => methods.flatMap((m) => guidesFor(niche).filter((g) => g.brew?.method === m));
/** Other pages worth reading for a coffee: those about it first, then the general ones. */
export const guidesAbout = (niche: string, slug: string, max = 3) => {
  const all = guidesFor(niche);
  const general = ['choose-specialty-coffee', 'grind-size-guide', 'keep-coffee-fresh'];
  return [...all.filter((g) => g.products?.includes(slug)), ...general.flatMap((x) => all.filter((g) => g.slug === x))].slice(0, max);
};

export const guideBySlug = (niche: string, slug: string) => guidesFor(niche).find((g) => g.slug === slug) ?? null;
