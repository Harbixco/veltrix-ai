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
  // DAY 1 — DEC 04, 2026 (Portrait: Studio Suit + Glasses)
  // =========================================================================
  {
    id: 'fbp_2026_12_04_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'TRUST & CREDIBILITY',
    formatType: 'PICTURE',
    carePillars: 'Authority + Conversion',
    caption: `Customers do not pay the cheapest business. They pay the business that looks most trustworthy.\n\nWhat makes customers trust one business website over another?\n\nA Thread 👇`,
    firstComment: `1/ Before a prospect calls or clicks "Pay", their brain scans for risk. If your website looks thrown together in 20 minutes, they assume your actual service is careless too.`,
    threadComments: [
      `1/ Before a prospect calls or clicks "Pay", their brain scans for risk. If your website looks thrown together in 20 minutes, they assume your actual service is careless too.`,
      `2/ Pillar 1 — Visual Clarity in 5 Seconds.\nA stranger opening your site on a phone should immediately see WHAT you do, WHO you serve, and HOW to reach you without zooming in or guessing.`,
      `3/ Want me to test how trustworthy your current website or Instagram page looks to buyers? Comment "AUDIT" below and I will send you a 2-minute breakdown privately.`,
      `4/ Pillar 2 — Real Proof, Not Generic Claims.\nAnyone can write "We are the best in Lagos." Real proof shows specific services, verified case studies, office address details, and a clean WhatsApp/call line.`,
      `5/ Real quick: share this with a business owner friend whose product is 10/10, but their website or online page makes them look small 😅`,
      `6/ Pillar 3 — Effortless Next Step.\nIf a client wants to hire you at 9 PM on Sunday, can they send an organized inquiry or preview your pricing tiers in 2 taps — or do they hit dead links and broken forms?`,
      `7/ Your digital presence should close deals while you are in traffic or sleeping — not chase away high-ticket clients who are ready to pay.`,
      `8/ You can inspect live industry websites I already configured (Law Firms, Clinics, Contractors, E-Commerce) at veltrixhub.ng or chat directly on WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day01-dec04-trust-pillars.jpg'],
    scheduledFor: '2026-12-04T08:30:00.000Z',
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
    topicBadge: 'TEXT THREAD — NO IMAGE',
    formatType: 'TEXT_ONLY',
    carePillars: 'Curiosity + Viral List',
    caption: `HABITS I STOLE FROM BUSINESSES THAT GET CLIENTS EVERY SINGLE WEEK WITHOUT BEGGING:\n\n1. They make it stupidly easy for a stranger to understand what they sell in 5 seconds.\n\nMore in the comments 👇`,
    threadComments: [
      `2. They stop hiding behind DMs only. They have a fast, clean website or landing page that answers common buyer questions before anyone even says "Hi".`,
      `3. They show their real face, office, or finished work consistently instead of reposting generic Canva quotes every day.`,
      `4. Comment "DEMO" if you want to see a ready-made website template tailored for your industry (we built 18+ Nigerian business layouts already).`,
      `5. Share this post with one founder friend who works hard every day offline, yet strangers online don't know how serious their business is.`,
      `6. They respond fast. An automated WhatsApp greeting or smart quote form keeps warm buyers from jumping to the next vendor.`,
      `7. You don't need 100K followers to get high-paying clients on Facebook. You need clear positioning + a page that looks worth the money. Send "DEMO" to https://wa.me/2348087098270 when ready.`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-04T13:30:00.000Z',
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
    topicBadge: 'DEMO REEL / INTERACTIVE AUDIT',
    formatType: 'TEXT_ONLY',
    carePillars: 'Proof + Lead Generation',
    caption: `We just finished building a brand-new website template for Nigerian Law Firms — clean mobile layout, partner profiles, practice areas, and instant WhatsApp consultation booking.\n\nIf you want a custom preview configured with YOUR business name, city, and WhatsApp line for free, comment "PREVIEW" and your business name 👇`,
    threadComments: [
      `1/ Most Nigerian law firms, clinics, and contractors still send corporate clients to Gmail addresses or slow 2016 sites that break on mobile.`,
      `2/ Upload a 25-second screen recording scrolling https://www.veltrixhub.ng/law-firm on your phone right here so prospects feel the quality first-hand.`,
      `3/ Already want to test how it looks with your firm name? Visit https://www.veltrixhub.ng/law-firm or message WhatsApp directly:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/veltrixhq_week1/page-day01-dec04-no-website-cost.jpg'],
    scheduledFor: '2026-12-04T19:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: '25s Screen-Recording Reel',
    imageRecommendation: 'Record a 25s mobile scroll of veltrixhub.ng/law-firm (or use the fallback page flyer).',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 2 — DEC 05, 2026 (Portrait: Navy Suit)
  // =========================================================================
  {
    id: 'fbp_2026_12_05_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'SALES PSYCHOLOGY',
    formatType: 'PICTURE',
    carePillars: 'Pain Point + Authority',
    caption: `Nothing drains a business owner faster than typing full explanations 20 times a day only for the person to disappear after hearing the price.\n\nCustomers ask "How much?" and vanish.\n\nHere are the real reasons why — A Thread 👇`,
    firstComment: `1/ Most of the time, the problem isn't your price. It's that the buyer hasn't seen enough value BEFORE seeing the figure.`,
    threadComments: [
      `1/ Most of the time, the problem isn't your price. It's that the buyer hasn't seen enough value BEFORE seeing the figure.`,
      `2/ Reason 1: No context before cost.\nIf someone lands cold from an ad or referral and sees a price with zero portfolio, process, or reviews beside it, ANY price feels expensive.`,
      `3/ Want me to check why prospects ghost your DM after asking "How much?" Comment "FIX" and what you sell — I'll point out the exact gap.`,
      `4/ Reason 2: You look identical to cheaper competitors.\nIf you sell through plain text prices in a chat bubble just like a roadside vendor, buyers compare you to the cheapest option in town.`,
      `5/ Share this with a fellow business owner who is tired of "I'll get back to you" ghosts every weekend 😅`,
      `6/ Reason 3: Friction in booking.\nHigh-paying clients don't want 14 back-and-forth texts just to learn your scope, timeline, and how to schedule a quick call or deposit.`,
      `7/ When a sleek website pre-sells your expertise, shows your real projects, and explains what's included BEFORE they tap WhatsApp — prospects message ready to pay, not negotiate.`,
      `8/ See how our industry websites pre-frame pricing and trust at veltrixhub.ng or send a WhatsApp DM:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day02-dec05-how-much-disappear.jpg'],
    scheduledFor: '2026-12-05T08:30:00.000Z',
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
    topicBadge: 'NATIVE DARK CARD — INTERACTIVE AUDIT',
    formatType: 'RED_BACKGROUND',
    carePillars: 'Engagement + Inbound Leads',
    caption: `Drop your business website link or Instagram handle in the comments.\n\nTonight I'll review 5 of them for free and tell you the #1 thing stopping visitors from buying.`,
    threadComments: [
      `Reply warmly to every business owner who comments with 2 specific improvements + ask if they'd like you to configure a sample preview for their business on WhatsApp: https://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-05T13:30:00.000Z',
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
    topicBadge: 'CLIENT AUTOMATION PROOF',
    formatType: 'TEXT_ONLY',
    carePillars: 'Tech Authority + DM Funnel',
    caption: `Most Nigerian businesses lose 60% of online leads simply because nobody answered at 10 PM or the customer couldn't find clear services on mobile.\n\nWe built an automated demo preview system + WhatsApp booking flow across 18 industries (Contractors, Clinics, Law Firms, Auto Repair, E-Commerce).\n\nComment "SYSTEM" if you want to see how it works for your niche 👇`,
    threadComments: [
      `When someone comments "SYSTEM", reply directly asking their business name & city so you can send their personalized veltrixhub.ng/<niche>?biz=... live demo link!`,
      `WhatsApp direct link (only drop after a few comments appear): https://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-05T19:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: 'Short Screen Recording',
    imageRecommendation: 'Optional 20s screen clip showing ?biz=YourCompany personalizing a Veltrix Hub template live.',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 3 — DEC 06, 2026 (Portrait: Glass Office Black Shirt)
  // =========================================================================
  {
    id: 'fbp_2026_12_06_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'CONVERSION DIAGNOSTIC',
    formatType: 'PICTURE',
    carePillars: 'Clarity + Website Audit',
    caption: `You can pay for Meta ads all month and still make zero sales if people bounce off your page in silence.\n\n3 signs your website is losing buyers before they ever message you — A Thread 👇`,
    firstComment: `1/ Sign 1 — Slow Mobile Load + Cluttered Header.\nOver 85% of Nigerian clients open links on mobile data. If your page stalls for 5+ seconds or the headline is buried under giant banners, they hit Back.`,
    threadComments: [
      `1/ Sign 1 — Slow Mobile Load + Cluttered Header.\nOver 85% of Nigerian clients open links on mobile data. If your page stalls for 5+ seconds or the headline is buried under giant banners, they hit Back.`,
      `2/ Sign 2 — Vague Headline That Says Nothing.\n"Welcome to Excellence Group." A busy Managing Director does not have time to guess if you sell solar panels, legal counsel, or catering.`,
      `3/ Want a quick 3-point mobile check on your site? Comment "CHECK" below and I'll test your mobile speed and above-the-fold headline.`,
      `4/ Sign 3 — Weak or Broken Contact CTA.\nTiny links hidden in a footer or a broken contact form with zero WhatsApp fallback kills urgent inquiries instantly.`,
      `5/ Share this with a business partner or founder launching ads this month — fixing these 3 stops wasted ad spend immediately.`,
      `6/ Bonus: Check if your website still shows "© 2021" or non-HTTPS "Not Secure" warnings in Chrome. Corporate buyers spot that in 2 seconds.`,
      `7/ A clean, mobile-first layout with instant 1-tap WhatsApp & phone booking can double inquiries without increasing traffic.`,
      `8/ Explore fast, conversion-focused templates built for Nigerian brands at veltrixhub.ng or message us:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day03-dec06-losing-buyers.jpg'],
    scheduledFor: '2026-12-06T08:30:00.000Z',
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
      `Comment #1: Introduce yourself in 1 line below — what business do you run and what city are you based in? Let other founders find you too 👇`,
      `Comment #2: If your business needs a high-converting website or custom automation this quarter, message https://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-06T13:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    imageRecommendation: 'Text-only or Facebook native dark card background — drives local founder networking comments.',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
  {
    id: 'fbp_2026_12_06_pm',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'EVENING',
    topicBadge: 'SUNDAY BATCH & BUILDER STORY',
    formatType: 'TEXT_ONLY',
    carePillars: 'Human Relatability + Trust',
    caption: `One rule I follow at Veltrix Hub:\n\nNever pitch a generic promise when you can show the client their actual website preview first.\n\nThis week alone, our Nigerian outreach templates helped more founders visualize exactly how their firm looks on mobile before spending ₦1.\n\nWhich industry should we design a brand-new demo template for next?`,
    threadComments: [
      `1/ Drop your industry in the comments — Real Estate, Logistics, Fashion, Solar, Dental, Legal, Construction — and we may build/feature yours next!`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-06T19:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    imageRecommendation: 'Optional Story post tonight asking followers via Poll: Website Audit vs Custom Demo.',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 4 — DEC 07, 2026 (Portrait: Veltrix Hub Crewneck)
  // =========================================================================
  {
    id: 'fbp_2026_12_07_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'WHATSAPP CONVERSION TUTORIAL',
    formatType: 'PICTURE',
    carePillars: 'Practical Value + Shares',
    caption: `90% of Nigerian businesses close sales on WhatsApp — yet most lose warm buyers within the first 60 seconds.\n\n5 WhatsApp mistakes turning your buyers away before you run another ad — A Thread 👇`,
    firstComment: `1/ Mistake 1 — Forcing people to save a raw phone number manually instead of using a 1-click pre-filled WhatsApp link ("Hello, I want to book...").`,
    threadComments: [
      `1/ Mistake 1 — Forcing people to save a raw phone number manually instead of using a 1-click pre-filled WhatsApp link ("Hello, I want to book...").`,
      `2/ Mistake 2 — Sending a blank "How can I help you?" auto-reply with no menu, no hours, and no link to your services or website.`,
      `3/ Want me to show you how our automated WhatsApp AI + smart booking links qualify inquiries in under 20 seconds? Comment "BOT" below.`,
      `4/ Mistake 3 — Relying ONLY on 24-hour WhatsApp Status updates. If a client checks your profile 2 days later, your best offer has already vanished.`,
      `5/ Share this with a vendor or founder friend who lives on WhatsApp Status every single day 😅`,
      `6/ Mistake 4 — Typing long blocks of text instead of linking a structured web catalog or service page where clients can inspect packages cleanly.`,
      `7/ Mistake 5 — Zero follow-up tracking. Warm leads forget you by tomorrow afternoon unless you follow up politely at Day 2 and Day 5.`,
      `8/ Combine a clean website with automated WhatsApp routing. View live setups at veltrixhub.ng or DM us:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day04-dec07-whatsapp-mistakes.jpg'],
    scheduledFor: '2026-12-07T08:30:00.000Z',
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
    topicBadge: 'TEXT LIST — MONDAY RESET',
    formatType: 'TEXT_ONLY',
    carePillars: 'Discipline + B2B Authority',
    caption: `5 THINGS HIGH-PAYING CLIENTS CHECK IN SILENCE BEFORE THEY EVER BOOK YOU:\n\n1. Whether your brand name looks credible when searched on Google.\n\nFull checklist in the comments 👇`,
    threadComments: [
      `2. Whether you have an actual domain/website vs. a personal Gmail address on your business card or proposal.`,
      `3. Whether your mobile experience feels clean, fast, and intentional — or full of broken links and stock placeholders.`,
      `4. Comment "READY" if you want our pre-launch trust checklist for your business website.`,
      `5. Share with an entrepreneur building serious corporate clientele this week!`,
      `6. Clear, direct proof of work (photos, client wins, office location, transparent process). Need help upgrading yours? https://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-07T13:30:00.000Z',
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
    topicBadge: 'LIVE CONTRACTOR DEMO',
    formatType: 'TEXT_ONLY',
    carePillars: 'Portfolio Proof',
    caption: `Construction firms & engineering contractors often lose corporate bids not because they lack equipment — but because decision-makers check their website and find nothing.\n\nSwipe through our General Contractor & Engineering platform demo at veltrixhub.ng/contractor.\n\nNeed one customized for your firm? Message us 👇`,
    threadComments: [
      `Send us your firm name and city on WhatsApp and we will configure a live preview link for your team:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-07T19:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: '25s Mobile Screen Recording',
    imageRecommendation: 'Record a 20s scroll through veltrixhub.ng/contractor or attach a project screenshot.',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 5 — DEC 08, 2026 (Portrait: Studio Suit + Glasses)
  // =========================================================================
  {
    id: 'fbp_2026_12_08_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'WEBSITE ROI',
    formatType: 'PICTURE',
    carePillars: 'Authority + Persuasion',
    caption: `Your time is too expensive to keep explaining the same 5 paragraphs in DMs to every unqualified browser.\n\nWhy a sharp website closes clients faster than typing DMs — A Thread 👇`,
    firstComment: `1/ A website works as your 24/7 digital salesperson — presenting your work cleanly before you even pick up the phone.`,
    threadComments: [
      `1/ A website works as your 24/7 digital salesperson — presenting your work cleanly before you even pick up the phone.`,
      `2/ When prospects visit a focused website first, they read your services, see past projects, and self-qualify before tapping WhatsApp.`,
      `3/ Want to stop explaining the basics 15 times a day? Comment "SITE" and your industry — I'll send you a matching live demo.`,
      `4/ A strong site lets corporate clients verify your legitimacy at midnight without waiting for you to come online.`,
      `5/ Tag or share this with a founder friend who spends 4 hours every evening replying to repetitive DM questions 😅`,
      `6/ Even better: Google searchers looking for "law firm in Lagos" or "dental clinic in Abuja" find websites, NOT private WhatsApp statuses.`,
      `7/ Build the digital asset once, and every campaign, referral, and outreach email works 3x harder for you.`,
      `8/ Browse 18 ready-to-launch business platforms at veltrixhub.ng or WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day05-dec08-website-sells-faster.jpg'],
    scheduledFor: '2026-12-08T08:30:00.000Z',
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
    topicBadge: 'NATIVE CARD — QUICK QUESTION',
    formatType: 'RED_BACKGROUND',
    carePillars: 'Replies + Market Research',
    caption: `Honest question for business owners:\n\nWhen a new customer finds you online today, where do you send them first — Website, Instagram, or WhatsApp?`,
    threadComments: [
      `Drop yours below! Bonus: tell me what industry you're in and I'll share one quick conversion tip for your setup.`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-08T13:30:00.000Z',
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
    topicBadge: 'ENGINEERING PROOF',
    formatType: 'TEXT_ONLY',
    carePillars: 'Builder Trust',
    caption: `Engineering mindset applied to business websites:\n\nMost agencies obsess over flashy animations that lag on normal Nigerian mobile data.\n\nWe obsess over:\n• Fast first paint under 2 seconds\n• Clear above-the-fold offer\n• Pre-filled WhatsApp + Phone taps\n• Clean credibility sections\n\nSimple, fast, and built to convert.`,
    threadComments: [
      `Want us to audit your speed & conversion bottlenecks? Chat directly: https://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-08T19:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 6 — DEC 09, 2026 (Portrait: Navy Suit)
  // =========================================================================
  {
    id: 'fbp_2026_12_09_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: '10-SECOND BOUNCE TEST',
    formatType: 'PICTURE',
    carePillars: 'Diagnostic + Authority',
    caption: `You paid to get visitors to your site, and they left in 10 seconds without tapping a button.\n\nCheck these 4 silent leaks — A Thread 👇`,
    firstComment: `1/ Leak 1 — Generic stock hero images that feel fake instead of local context, real people, or actual service clarity.`,
    threadComments: [
      `1/ Leak 1 — Generic stock hero images that feel fake instead of local context, real people, or actual service clarity.`,
      `2/ Leak 2 — Wall of tiny paragraphs instead of scannable bullet benefits and clear service cards.`,
      `3/ Comment "LEAK" if you want me to run the 10-second bounce test on your website today.`,
      `4/ Leak 3 — Making visitors hunt through 4 menu tabs just to find your phone number or booking button.`,
      `5/ Share this with a business owner running website traffic right now — fixing just one of these saves real money.`,
      `6/ Leak 4 — Zero trust anchors near the top (years of experience, client reviews, cities served, or verified credentials).`,
      `7/ Keep your top screen crystal clear: Who you help + What result you deliver + 1 primary button.`,
      `8/ Review clean mobile-first examples on veltrixhub.ng/templates or message:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day06-dec09-leave-in-10-seconds.jpg'],
    scheduledFor: '2026-12-09T08:30:00.000Z',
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
    topicBadge: 'TEXT LIST — BUYER BEHAVIOUR',
    formatType: 'TEXT_ONLY',
    carePillars: 'Insights + Saves',
    caption: `WHY SERIOUS BUYERS PICK ONE CLINIC, LAW FIRM, OR SERVICE BRAND OVER FIVE OTHERS ON GOOGLE:\n\n1. Clean, updated website that loads fast on mobile.\n\nFull breakdown below 👇`,
    threadComments: [
      `2. Real office location, working phone number, and clear scope of services listed upfront.`,
      `3. Social proof & testimonials placed prominently where undecided clients can read them.`,
      `4. Comment "TEMPLATES" to inspect our 18 niche designs (Clinics, Legal, Auto, Solar, Fashion, Contractors).`,
      `5. Share this with someone upgrading their service business brand this month!`,
      `6. Fast WhatsApp response flow ready right on the site: https://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-09T13:30:00.000Z',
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
    topicBadge: 'STOREFRONT / E-COMMERCE DEMO',
    formatType: 'TEXT_ONLY',
    carePillars: 'Demo Reel + Sales',
    caption: `Still taking every single product order manually in comments?\n\nWith an automated storefront, customers browse your full collection, pick variants, check totals, and check out seamlessly even at 1 AM.\n\nCheck out our Fashion, Fragrance, and Gadget demo stores at veltrixhub.ng/templates.`,
    threadComments: [
      `Comment "STORE" or reach out directly on WhatsApp if you want an online store tailored for your brand:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-09T19:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: true,
    imageType: '25s Mobile Screen Recording',
    imageRecommendation: 'Screen-record veltrixhub.ng/fashion or veltrixhub.ng/tech-gadgets on your phone.',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },

  // =========================================================================
  // DAY 7 — DEC 10, 2026 (Portrait: Glass Office Black Shirt)
  // =========================================================================
  {
    id: 'fbp_2026_12_10_am',
    socialPageId: 'AgbajeAbiodunKayode_FB',
    channel: 'FB_PERSONAL',
    slotType: 'MORNING',
    topicBadge: 'PROFESSIONAL PRESENTATION',
    formatType: 'PICTURE',
    carePillars: 'High-Ticket Positioning',
    caption: `If you want corporate clients to treat you like a serious partner, stop sending them 14MB PDF brochures that freeze on mobile.\n\nHow top service brands present their offers — A Thread 👇`,
    firstComment: `1/ Big clients inspect how easy it is to work with you from the very first link you send.`,
    threadComments: [
      `1/ Big clients inspect how easy it is to work with you from the very first link you send.`,
      `2/ An interactive website showcases your capabilities, team profiles, and case studies cleanly across desktop and mobile without downloads.`,
      `3/ Want to replace your static PDF brochure with an interactive client portal? Comment "PORTAL" below.`,
      `4/ You can update pricing, add new projects, and capture qualified leads directly into your WhatsApp/email pipeline.`,
      `5/ Share this with a consultant, agency owner, or contractor still attaching giant PDFs to every email 😅`,
      `6/ Even better: prospects remember your custom domain (` + '`yourcompany.ng`' + `) far easier than random file names.`,
      `7/ Upgrade the packaging around your expertise, and high-ticket retainers become much easier to close.`,
      `8/ See live service platforms at veltrixhub.ng or message me on WhatsApp:\nhttps://wa.me/2348087098270`
    ],
    mediaUrls: ['/designs/fb_personal_week1/day07-dec10-stop-messy-pdfs.jpg'],
    scheduledFor: '2026-12-10T08:30:00.000Z',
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
    topicBadge: 'NATIVE CARD — WEEKLY RECAP',
    formatType: 'RED_BACKGROUND',
    carePillars: 'DM Trigger',
    caption: `We already pre-configured live demo websites for 18 Nigerian business categories.\n\nComment your business name + city below and I'll reply with your personalized preview link.`,
    threadComments: [
      `Reply to every commenter with their personalized veltrixhub.ng/<niche>?biz=...&city=... link! Direct WhatsApp: https://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-10T13:30:00.000Z',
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
    topicBadge: 'BUILDER LESSON',
    formatType: 'TEXT_ONLY',
    carePillars: 'Consistency + Community',
    caption: `Week 1 lesson building Veltrix Hub:\n\nConsistency + genuine helpfulness beats flashy ads every time.\n\nIf you shared, commented, or sent your site for an audit this week — thank you. Keep building businesses people trust.`,
    threadComments: [
      `Follow along for Week 2 — dropping more teardown threads and custom demos. Need anything? WhatsApp https://wa.me/2348087098270`
    ],
    mediaUrls: [],
    scheduledFor: '2026-12-10T19:30:00.000Z',
    status: 'SCHEDULED',
    imageNeeded: false,
    imageType: 'TEXT ONLY',
    page: { pageName: 'Agbaje Abiodun Kayode (FB Personal)', pageId: 'AgbajeAbiodunKayode_FB' },
  },
];
