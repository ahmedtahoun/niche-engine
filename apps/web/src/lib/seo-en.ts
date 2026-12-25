// English titles and descriptions for search results and AI answers, per store and page.
// The page keeps its own heading; this is only what Google shows. Written around what people in Egypt
// type in English ("coffee beans egypt", "espresso beans egypt", "coffee beans price in egypt").
// Titles get " · Cairo Roast" added, so keep them under about 50 characters; descriptions under 160.
// No "best in Egypt" claims about our own coffee. Product and box pages build theirs in lib/product-ld.ts.
export interface SeoText { title: string; description: string }

const COFFEE: Record<string, SeoText> = {
  '/guide': { title: 'Coffee Guides: Beans, Brewing and Prices in Egypt', description: 'Clear answers on choosing coffee beans in Egypt, today’s prices, and how to brew Turkish coffee, espresso, V60, French press, moka pot and cold brew.' },
  '/about': { title: 'Coffee History in Cairo: a 500-Year-Old Story', description: 'How coffee reached Cairo with Yemeni students at Al-Azhar, and how Cairo Roast carries the story on with specialty coffee from Egyptian roasters.' },
  '/notes': { title: 'Coffee Tasting Notes Explained, One by One', description: 'What caramel, apricot or orange blossom on a coffee bag really means, when you notice it, and which coffee beans have each note.' },
  '/shipping': { title: 'Coffee Delivery in Cairo and Across Egypt', description: 'Coffee beans delivered to Cairo, Giza, Alexandria and every governorate in Egypt. Delivery fees, times and cash on delivery explained.' },
  '/returns': { title: 'Returns and Exchanges', description: 'How returns work at Cairo Roast: unopened, full-price bags within 14 days, and what to do if your order arrives wrong or damaged.' },
  '/privacy': { title: 'Privacy Policy', description: 'What Cairo Roast collects when you order coffee, what we use it for, and how to ask us to delete it. We never sell your data.' },
  '/terms': { title: 'Terms and Conditions', description: 'The terms for ordering specialty coffee from Cairo Roast in Egypt: prices, payment, delivery, returns and your account.' },
  '/sell': { title: 'Sell Your Coffee Online in Egypt', description: 'For coffee roasters in Egypt: you roast, we bring the customers, deliver and collect the cash. Start from your phone on Telegram.' },
  '/guide/choose-specialty-coffee': { title: 'How to Choose the Best Coffee Beans in Egypt', description: 'Find the best coffee beans for you by taste, body, acidity and brewing method, with simple tips for buying specialty coffee in Egypt.' },
  '/guide/blend-vs-single-origin': { title: 'Coffee Blend vs Single Origin: Which to Buy?', description: 'Blends are balanced and easy for espresso and milk. Single origins show one place’s character. How they taste and when to choose each.' },
  '/guide/grind-size-guide': { title: 'Coffee Grind Size Chart for Every Brew Method', description: 'The right grind for Turkish coffee, espresso, moka pot, V60, drip, French press and cold brew, and how to tell if yours is wrong.' },
  '/guide/keep-coffee-fresh': { title: 'How to Store Coffee Beans in Hot Weather', description: 'How to keep coffee beans fresh at home in Egypt’s heat, why the fridge is a bad idea, and how long an open bag tastes good.' },
  '/guide/turkish-coffee-kanaka': { title: 'How to Make Turkish Coffee in a Kanaka', description: 'Make Turkish coffee with a thick foam: how many grams per cup, how fine to grind, how hot, and which coffee beans to use.' },
  '/guide/buy-specialty-coffee-online-egypt': { title: 'Buy Coffee Beans Online in Egypt: What to Check', description: 'What to check before buying specialty coffee online in Egypt: roaster, origin, tasting notes, size, delivery fee and cash on delivery.' },
  '/guide/espresso-beans-home': { title: 'Espresso Beans in Egypt: How to Choose', description: 'Which coffee beans suit a home espresso machine, what to look for when buying in Egypt, and the grind and dose for a good first shot.' },
  '/guide/v60-pour-over': { title: 'V60 Coffee Recipe: Dose, Grind and Timing', description: 'A simple V60 recipe with 15 g of coffee and 250 ml of water: grind, temperature, pouring and timing, and which beans to choose.' },
  '/guide/french-press': { title: 'French Press Coffee: How Many Grams and How Long', description: 'How much coffee to use in a French press, how coarse to grind, how long to brew, and how to avoid sludge in the cup.' },
  '/guide/roast-levels': { title: 'Light vs Medium vs Dark Roast Coffee', description: 'How roast level changes the flavour, acidity and body of coffee, and how to pick the one you will enjoy.' },
  '/guide/specialty-coffee-prices-egypt': { title: 'Coffee Beans Price in Egypt Today', description: 'Today’s specialty coffee beans prices in Egypt at Cairo Roast: 250 g, 1 kg and per 100 g, and why some coffees cost more than others.' },
  '/guide/ethiopian-coffee': { title: 'Ethiopian Coffee Beans: Guji vs Limu', description: 'What Ethiopian coffee tastes like, the difference between Guji and Limu, what natural process means, and how to brew it.' },
  '/guide/moka-pot': { title: 'Moka Pot Coffee: How to Brew It Without Bitterness', description: 'Moka pot coffee step by step: water level, grind and heat, how it differs from espresso, and which coffee beans suit it.' },
  '/guide/brazilian-colombian-ethiopian-coffee': { title: 'Brazilian vs Colombian vs Ethiopian Coffee', description: 'Compare Brazilian, Colombian and Ethiopian coffee by taste, body and acidity, see which suits your brewing method, and today’s prices.' },
  '/guide/low-acidity-chocolate-coffee': { title: 'Low-Acidity Coffee Beans in Egypt', description: 'Four low-acidity coffees with chocolate and nut notes, how they differ in body and taste, and today’s prices in Egypt.' },
  '/guide/coffee-gift-egypt': { title: 'Coffee Gift Ideas in Egypt', description: 'How to choose a coffee gift in Egypt: check how they brew, pick a safe flavour, or send a box with three specialty coffees.' },
  '/guide/specialty-vs-commercial-coffee': { title: 'What Is Specialty Coffee? vs Commercial Coffee', description: 'What specialty coffee means, what the 80-point score is, and how to tell it from commercial coffee before you buy in Egypt.' },
  '/guide/egyptian-coffee': { title: 'Egyptian Coffee: How to Order and Make Ahwa', description: 'What Egyptian coffee is, how it compares with Turkish coffee, what sada, mazboot and ziyada mean, and how to make it at home.' },
  '/guide/cold-brew': { title: 'Cold Brew Coffee Recipe: Ratio and Time', description: 'Make cold brew at home with 100 g of coffee and 800 ml of water: grind, steeping time, diluting, storing, and which beans to use.' },
  '/guide/brazilian-coffee': { title: 'Brazilian Coffee Beans: What They Taste Like', description: 'Why Brazilian coffee tastes nutty, chocolatey and low in acidity, what makes the Cerrado region special, and how to brew it.' },
  '/guide/colombian-coffee': { title: 'Colombian Coffee Beans: Taste and Castillo', description: 'What Colombian coffee tastes like, what the Castillo variety is, how Valle del Cauca differs, and the best ways to brew it.' },
};

const BY_NICHE: Record<string, Record<string, SeoText>> = { coffee: COFFEE };

/** The English search title and description written for a page, if there is one. */
export const seoEn = (niche: string, path: string): SeoText | undefined => BY_NICHE[niche]?.[path];
