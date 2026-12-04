export interface ThreadScheduledPost {
  id: string;
  socialPageId: string;
  channel: 'FB_PERSONAL' | 'FACEBOOK';
  slotType: 'MORNING' | 'MIDDAY' | 'EVENING';
  topicBadge: string;
  formatType: 'PICTURE' | 'TEXT_ONLY' | 'RED_BACKGROUND';
  carePillars: string;
  caption: string;
  firstComment?: string;
  threadComments?: string[];
  mediaUrls: string[];
  scheduledFor: string;
  status: 'SCHEDULED';
  imageNeeded?: boolean;
  imageType?: string;
  imageRecommendation?: string;
  page: {
    pageName: string;
    pageId: string;
  };
}

export const FB_PERSONAL_WEEK1_POSTS: ThreadScheduledPost[] = [
  // =========================================================================
  // DAY 1: DEC 04, 2026 (Portrait: Studio Suit + Glasses)
  // =========================================================================
  {
    id: 'fbp_2026_12_04_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'TRUST & CREDIBILITY',
    formatType: 'PICTURE',
    carePillars: 'Authority + Conversion',
    caption: `Customers do not pay the cheapest business. They pay the business that looks most trustworthy.\n\nWhat makes customers trust one business website over another?\n\nHere are the 3 credibility pillars.\n\nA Thread 👇`,
    threadComments: [
      `1/ PILLAR 1: VISUAL CLARITY IN 5 SECONDS\nA stranger opening your website on a phone should immediately see WHAT you do, WHO you serve, and HOW to reach you without zooming in or guessing.`,
      `2/ PILLAR 2: REAL PROOF, NOT GENERIC CLAIMS\nAnyone can write "We are the best in Lagos." Real proof shows clear service breakdowns, real client work, verified office details, and a working WhatsApp/call line.`,
      `3/ PILLAR 3: EFFORTLESS NEXT STEP\nIf a client wants to hire you at 9 PM on Sunday, they should be able to message you cleanly or inspect your services in 2 taps, not hit broken links or wait days for replies.`,
      `4/ Want me to test how trustworthy your current website or page looks to buyers? Comment "AUDIT" below, or inspect live industry demos at veltrixhub.ng and WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day01-dec04-trust-pillars.jpg'],
    scheduledFor: '2026-12-04T07:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: 'Studio Suit + Glasses',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_04_mid',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MIDDAY',
    topicBadge: 'TEXT THREAD (NO IMAGE)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Curiosity + Viral List',
    caption: `HABITS I STOLE FROM BUSINESSES THAT GET CLIENTS EVERY SINGLE WEEK WITHOUT BEGGING:\n\n1. They make it stupidly easy for a stranger to understand what they sell in 5 seconds.\n\nMore in the comments 👇`,
    threadComments: [
      `2. They stop hiding behind DMs only. They have a fast, clean website that answers buyer questions before anyone even says "Hi".`,
      `3. They show their real face, office, or finished work consistently instead of reposting generic quotes every day.`,
      `4. They respond fast. Pre-qualified inquiry links and clear service pages keep warm buyers from jumping to the next vendor.`,
      `5. They look worth the money online even before the client picks up the phone.\n\nComment "DEMO" if you want a live preview website tailored for your business, or message WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-04T12:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    imageRecommendation: 'Post cleanly as plain text (NO image, NO links in main body).',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_04_pm',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'EVENING',
    topicBadge: 'DEMO REEL (ATTACH VIDEO)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Proof + Lead Generation',
    caption: `We just finished building a brand new website template for Nigerian Law Firms with a clean mobile layout, partner profiles, practice areas, and instant WhatsApp consultation booking.\n\nIf you want a custom preview configured with YOUR business name, city, and WhatsApp line for free, comment "PREVIEW" and your business name 👇`,
    threadComments: [
      `1/ Most law firms, clinics, and commercial contractors still send corporate clients to Gmail addresses or slow sites that break on mobile.`,
      `2/ Test the live Law Firm website experience right on your phone here: https://www.veltrixhub.ng/law-firm\n\nWant yours customized with your firm name? Message me on WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-04T18:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: '25s Screen Recording Reel',
    imageRecommendation: 'Copy caption above and attach your 25s mobile screen recording Reels video directly on Facebook (no image flyer).',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 2: DEC 05, 2026 (Portrait: Navy Suit)
  // =========================================================================
  {
    id: 'fbp_2026_12_05_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'SALES PSYCHOLOGY',
    formatType: 'PICTURE',
    carePillars: 'Pain Point + Authority',
    caption: `Nothing drains a business owner faster than typing full explanations 20 times a day only for the person to disappear after hearing the price.\n\nCustomers ask "How much?" and vanish.\n\nHere are the real reasons why.\n\nA Thread 👇`,
    threadComments: [
      `1/ REASON 1: NO CONTEXT BEFORE COST\nIf someone lands cold and sees a price with zero portfolio, process, or reviews beside it, ANY price feels expensive.`,
      `2/ REASON 2: YOU LOOK IDENTICAL TO CHEAPER VENDORS\nIf you sell through plain chat texts just like an unverified side hustle, buyers compare you strictly on cheapness.`,
      `3/ REASON 3: FRICTION IN BOOKING\nSerious clients don't want 14 back and forth texts just to learn your scope, timeline, and how to schedule or deposit.`,
      `4/ Fix the positioning first: a clean website explains your value and proof BEFORE they tap WhatsApp.\n\nComment "FIX" + what you sell for a quick tip, or chat on WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day02-dec05-how-much-disappear.jpg'],
    scheduledFor: '2026-12-05T07:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: 'Navy Suit (Outdoors)',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_05_mid',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MIDDAY',
    topicBadge: 'NATIVE DARK CARD (INTERACTIVE AUDIT)',
    formatType: 'RED_BACKGROUND',
    carePillars: 'Engagement + Inbound Leads',
    caption: `Drop your business website link or Instagram handle in the comments.\n\nTonight I'll review 5 of them for free and tell you the #1 thing stopping visitors from buying.`,
    threadComments: [
      `1/ Drop your website URL, IG handle, or just your business name + industry below 👇 First 5 get a clear conversion teardown tonight!`,
      `2/ Prefer a private audit or custom preview link sent directly to your phone? Message WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-05T12:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'FB Native Colored Background Card',
    imageRecommendation: 'Use Facebook’s built-in black/dark text background inside "Create Post" (NO image attachment).',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_05_pm',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'EVENING',
    topicBadge: 'DEMO REEL (ATTACH VIDEO)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Tech Authority + DM Funnel',
    caption: `Most Nigerian businesses lose 60% of online leads simply because nobody answered at 10 PM or the customer couldn't find clear services on mobile.\n\nWe built an automated demo preview system + WhatsApp booking flow across 18 industries (Contractors, Clinics, Law Firms, Auto Repair, E-Commerce).\n\nComment "SYSTEM" if you want to see how it works for your niche 👇`,
    threadComments: [
      `1/ Instead of explaining your services over and over, your custom page lets prospects browse packages and send a structured WhatsApp inquiry in one tap.`,
      `2/ Drop your business name + city in the comments or message WhatsApp directly for your live industry preview:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-05T18:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'Short Screen Recording',
    imageRecommendation: 'Post as clean text or attach a 20s screen recording showing ?biz=YourCompany personalizing a Veltrix Hub template live.',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 3: DEC 06, 2026 (Portrait: Glass Office Black Shirt)
  // =========================================================================
  {
    id: 'fbp_2026_12_06_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'CONVERSION DIAGNOSTIC',
    formatType: 'PICTURE',
    carePillars: 'Clarity + Website Audit',
    caption: `You can pay for Meta ads all month and still make zero sales if people bounce off your page in silence.\n\n3 signs your website is losing buyers before they ever message you.\n\nA Thread 👇`,
    threadComments: [
      `1/ SIGN 1: SLOW MOBILE LOAD & CLUTTERED TOP SCREEN\nOver 85% of Nigerian clients open links on mobile data. If your page stalls for 5+ seconds or hides the offer under giant banners, they hit Back.`,
      `2/ SIGN 2: VAGUE HEADLINE THAT SAYS NOTHING\n"Welcome to Excellence Group." A busy Managing Director won't spend 10 seconds guessing whether you sell solar, legal counsel, or catering.`,
      `3/ SIGN 3: WEAK OR HIDDEN CONTACT BUTTON\nTiny links buried in a footer or a broken contact form with zero WhatsApp fallback kills urgent inquiries instantly.`,
      `4/ Fixing these 3 can double inquiries without raising ad spend.\n\nComment "CHECK" for a 3-point speed & headline review, or inspect clean examples at veltrixhub.ng and WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day03-dec06-losing-buyers.jpg'],
    scheduledFor: '2026-12-06T07:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: 'Glass Office (Black Shirt)',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_06_mid',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MIDDAY',
    topicBadge: 'ALGORITHM CALLOUT (ESTHER STYLE)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Positioning + Discovery',
    caption: `Dear Meta algorithm,\n\nBring me Nigerian & global business owners, lawyers, contractors, clinic directors, and store founders who are tired of losing serious clients because of weak online visibility.\n\nWe don't just build websites. We build digital trust.\n\nLet's connect in the comments 👇`,
    threadComments: [
      `1/ Introduce yourself in 1 line below: what business do you run and what city are you based in? Let other founders connect with you too 👇`,
      `2/ Need a high-converting website or custom automation for your brand this quarter? Message WhatsApp directly:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-06T12:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    imageRecommendation: 'Text-only or Facebook native dark card background to drive local founder networking comments.',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_06_pm',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'EVENING',
    topicBadge: 'SUNDAY STORY (TEXT ONLY)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Human Relatability + Trust',
    caption: `One rule I follow at Veltrix Hub:\n\nNever pitch a generic promise when you can show the client their actual website preview first.\n\nThis week alone, our Nigerian outreach templates helped founders visualize exactly how their firm looks on mobile before spending ₦1.\n\nWhich industry should we design a brand new demo template for next?`,
    threadComments: [
      `1/ Drop your industry below (Real Estate, Logistics, Fashion, Solar, Dental, Legal, Construction) and we may feature yours next!`,
      `2/ Want to preview our existing 18 live templates? Check https://www.veltrixhub.ng/templates or message WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-06T18:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    imageRecommendation: 'Clean text-only Sunday engagement post (no image flyer).',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 4: DEC 07, 2026 (Portrait: Veltrix Hub Crewneck)
  // =========================================================================
  {
    id: 'fbp_2026_12_07_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'WHATSAPP CONVERSION TUTORIAL',
    formatType: 'PICTURE',
    carePillars: 'Practical Value + Shares',
    caption: `90% of Nigerian businesses close sales on WhatsApp, yet most lose warm buyers within the first 60 seconds.\n\n5 WhatsApp mistakes turning your buyers away before you run another ad.\n\nA Thread 👇`,
    threadComments: [
      `1/ MISTAKE 1: FORCING BUYERS TO SAVE RAW NUMBERS\nUse a 1-click pre-filled WhatsApp link ("Hello, I want to book...") instead of making busy prospects type digits manually.`,
      `2/ MISTAKE 2: BLANK GREETINGS WITH NO MENU\nNever send an automated reply like "How can I help you?" with no service menu, no hours, and no link to your pricing guide.`,
      `3/ MISTAKE 3: RELYING ONLY ON 24-HOUR STATUS UPDATES\nIf a serious buyer checks your business 2 days later, your best offer on WhatsApp Status has already vanished.`,
      `4/ MISTAKE 4: SENDING LONG WALLS OF CHAT TEXT\nInstead of pasting giant paragraphs in WhatsApp, link a structured service page where clients inspect packages cleanly.`,
      `5/ MISTAKE 5: ZERO FOLLOW UP ON QUIET CHATS (DAY 2 & DAY 5)\nWant automated WhatsApp routing paired with a clean site? Comment "BOT" or check veltrixhub.ng and WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day04-dec07-whatsapp-mistakes.jpg'],
    scheduledFor: '2026-12-07T07:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: 'Veltrix Hub Crewneck',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_07_mid',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MIDDAY',
    topicBadge: 'TEXT LIST (MONDAY RESET)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Discipline + B2B Authority',
    caption: `5 THINGS HIGH-PAYING CLIENTS CHECK IN SILENCE BEFORE THEY EVER BOOK YOU:\n\n1. Whether your brand name looks credible when searched on Google.\n\nFull checklist in the comments 👇`,
    threadComments: [
      `2. Whether you use an official domain & business website instead of only a personal Gmail or social bio.`,
      `3. Whether your mobile pages load fast and feel intentional, or break with sloppy links and placeholders.`,
      `4. Real proof of work: client outcomes, team credentials, physical office address, and clear process.`,
      `5. How fast and organized your booking or WhatsApp inquiry flow feels on the first tap.\n\nComment "READY" for our website trust checklist, or upgrade yours here: https://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-07T12:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_07_pm',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'EVENING',
    topicBadge: 'DEMO REEL (ATTACH VIDEO)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Portfolio Proof',
    caption: `Construction firms & engineering contractors often lose corporate bids not because they lack equipment, but because decision-makers check their website and find nothing.\n\nWe built a dedicated General Contractor & Engineering website experience that presents your projects, capabilities, and quote flow cleanly.\n\nWant one configured with your firm name? Comment "CONTRACTOR" below 👇`,
    threadComments: [
      `1/ Preview the live General Contractor & Engineering layout right on mobile here: https://www.veltrixhub.ng/contractor`,
      `2/ Send us your firm name and city on WhatsApp and we will configure a live preview link for your team:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-07T18:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: '25s Mobile Screen Recording',
    imageRecommendation: 'Attach your 20s screen recording of veltrixhub.ng/contractor directly on Facebook (no external link in main caption).',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 5: DEC 08, 2026 (Portrait: Studio Suit + Glasses)
  // =========================================================================
  {
    id: 'fbp_2026_12_08_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'WEBSITE ROI',
    formatType: 'PICTURE',
    carePillars: 'Authority + Persuasion',
    caption: `Your time is too expensive to keep explaining the same 5 paragraphs in DMs to every unqualified browser.\n\nWhy a sharp website closes clients faster than typing DMs.\n\nA Thread 👇`,
    threadComments: [
      `1/ 24/7 PRE-SELLING\nSerious buyers inspect your services, past work, and starting scope on your site BEFORE they tap WhatsApp, so every chat starts warmer.`,
      `2/ INSTANT CORPORATE VERIFICATION\nDecision-makers verify your business credentials cleanly at midnight without waiting for you to come online.`,
      `3/ GOOGLE SEARCH VISIBILITY\nPeople searching "law firm in Lagos" or "dental clinic in Abuja" find structured websites, never private WhatsApp chats.`,
      `4/ Stop repeating the same basics 15 times a day.\n\nComment "SITE" + your industry for a matching live demo, or browse veltrixhub.ng and WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day05-dec08-website-sells-faster.jpg'],
    scheduledFor: '2026-12-08T07:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: 'Studio Suit + Glasses',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_08_mid',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MIDDAY',
    topicBadge: 'NATIVE CARD (QUICK QUESTION)',
    formatType: 'RED_BACKGROUND',
    carePillars: 'Replies + Market Research',
    caption: `Honest question for business owners:\n\nWhen a new customer finds you online today, where do you send them first: Website, Instagram, or WhatsApp?`,
    threadComments: [
      `1/ Drop yours below, plus tell me what industry you're in and I'll reply with one quick conversion tip for your setup 👇`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-08T12:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'FB Native Colored Background Card',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_08_pm',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'EVENING',
    topicBadge: 'ENGINEERING PROOF (TEXT ONLY)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Builder Trust',
    caption: `Engineering mindset applied to business websites:\n\nMost agencies obsess over flashy animations that lag on normal Nigerian mobile data.\n\nWe obsess over:\n• Fast first paint under 2 seconds\n• Clear headline & offer right on the first screen\n• One-tap WhatsApp + Phone contact buttons\n• Clean credibility sections\n\nSimple, fast, and built to convert.`,
    threadComments: [
      `1/ Want us to audit your website speed & mobile conversion bottlenecks? Chat directly on WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-08T18:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 6: DEC 09, 2026 (Portrait: Navy Suit)
  // =========================================================================
  {
    id: 'fbp_2026_12_09_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: '10-SECOND BOUNCE TEST',
    formatType: 'PICTURE',
    carePillars: 'Diagnostic + Authority',
    caption: `You paid to get visitors to your site, and they left in 10 seconds without tapping a button.\n\nCheck these 4 silent leaks.\n\nA Thread 👇`,
    threadComments: [
      `1/ LEAK 1: GENERIC STOCK IMAGES\nFake internet stock photos kill trust fast compared to real brand proof, authentic team context, or clear service visuals.`,
      `2/ LEAK 2: WALLS OF TINY PARAGRAPHS\nBusy visitors skim on mobile. Scannable bullet benefits and clear service cards keep them reading.`,
      `3/ LEAK 3: HIDDEN PHONE & WHATSAPP BUTTONS\nMaking visitors hunt through 4 menu tabs just to find your number, pricing cue, or booking button loses warm buyers.`,
      `4/ LEAK 4: ZERO TRUST ANCHORS NEAR THE TOP\nKeep client reviews, cities served, and verified credentials visible right near your primary offer.`,
      `5/ Want me to run a 10-second bounce check on your website? Comment "LEAK" below, or inspect clean examples on https://www.veltrixhub.ng/templates and WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day06-dec09-leave-in-10-seconds.jpg'],
    scheduledFor: '2026-12-09T07:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: 'Navy Suit (Outdoors)',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_09_mid',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MIDDAY',
    topicBadge: 'TEXT LIST (BUYER BEHAVIOUR)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Insights + Saves',
    caption: `WHY SERIOUS BUYERS PICK ONE CLINIC, LAW FIRM, OR SERVICE BRAND OVER FIVE OTHERS ON GOOGLE:\n\n1. Clean, updated website that loads fast on mobile.\n\nFull breakdown below 👇`,
    threadComments: [
      `2. Real office location, working phone number, and clear scope of services listed upfront.`,
      `3. Verified client reviews and case examples placed where undecided prospects can read them.`,
      `4. Instant WhatsApp quote or consultation booking without hunting through menus.\n\nComment "TEMPLATES" to inspect our 18 industry previews, or message WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-09T12:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_09_pm',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'EVENING',
    topicBadge: 'DEMO REEL (ATTACH VIDEO)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Demo Reel + Sales',
    caption: `Still taking every single product order manually in comments and DMs?\n\nWith an automated storefront, customers browse your full collection, pick variants, check totals, and check out seamlessly even at 1 AM.\n\nComment "STORE" if you want a custom online shop built for your brand 👇`,
    threadComments: [
      `1/ Test our live Fashion & Gadget retail demos right on your phone:\n• https://www.veltrixhub.ng/fashion\n• https://www.veltrixhub.ng/tech-gadgets`,
      `2/ Ready to automate your storefront checkout + WhatsApp order routing? Message me on WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-09T18:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: '25s Mobile Screen Recording',
    imageRecommendation: 'Attach your 25s screen recording of veltrixhub.ng/fashion or veltrixhub.ng/tech-gadgets on Facebook (no external link in caption).',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 7: DEC 10, 2026 (Portrait: Glass Office Black Shirt)
  // =========================================================================
  {
    id: 'fbp_2026_12_10_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'PROFESSIONAL PRESENTATION',
    formatType: 'PICTURE',
    carePillars: 'High-Ticket Positioning',
    caption: `If you want corporate clients to treat you like a serious partner, stop sending them 14MB PDF brochures that freeze on mobile.\n\nHow top service brands present their offers.\n\nA Thread 👇`,
    threadComments: [
      `1/ INTERACTIVE MOBILE PAGES OVER HEAVY DOWNLOADS\nAn interactive website opens in 2 seconds on any phone, showcasing your services, team profiles, and proof without forcing downloads.`,
      `2/ ALWAYS UP TO DATE\nUpdate pricing, showcase new projects, and capture structured leads straight into your WhatsApp or email without resending stale PDFs.`,
      `3/ MEMORABLE CUSTOM DOMAIN\nCorporate clients remember and trust yourcompany.ng far faster than "Brochure_Final_v3.pdf".`,
      `4/ Upgrade your offer packaging and high-ticket retainers close much easier.\n\nComment "PORTAL" if you want to replace your static PDF, or view live platforms at veltrixhub.ng and WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day07-dec10-stop-messy-pdfs.jpg'],
    scheduledFor: '2026-12-10T07:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: 'Glass Office (Black Shirt)',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_10_mid',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MIDDAY',
    topicBadge: 'NATIVE CARD (WEEKLY RECAP)',
    formatType: 'RED_BACKGROUND',
    carePillars: 'DM Trigger',
    caption: `We already pre-configured live demo websites for 18 Nigerian business categories.\n\nComment your business name + city below and I'll reply with your personalized preview link.`,
    threadComments: [
      `1/ Drop your business name + industry + city below (Law Firm, Clinic, Contractor, Auto, Plumbing, Fashion, Solar, Dental) and I'll build your live preview link right now 👇`,
      `2/ Browse all 18 ready templates anytime at https://www.veltrixhub.ng/templates or message WhatsApp directly:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-10T12:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'FB Native Colored Background Card',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_10_pm',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'EVENING',
    topicBadge: 'BUILDER LESSON (TEXT ONLY)',
    formatType: 'TEXT_ONLY',
    carePillars: 'Consistency + Community',
    caption: `Week 1 lesson building Veltrix Hub:\n\nConsistency + genuine helpfulness beats flashy ads every time.\n\nIf you shared, commented, or sent your site for an audit this week, thank you. Keep building businesses people trust.`,
    threadComments: [
      `1/ Follow along for Week 2 as we drop more teardown threads and live website previews. Need help with your business site? Message WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-10T18:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
];
