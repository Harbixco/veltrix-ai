import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  Sun,
  Moon,
  Calendar as CalendarIcon,
  Clock,
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Facebook,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
  Image as ImageIcon,
  Sparkles,
  Share2,
  Copy,
  MessageSquare,
  Eye,
  Check,
  X,
  Download,
  Maximize2,
  Key,
  RefreshCw,
  User
} from 'lucide-react';
import { FB_PERSONAL_WEEK1_POSTS } from '../data/fbPersonalWeek1';

// Official X Vector Logo Component
const XLogo: React.FC<{ className?: string }> = ({ className = 'w-3 h-3' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

// Official LinkedIn Vector Logo Component
const LinkedInLogo: React.FC<{ className?: string }> = ({ className = 'w-3 h-3' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

export interface ScheduledPost {
  id: string;
  socialPageId: string;
  caption: string;
  mediaUrls: string[];
  scheduledFor: string;
  status: 'SCHEDULED' | 'PUBLISHED' | 'FAILED';
  channel: 'FACEBOOK' | 'FB_PERSONAL' | 'TWITTER' | 'LINKEDIN';
  slotType?: 'MORNING' | 'MIDDAY' | 'EVENING';
  topicBadge?: string;
  formatType?: 'RED_BACKGROUND' | 'PICTURE' | 'TEXT_ONLY';
  firstComment?: string;
  threadComments?: string[];
  isManual?: boolean;
  carePillars?: string;
  imageNeeded?: boolean;
  imageType?: string;
  imageRecommendation?: string;
  hookAlternative?: string;
  carouselSlides?: string[];
  page?: {
    pageName: string;
    pageId: string;
  };
}

export interface PublishedPost {
  id: string;
  socialPageId: string;
  externalPostId?: string;
  pageName: string;
  caption: string;
  mediaUrls: string[];
  contentPillar: string;
  publishedAt: string;
  channel: 'FACEBOOK' | 'FB_PERSONAL' | 'TWITTER' | 'LINKEDIN';
  permalinkUrl?: string;
  metrics?: {
    reach: number;
    engagementRate: number;
    reactions: number;
    comments?: number;
    shares?: number;
  };
}

// ============================================================================
// DYNAMIC FLYER RESOLVER
// Guarantees that every post always renders its OWN distinct topic-matched flyer,
// even if an older database record or cache references a generic template.
// ============================================================================
export function resolveFlyerForPost(
  post: { caption?: string; mediaUrls?: string[]; channel?: string; page?: { pageId?: string } } | null | undefined
): string {
  if (!post) return '';
  // Twitter posts NEVER have flyers (strictly text-only)
  if (post.channel === 'TWITTER' || post.page?.pageId === 'AbiodunBuilds') {
    return '';
  }
  // Only return manually attached/uploaded flyer from mediaUrls
  if (post.mediaUrls && Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0 && post.mediaUrls[0]) {
    const url = post.mediaUrls[0];
    // Ignore legacy auto-generated flyer paths
    if (url.includes('/designs/flyers/') || url.includes('veltrix-design')) {
      return '';
    }
    return url;
  }
  return '';
}


/**
 * Compresses and scales an image file down to max 1080x1080 at 82% JPEG quality.
 * Prevents localStorage quota errors and avoids Vercel 4.5MB payload limits.
 */
export function compressImageFile(file: File, maxWidth = 1080, maxHeight = 1080, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => {
        resolve(e.target?.result as string);
      };
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Generates and downloads a crisp 1080x1080 high-resolution solid red background text graphic
 * matching the Facebook red status template (pure #d91b42 background with bold white centered text).
 */
export function downloadRedCardImage(text: string, filename = 'veltrix-red-card') {
  if (typeof window === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Solid vibrant red canvas
  ctx.fillStyle = '#d91b42';
  ctx.fillRect(0, 0, 1080, 1080);

  // Bold white typography
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 50px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Word wrap for readability
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';
  const maxWidth = 900;
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  const lineHeight = 74;
  const totalHeight = lines.length * lineHeight;
  let startY = (1080 - totalHeight) / 2 + lineHeight / 2;

  for (const line of lines) {
    ctx.fillText(line, 540, startY);
    startY += lineHeight;
  }

  const link = document.createElement('a');
  link.download = `${filename}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ============================================================================
// CURATED MASTER CONTENT CALENDAR FOR NOVEMBER 2026
// All posts start clean with mediaUrls: [] (manual upload for Facebook, text-only for Twitter)
// ============================================================================
const INITIAL_CURATED_SCHEDULED: ScheduledPost[] = [
  // --- SATURDAY, NOV 14 ---
  {
    id: 'sched_nov14_x1',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: 'REACT PERFORMANCE',
    carePillars: 'Curiosity + Alignment',
    caption: 'React performance tip: Most lag is not caused by missing useMemo.\n\nIt is caused by lifting state higher than it needs to be.\n\nKeep state local. When state stays near the component that actually uses it, 90% of unnecessary re-renders vanish.',
    mediaUrls: [],
    scheduledFor: '2026-11-14T08:00:00.000Z',
    status: 'PUBLISHED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  {
    id: 'sched_nov14_x2',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: 'AI AUTOMATION',
    carePillars: 'Reliability + Emotion',
    caption: 'AI will not replace software engineers.\n\nBut an engineer who builds custom AI automations will replace an entire legacy agency.\n\nWe connect LLMs directly to client databases and WhatsApp to qualify leads in under 20 seconds.',
    mediaUrls: [],
    scheduledFor: '2026-11-14T18:00:00.000Z',
    status: 'PUBLISHED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },

  // --- SUNDAY, NOV 15 (TODAY - PUBLISHED LIVE) ---
  {
    id: 'sched_nov15_x1',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: 'CLEAN ARCHITECTURE',
    carePillars: 'Curiosity + Alignment',
    caption: 'Stop using useEffect to sync related state.\n\nIf a value can be computed from existing props or state, derive it during render.\n\nNo extra render cycle. Zero synchronization bugs.',
    mediaUrls: [],
    scheduledFor: '2026-11-15T08:00:00.000Z',
    status: 'PUBLISHED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  {
    id: 'sched_nov15_x2',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: 'AI WORKFLOW ARCHITECTURE',
    carePillars: 'Reliability + Emotion',
    caption: 'Most businesses do not need another generic ChatGPT prompt.\n\nThey need deterministic AI workflows:\n1. Ingest lead inquiry\n2. Query inventory & pricing via API\n3. Deliver tailored quotation in 15 seconds\n\nThat is how modern businesses scale.',
    mediaUrls: [],
    scheduledFor: '2026-11-15T18:00:00.000Z',
    status: 'PUBLISHED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-16 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_16_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "REPETITIVE TASKS",
    carePillars: "Curiosity + Alignment",
    caption: "If your business takes more than 15 minutes to reply to a WhatsApp inquiry, you are quietly handing your paying customers over to your competitors.",
    firstComment: "We build custom AI assistants that answer inquiries, qualify leads, and handle pricing on WhatsApp in under 20 seconds. Test a live demo with Veltrix Hub here:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov16.jpg"],
    scheduledFor: '2026-11-16T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-16 MORNING TWITTER ---
  {
    id: 'sched_2026_11_16_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "REPETITIVE TASKS",
    carePillars: "Curiosity + Alignment",
    caption: "If your business takes 15 minutes to reply to an inquiry, you are giving away deals to faster competitors.\n\nSpeed is not just customer service. Speed is conversion rate optimization.\n\nAutomate the first response.",
    mediaUrls: [],
    scheduledFor: '2026-11-16T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-16 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_16_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "CUSTOMER GHOSTING SOLVED",
    carePillars: "Reliability + Emotion",
    caption: "Customers ask \"How much?\" and disappear. Here is the real reason:\n\nWhen a customer asks for your price and gets just a bare number with no context, they compare you solely on cheapness.\n\nIf your response takes more than fifteen minutes, they have already messaged three of your competitors.\n\nAnd if you do not follow up within twenty-four hours, the lead is permanently dead.\n\nHere is what changes the outcome:\n\n1. Never quote a bare number alone. Explain what is included, who it is for, and the result it protects before stating the price.\n2. Cut your response window from twenty minutes to twenty seconds. Fast, structured answers build immediate credibility.\n3. Keep the conversation alive with one clarifying question instead of waiting for them to reply.\n\nAt Veltrix Hub, we build digital infrastructure and automated WhatsApp systems that reply in seconds, position your value before naming price, and nurture warm inquiries so you stop losing ready buyers to delay.",
    firstComment: "Send us your current website or catalog link on WhatsApp and we will review your inquiry response flow:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov16-how-much-disappear.jpg"],
    scheduledFor: '2026-11-16T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-16 EVENING TWITTER ---
  {
    id: 'sched_2026_11_16_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "CUSTOMER GHOSTING SOLVED",
    carePillars: "Reliability + Emotion",
    caption: "When a prospect asks \"How much?\" and you take twenty minutes to reply, they have already messaged three competitors.\n\nFast response time is not just customer service. It is how you win the sale.\n\nAutomate the first response or lose the customer.",
    mediaUrls: ["/designs/executive/flyer-nov16-how-much-disappear.jpg"],
    scheduledFor: '2026-11-16T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-17 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_17_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "DATABASE LEVERAGE",
    carePillars: "Curiosity + Alignment",
    caption: "Your past customer phone numbers are the most valuable asset you own. Most business owners never follow up once.",
    firstComment: "We set up automated customer retention and repeat-order workflows for your business. Chat directly with Veltrix Hub:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov17.jpg"],
    scheduledFor: '2026-11-17T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-17 MORNING TWITTER ---
  {
    id: 'sched_2026_11_17_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "DATABASE LEVERAGE",
    carePillars: "Curiosity + Alignment",
    caption: "Your past customer database is worth more than next month's ad budget.\n\nAutomate your retention workflows before spending more on customer acquisition.",
    mediaUrls: [],
    scheduledFor: '2026-11-17T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-17 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_17_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE WRONG ONLINE PROBLEM",
    carePillars: "Curiosity + Alignment",
    caption: "Most business owners are solving the wrong online problem. Here is how to spot it:\n\nWhen sales stall, the immediate instinct is to buy more ads, post three more times a day, or change flyer designs.\n\nThat treats the symptom while ignoring the disease.\n\nIn eight out of ten business audits, visibility is not the bottleneck. Friction is:\n\n1. Slow load times on mobile devices. If your page takes five seconds to open on a customer's phone, 60% of your ad spend never sees your offer.\n2. Complicated checkout pathways. Forcing customers through three different forms just to make an inquiry causes silent drop-offs.\n3. Zero instant response mechanism. Inquiries that wait two hours for an answer go cold permanently.\n\nFix your conversion foundation before spending another naira on ads.\n\nAt Veltrix Hub, we audit and rebuild your digital funnel so that every visitor who arrives finds a fast, clear, and trustworthy path to buy.",
    firstComment: "Audit your conversion funnel with Veltrix Hub today. Reach our engineering team on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov17-wrong-problem.jpg"],
    scheduledFor: '2026-11-17T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-17 EVENING TWITTER ---
  {
    id: 'sched_2026_11_17_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE WRONG ONLINE PROBLEM",
    carePillars: "Curiosity + Alignment",
    caption: "Most businesses do not have a traffic problem. They have a conversion leak.\n\nSlow mobile pages and delayed replies burn your marketing budget.\n\nFix the foundation first.",
    mediaUrls: ["/designs/executive/flyer-nov17-wrong-problem.jpg"],
    scheduledFor: '2026-11-17T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-18 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_18_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "FRICTIONLESS CONVERSION",
    carePillars: "Curiosity + Alignment",
    caption: "Every extra field in your checkout form drops completed purchases by 20 percent. Keep it under 3 fields.",
    firstComment: "Need a streamlined checkout or payment flow for your products? Speak with our team on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov18.jpg"],
    scheduledFor: '2026-11-18T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-18 MORNING TWITTER ---
  {
    id: 'sched_2026_11_18_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "FRICTIONLESS CONVERSION",
    carePillars: "Curiosity + Alignment",
    caption: "Every unnecessary field in your checkout form cuts conversions.\n\nName, phone number, delivery address. That is all you need to close the deal.",
    mediaUrls: [],
    scheduledFor: '2026-11-18T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-18 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_18_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE 10-SECOND TEST",
    carePillars: "Curiosity + Alignment",
    caption: "Can a new customer understand what you sell in 10 seconds?\n\nHand your phone to someone who does not know your business. Open your homepage. Take it back after ten seconds.\n\nAsk them two simple questions:\n1. What does this business sell?\n2. What is the very next step I should take?\n\nIf they hesitate, your website is actively costing you revenue every day.\n\nVisitors do not read online; they scan. If your headline uses poetic agency jargon instead of clear value, they bounce to Google and find your competitor.\n\nClarity always beats cleverness in digital commerce.\n\nAt Veltrix Hub, we build web architectures that state your exact value proposition in five seconds and guide ready buyers straight to checkout.",
    firstComment: "Send us your website URL on WhatsApp and we will run our 10-second conversion audit for you:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov18-ten-seconds.jpg"],
    scheduledFor: '2026-11-18T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-18 EVENING TWITTER ---
  {
    id: 'sched_2026_11_18_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE 10-SECOND TEST",
    carePillars: "Curiosity + Alignment",
    caption: "If a first-time visitor cannot understand what you sell in 10 seconds, you do not have an aesthetic issue.\n\nYou have a positioning leak.\n\nClarity beats cleverness every single time.",
    mediaUrls: ["/designs/executive/flyer-nov18-ten-seconds.jpg"],
    scheduledFor: '2026-11-18T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-19 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_19_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "SPEED AS REVENUE",
    carePillars: "Curiosity + Alignment",
    caption: "A 1-second delay in page load time costs a business 7% of its customer inquiries. Speed is not a feature. Speed is revenue.",
    firstComment: "We optimize website load times to under 1.5 seconds on mobile networks. Get your performance audit:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov19.jpg"],
    scheduledFor: '2026-11-19T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-19 MORNING TWITTER ---
  {
    id: 'sched_2026_12_17_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "POSITIONING / INTRO",
    carePillars: "Curiosity + Alignment",
    caption: "AI won't replace business owners.\nCompetitors using AI automation will replace those who don't.\n\nWhile manual businesses take 4 hours to send a quote, automated businesses have already closed the deal and collected payment.\n\nSpeed wins every market \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-17T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-19 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_19_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "3 DESIGN MISTAKES EXPOSED",
    carePillars: "Curiosity + Reliability",
    caption: "3 website design mistakes that frustrate potential customers:\n\n1. Hidden contact details. If a prospect has to click through three menus to find your WhatsApp number or physical office address, they will simply open Google and find another vendor.\n2. Uncompressed high-resolution images. Uploading raw five-megabyte camera photos slows mobile load times to a crawl. On cellular data, customers abandon the page within four seconds.\n3. Vague call-to-action buttons. Buttons that say \"Learn More\" generate hesitation. Buttons that say \"Request Quote on WhatsApp\" generate action.\n\nYour website is an active digital salesperson. When you remove friction, customer inquiries naturally surge.\n\nAt Veltrix Hub, we design fast, ultra-responsive platforms engineered strictly for credibility, speed, and sales generation.",
    firstComment: "Upgrade your business website to high-conversion digital infrastructure. Message Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov19-design-mistakes.jpg"],
    scheduledFor: '2026-11-19T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-19 EVENING TWITTER ---
  {
    id: 'sched_2026_12_17_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "ENGINEERING MINDSET",
    carePillars: "Reliability + Emotion",
    caption: "How to sell monthly retainers to clients effortlessly:\n\n\"Websites and automations are like cars. Without regular servicing, they break when you need them most. For \\$300/mo, I guarantee your sales pipeline never goes down.\"\n\nPeace of mind is easy to sell \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-12-17T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-20 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_20_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "SYSTEMS OVER GUESSWORK",
    carePillars: "Curiosity + Alignment",
    caption: "If your business relies on you remembering to send invoices, you do not have a system. You have a stressful job.",
    firstComment: "Automate invoicing, receipts, and order confirmations with Veltrix Hub. Message us on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov20.jpg"],
    scheduledFor: '2026-11-20T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-20 MORNING TWITTER ---
  {
    id: 'sched_2026_12_18_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "FRONTEND ENGINEERING",
    carePillars: "Curiosity + Alignment",
    caption: "If your social profile says \"DM for price\", you are losing 60% of potential buyers.\n\nModern buyers want self-serve simplicity:\n\u2022 Clear transparent pricing\n\u2022 Instant online booking calendar\n\u2022 Immediate confirmation\n\nMake buying from you frictionless \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-18T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-20 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_20_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "CONFIDENCE OVER PHOTOS",
    carePillars: "Reliability + Emotion",
    caption: "Customers need confidence—not just product photos.\n\nPosting high-resolution pictures of your products is standard practice. Every competitor in your niche does it.\n\nProduct photos answer what you sell. Confidence answers whether you will deliver.\n\nTo turn hesitant scrollers into paying buyers, your digital presence must prove:\n1. Proof of delivery. Show verified customer unboxings, receipts, and real-time tracking confirmations.\n2. Transparent terms. State your return policy, exchange guidelines, and delivery timelines clearly upfront.\n3. Institutional presence. A dedicated website with verified registration shows you are a legitimate corporate entity, not an anonymous account.\n\nConfidence accelerates transactions.\n\nAt Veltrix Hub, we build trust-engineered web platforms and digital verification systems that remove buyer doubt and elevate your business above competitors.",
    firstComment: "Build real credibility for your brand online. Connect with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov20-confidence-not-photos.jpg"],
    scheduledFor: '2026-11-20T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-20 EVENING TWITTER ---
  {
    id: 'sched_2026_12_18_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS & UX",
    carePillars: "Reliability + Emotion",
    caption: "Automated software is the ultimate leverage:\n\nIt doesn't sleep.\nIt doesn't take sick leave.\nIt processes payments and answers customers at 3:00 AM on Sunday.\n\nBuild assets that work while you sleep \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-18T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-21 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_21_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "API OVER MANUAL WORK",
    carePillars: "Curiosity + Alignment",
    caption: "Copying order details from WhatsApp into an Excel sheet is a waste of human talent. APIs do it in 200 milliseconds.",
    firstComment: "Connect WhatsApp directly to your spreadsheet or CRM. Test custom automations with Veltrix Hub:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov21.jpg"],
    scheduledFor: '2026-11-21T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-21 MORNING TWITTER ---
  {
    id: 'sched_2026_12_19_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "REACT BEST PRACTICES",
    carePillars: "Curiosity + Alignment",
    caption: "The 80/20 rule in business tech:\n\n20% of your digital infrastructure drives 80% of your revenue:\n\u2022 Fast mobile homepage\n\u2022 Clear headline & CTA\n\u2022 1-click WhatsApp inquiry / checkout\n\nStop obsessing over minor details. Master the core revenue drivers \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-19T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-21 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_21_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE WHATSAPP BOTTLENECK",
    carePillars: "Reliability + Emotion",
    caption: "Stop depending on WhatsApp to carry your whole sales process.\n\nWhatsApp is an extraordinary channel for direct communication and closing warm prospects. But when you force it to serve as your catalog, checkout counter, inventory manager, and payment tracker, it breaks.\n\nHere is the daily breakdown:\n1. You spend hours answering the exact same questions about prices, sizes, and availability.\n2. Prospective buyers message late at night while you sleep and purchase from a faster vendor by morning.\n3. Order details get buried in chat histories, leading to missed shipments and frustrated clients.\n\nThe solution is not working eighteen hours a day. The solution is infrastructure.\n\nPair your WhatsApp with a high-speed catalog website. Let customers browse, select items, and calculate totals automatically, and use WhatsApp purely to confirm the deal.\n\nAt Veltrix Hub, we build integrated web platforms that connect seamlessly to WhatsApp, giving you automated catalog browsing with personal client closing.",
    firstComment: "Eliminate the manual WhatsApp bottleneck. Contact Veltrix Hub to automate your catalog flow:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov21-stop-depending-whatsapp.jpg"],
    scheduledFor: '2026-11-21T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-21 EVENING TWITTER ---
  {
    id: 'sched_2026_12_19_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "DEVELOPER GROWTH",
    carePillars: "Reliability + Emotion",
    caption: "When you compete on price, someone will always be willing to go bankrupt faster than you.\n\nNever be the cheapest developer in the room.\nBe the developer who guarantees measurable business outcomes.\n\nHigh-paying clients buy certainty, not discounts \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-12-19T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-22 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_22_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "TRUST ENGINEERING",
    carePillars: "Curiosity + Alignment",
    caption: "A business website without client testimonials is like a restaurant with no customers inside. Social proof creates trust.",
    firstComment: "We build high-converting websites featuring verified reviews and portfolio case studies. Message our team:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov25.jpg"],
    scheduledFor: '2026-11-22T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-22 MORNING TWITTER ---
  {
    id: 'sched_2026_12_20_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRODUCT & UX",
    carePillars: "Curiosity + Alignment",
    caption: "Want to increase your team's output by 40% without hiring more staff?\n\nAudit where their hours go:\n\u2022 Generating proposals\n\u2022 Following up on emails\n\u2022 Logging spreadsheet data\n\nAutomate the repetitive busywork. Free your team to focus on high-ticket sales \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-20T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-22 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_22_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE FIRST-TIME VISITOR AUDIT",
    carePillars: "Reliability + Alignment",
    caption: "If you were a first-time visitor, would you trust your own business website?\n\nTake an objective look at your digital presence from the viewpoint of someone who has never heard of you.\n\nDoes your website load within three seconds, or does it hang on a blank screen?\nAre your contact phone numbers, email addresses, and registered CAC details clearly displayed?\nDoes the checkout button take them to a secure, branded payment portal or an ambiguous personal account?\n\nFirst impressions on the internet happen in milliseconds. When doubt enters a customer's mind, they do not ask for clarification; they click the back button.\n\nCredibility is built intentionally through clear typography, fast load speeds, secure certificates, and transparent company policies.\n\nAt Veltrix Hub, we design corporate web platforms that immediately establish institutional authority and position your brand as the obvious choice in your market.",
    firstComment: "Get an executive digital presence that earns customer confidence instantly. Message Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov25-first-time-visitor.jpg"],
    scheduledFor: '2026-11-22T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-22 EVENING TWITTER ---
  {
    id: 'sched_2026_12_20_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS & CONVERSION",
    carePillars: "Reliability + Emotion",
    caption: "Biggest networking mistake:\n\nOnly talking to other coders on Twitter.\n\nIf you want high-paying client deals, hang out where business owners spend time:\n\u2022 Startup founders\n\u2022 Agency owners\n\u2022 E-commerce operators\n\nNetwork with people who have budgets \ud83e\udd1d",
    mediaUrls: [],
    scheduledFor: '2026-12-20T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-23 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_23_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "MOBILE FRICTION",
    carePillars: "Curiosity + Alignment",
    caption: "If a customer has to pinch and zoom to read your price list on their phone, they have already decided not to buy.",
    firstComment: "We build clean, responsive mobile web platforms with direct WhatsApp checkout. Audit your mobile site with Veltrix Hub:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov25.jpg"],
    scheduledFor: '2026-11-23T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-23 MORNING TWITTER ---
  {
    id: 'sched_2026_12_21_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "TYPESCRIPT",
    carePillars: "Curiosity + Alignment",
    caption: "When a customer submits an inquiry, their intent is at its peak.\n\nIf your site replies with an automated personalized message in 10 seconds, you blow their expectations out of the water.\n\nImmediate responsiveness signals high credibility. Credibility closes deals \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-21T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-23 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_23_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE REAL COST OF A CHEAP WEBSITE",
    carePillars: "Reliability + Alignment",
    caption: "A cheap website can become costly if customers struggle to use it.\n\nWhen hiring a web designer, cutting corners on price often looks like a smart expense saving. But a website is not a stationary expense. It is your primary digital storefront.\n\nHere is what a poorly built website actually costs you:\n\n1. Lost clients from broken mobile layouts. If buttons overlap or navigation menus refuse to close on an iPhone or Android, visitors leave immediately. You rarely see the sales you lost.\n2. Security vulnerabilities and zero backups. Cheap setups often skip SSL configuration, database backups, and software updates, leaving your business exposed to downtime and crashes.\n3. Rebuild expenses. Fixing structural code flaws, slow load speeds, and bad navigation six months down the line usually costs twice as much as building it properly from the start.\n\nBuild your business infrastructure on solid foundations. At Veltrix Hub, we engineer custom, robust web platforms designed for speed, security, and measurable client acquisition.",
    firstComment: "Do not let poor code cost you ready buyers. Talk to our engineering team on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov25-cheap-website-costly.jpg"],
    scheduledFor: '2026-11-23T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-23 EVENING TWITTER ---
  {
    id: 'sched_2026_12_21_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "CAREER STRATEGY",
    carePillars: "Reliability + Emotion",
    caption: "To founders and business owners:\n\nIf you could put ONE manual process in your business on complete autopilot by next week, what would it be?\n\n\u2022 Customer inquiries\n\u2022 Invoicing & receipts\n\u2022 Lead qualification\n\nTell me below. Let's map out how it works! \ud83d\udc47",
    mediaUrls: [],
    scheduledFor: '2026-12-21T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-24 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_24_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "CLARITY OVER CLEVERNESS",
    carePillars: "Curiosity + Alignment",
    caption: "Poetic taglines sound smart in meetings, but plain language makes sales on the internet.",
    firstComment: "We engineer website architectures that state your value in 5 seconds and convert visitors immediately. Message our team:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov25.jpg"],
    scheduledFor: '2026-11-24T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-24 MORNING TWITTER ---
  {
    id: 'sched_2026_12_22_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "WEB PERFORMANCE",
    carePillars: "Curiosity + Alignment",
    caption: "A simple tool that solves one acute business pain is worth 10x more than complex software that does 100 things poorly.\n\nFind the bottleneck.\nEliminate the friction.\nMake it dead simple to use.\n\nSimplicity is the ultimate sophistication \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-22T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-24 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_24_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "CONVERSION LEAKS EXPLAINED",
    carePillars: "Curiosity + Reliability",
    caption: "Why do visitors leave a website without taking the next step?\n\nYou have spent money running ads and promoting your business online. Visitors land on your website, but ninety-five out of a hundred exit without making an inquiry.\n\nHere are the three primary conversion leaks:\n\n1. Ambiguous value propositions. Within the first screen, the visitor cannot tell whether you service their specific location, what problem you solve, or why you are better than alternatives.\n2. Hidden pricing benchmarks. When prices are completely absent, customers assume you are either too expensive or that you will quote arbitrary prices based on who is asking.\n3. Friction-heavy action pathways. Demanding an account registration, lengthy form completion, or forcing users through multiple pages to ask a question kills buyer momentum.\n\nPlug these leaks with clear headlines, upfront pricing indicators, and direct WhatsApp contact channels.\n\nAt Veltrix Hub, our technical team builds conversion-optimized web applications that guide incoming traffic directly toward confirmed sales.",
    firstComment: "Audit and plug your conversion leaks today. Connect with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov25-visitors-leave-website.jpg"],
    scheduledFor: '2026-11-24T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-24 EVENING TWITTER ---
  {
    id: 'sched_2026_12_22_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "COMMUNITY / DISCUSSION",
    carePillars: "Reliability + Emotion",
    caption: "The developer wealth formula:\n\n1. Find a business spending 20 hours/week on manual admin\n2. Build an automated system that handles it in 20 seconds\n3. Package and sell that solution to 10 similar businesses\n\nThat's how engineers build real financial freedom \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-12-22T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-25 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_25_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "THE 5-SECOND RULE",
    carePillars: "Curiosity + Alignment",
    caption: "Your website has only 5 seconds to answer: What do you sell? Who is it for? And how do I buy it?",
    firstComment: "Get a clear, conversion-tested website for your business. Chat with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov25.jpg"],
    scheduledFor: '2026-11-25T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-25 MORNING TWITTER ---
  {
    id: 'sched_2026_12_23_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "SENIOR ENGINEERING",
    carePillars: "Curiosity + Alignment",
    caption: "My 4-step framework to automate any business:\n\n1. Identify the repetitive manual task\n2. Map the data triggers & APIs\n3. Connect AI logic with deterministic rules\n4. Measure hours saved and revenue gained\n\nAutomate bottlenecks, scale revenue \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-23T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-25 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_25_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "MAKING FIRST IMPRESSIONS COUNT",
    carePillars: "Curiosity + Alignment",
    caption: "Your website has only a moment to make a clear first impression.\n\nOnline visitors do not give second chances. Research shows users form an opinion about your business within fifty milliseconds of landing on your page.\n\nThat opinion determines whether they explore your services or immediately hit the back button.\n\nWhat drives that rapid first impression?\n1. Visual hierarchy and clean typography. Crammed layouts and mismatched fonts communicate amateur operations, regardless of how good your actual service is.\n2. Above-the-fold clarity. Your headline, primary service offerings, and contact button must be fully visible without scrolling on both mobile phones and laptops.\n3. Lightning-fast response. If your website stutters while loading images, visitors subconsciously associate that lag with slow delivery and poor customer care.\n\nProfessional digital presentation is not an indulgence. It is your strongest competitive advantage.\n\nAt Veltrix Hub, we build clean, modern, and rapid web platforms tailored to establish instant credibility for serious growing businesses.",
    firstComment: "Elevate your online presentation to executive standards. Talk to Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov25-moment-first-impression.jpg"],
    scheduledFor: '2026-11-25T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-25 EVENING TWITTER ---
  {
    id: 'sched_2026_12_23_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "WEEKLY REFLECTION",
    carePillars: "Reliability + Emotion",
    caption: "28 days. 56 posts. One mission:\n\nTo bridge technical software skills with real business revenue and AI automation.\n\nNeed to automate your customer inquiries, booking, or sales pipeline? Send me a DM or let's connect!\n\nOnward to building higher-leverage systems \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-23T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-26 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_26_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "ADS VS INFRASTRUCTURE",
    carePillars: "Curiosity + Alignment",
    caption: "Spending money on ads before fixing your landing page is like pouring water into a bucket full of holes.",
    firstComment: "We build high-converting landing pages that maximize your return on ad spend. Message our team:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov26.jpg"],
    scheduledFor: '2026-11-26T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-26 MORNING TWITTER ---
  {
    id: 'sched_2026_11_26_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "COMPONENT ARCHITECTURE",
    carePillars: "Curiosity + Alignment",
    caption: "Most developers sell code.\nI build automated systems that make businesses money.\n\nHi, I\u2019m Abiodun \ud83d\udc4b \u2014 Software Engineer & AI Automation Builder.\n\nOver 28 days, I'm breaking down practical AI workflows & monetizing tech skills.\n\nFollow along! \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-11-26T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-26 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_26_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE PRE-AD AUDIT",
    carePillars: "Reliability + Alignment",
    caption: "Before you spend more money on ads, check where your visitors will land.\n\nIncreasing your ad budget when your website is not converting is the fastest way to burn capital. More traffic will only accelerate your losses if your landing page fails to convert.\n\nBefore launching your next marketing campaign, check these essentials:\n\n1. Message consistency. The exact promise made in your social media ad must appear word-for-word as the headline on your landing page. Disconnected headlines break user trust instantly.\n2. Dedicated offer landing pages. Never send paid traffic to a generic homepage with twenty distracting navigation links. Direct them to a focused page built around a single specific call to action.\n3. Frictionless inquiry pathways. Ensure your contact button opens WhatsApp with a pre-filled message referencing the specific promotion they clicked.\n\nWhen your landing page matches visitor expectations and makes action effortless, your cost per acquisition plummets.\n\nAt Veltrix Hub, we build specialized landing pages and conversion funnels engineered to convert paid traffic into paying customers.",
    firstComment: "Maximize your advertising ROI with custom landing pages. Contact Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov26-spend-more-on-ads.jpg"],
    scheduledFor: '2026-11-26T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-26 EVENING TWITTER ---
  {
    id: 'sched_2026_11_26_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "CLIENT & PRODUCT",
    carePillars: "Reliability + Emotion",
    caption: "Generic AI chatbots give polite answers.\nAutomated AI workflows close sales.\n\nReal automation:\n1. Ingests customer inquiry\n2. Checks live pricing & inventory\n3. Sends payment link in 20s\n\nDon't build chatbots. Build revenue pipelines \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-11-26T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-27 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_27_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "PRICING POWER",
    carePillars: "Curiosity + Alignment",
    caption: "If your brand looks amateur online, high-paying clients will assume your actual work is amateur too.",
    firstComment: "Transform your web presence into an executive-grade platform that commands premium pricing. Reach out:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov27.jpg"],
    scheduledFor: '2026-11-27T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-27 MORNING TWITTER ---
  {
    id: 'sched_2026_11_27_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "JAVASCRIPT MASTERY",
    carePillars: "Curiosity + Alignment",
    caption: "78% of customers buy from the business that replies first.\n\nIf your team takes 3 hours to answer a WhatsApp inquiry, you are giving revenue away to competitors.\n\nAutomate the first response. Qualify leads instantly.\n\nSpeed to lead is your unfair advantage \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-11-27T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-27 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_27_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE VALUE PERCEPTION GAP",
    carePillars: "Reliability + Emotion",
    caption: "Does your business look like it offers the value you charge for?\n\nThere is often a painful gap between the high quality of work a business delivers and how amateur it appears online.\n\nYou might have years of experience, a verified track record, and outstanding client results. But if your online presence consists solely of compressed social media graphics and a free email address, new prospects cannot distinguish you from a beginner.\n\nHigh-value clients pay for certainty and professionalism. They look for:\n1. A custom domain and corporate web platform that proves institutional stability.\n2. Comprehensive case studies outlining client challenges, solutions, and concrete outcomes.\n3. Professional executive communication channels that respond systematically without delay.\n\nWhen your digital presence matches the actual caliber of your service, price resistance disappears.\n\nAt Veltrix Hub, we build corporate-grade digital platforms that elevate your brand positioning and give premium clients the confidence to pay what you are worth.",
    firstComment: "Close the perception gap and command premium client fees. Message Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov27-worth-price-you-charge.jpg"],
    scheduledFor: '2026-11-27T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-27 EVENING TWITTER ---
  {
    id: 'sched_2026_11_27_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS & FRICTION",
    carePillars: "Reliability + Emotion",
    caption: "Stop charging \\$30/hour for programming.\n\nClients don't care how many hours you code.\nThey care about outcomes:\n\u2022 Recovering \\$5,000 in abandoned carts\n\u2022 Saving 15 staff hours a week\n\nCharge for the value of the solution, not your time \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-11-27T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-28 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_28_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "PERMANENT ASSETS",
    carePillars: "Curiosity + Alignment",
    caption: "A WhatsApp status lasts 24 hours. A custom web platform works for your business every single day.",
    firstComment: "Build permanent digital assets that generate leads 365 days a year. Chat with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov28.jpg"],
    scheduledFor: '2026-11-28T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-28 MORNING TWITTER ---
  {
    id: 'sched_2026_11_28_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "DEBUGGING DISCIPLINE",
    carePillars: "Curiosity + Alignment",
    caption: "Copying customer orders from WhatsApp into Excel is a waste of human talent.\n\nWith one simple automation:\n\u2022 Customer messages requirements\n\u2022 AI generates instant quotation\n\u2022 Order logs to CRM automatically\n\nZero manual copy-pasting \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-11-28T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-28 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_28_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "PERMANENT ASSETS VS DISAPPEARING POSTS",
    carePillars: "Reliability + Alignment",
    caption: "Your products deserve more than a WhatsApp status that disappears.\n\nRelying entirely on daily WhatsApp status updates to drive your sales is exhausting. You post twenty photos every morning, answer repetitive inquiries all afternoon, and twenty-four hours later, everything vanishes into thin air.\n\nThat is the treadmill of manual hustle.\n\nSustainable business growth requires permanent digital assets:\n1. Searchable online catalogs. Allow customers to browse past collections, view real-time availability, and filter by size or category whenever they choose.\n2. Search engine visibility. Unlike statuses that are invisible to Google, an indexed web catalog allows customers searching for your products to find and contact you organically.\n3. Automated reference links. Instead of sending forty individual pictures to every inquiry, send a single structured link that showcases your full range professionally.\n\nStop building your business on disappearing posts. Build permanent infrastructure that works while you rest.\n\nAt Veltrix Hub, we turn transient social businesses into scalable digital brands with structured web catalogs and automated order routing.",
    firstComment: "Graduate from temporary statuses to a permanent web catalog. Connect with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov28-whatsapp-status-disappears.jpg"],
    scheduledFor: '2026-11-28T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-28 EVENING TWITTER ---
  {
    id: 'sched_2026_11_28_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "TEAMWORK & CULTURE",
    carePillars: "Reliability + Emotion",
    caption: "Hourly billing punishes you for being fast.\n\nIf you solve in 2 hours a problem that takes a beginner 20 hours, why should you earn 10x less?\n\nPrice based on the expensive headache you eliminate for the client.\n\nDo you still bill by the hour? \ud83d\udcac",
    mediaUrls: [],
    scheduledFor: '2026-11-28T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-29 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_29_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "TECHNICAL PRUDENCE",
    carePillars: "Curiosity + Alignment",
    caption: "The most expensive website is the one that was built cheap and had to be rebuilt six months later.",
    firstComment: "We engineer durable, scalable software and web architectures built to last. Partner with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov29.jpg"],
    scheduledFor: '2026-11-29T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-29 MORNING TWITTER ---
  {
    id: 'sched_2026_11_29_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "RESPONSIVE UX",
    carePillars: "Curiosity + Alignment",
    caption: "Golden rule for business owners:\n\nIf any task in your business is repeated 5 times a day by a human, it should be automated.\n\n\u2022 Sending booking confirmations\n\u2022 Dispatching invoices\n\u2022 Following up on unpaid balances\n\nAutomate admin. Focus on growth \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-11-29T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-29 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_29_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE MONTHLY HEALTH CHECK",
    carePillars: "Reliability + Alignment",
    caption: "Three simple checks every business owner should run on their website once a month:\n\n1. Test your contact pathways. Click every WhatsApp button, submit a test inquiry through your form, and call your listed number. It is alarming how many businesses discover their contact form has been failing silently for weeks while leads vanished.\n\n2. Audit your mobile speed. Open Google PageSpeed Insights on your smartphone and enter your URL. If uncompressed images or heavy plugins have slowed your load time past four seconds, clean them up immediately.\n\n3. Verify your core information. Confirm that your opening hours, pricing guides, active services, and physical address are completely accurate. Outdated details erode customer trust faster than almost anything else.\n\nYour website is an active digital employee. A ten-minute monthly review protects your pipeline and ensures ready buyers never encounter a broken door.\n\nAt Veltrix Hub, we provide continuous technical maintenance and conversion monitoring so your digital systems stay fast, secure, and ready to convert.",
    firstComment: "Let us handle your monthly website maintenance and performance audits. Contact us on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov29-three-website-checks.jpg"],
    scheduledFor: '2026-11-29T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-29 EVENING TWITTER ---
  {
    id: 'sched_2026_11_29_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "CONVERSION ECONOMICS",
    carePillars: "Reliability + Emotion",
    caption: "Your website isn't an online business card.\nIt\u2019s your 24/7 salesperson.\n\nIf a visitor lands on your site and can't:\n1. Tell what you do in 3 seconds\n2. Find pricing easily\n3. Message you in 1 tap\n\nThey will leave and buy from your competitor \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-11-29T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-30 MORNING FACEBOOK ---
  {
    id: 'sched_2026_11_30_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "TRANSPARENT PRICING",
    carePillars: "Curiosity + Alignment",
    caption: "If your pricing is a complete secret, customers assume they cannot afford you and move on to your competitor.",
    firstComment: "We help brands present pricing frameworks that filter tire-kickers and attract serious buyers. Message our team:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-nov30.jpg"],
    scheduledFor: '2026-11-30T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-30 MORNING TWITTER ---
  {
    id: 'sched_2026_11_30_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "REACT STATE MANAGEMENT",
    carePillars: "Curiosity + Alignment",
    caption: "Customers browse and buy at 11:00 PM.\nIf nobody is awake to answer questions, that deal is gone.\n\nAn automated AI assistant handles:\n\u2022 FAQs & product specs\n\u2022 Live appointment booking\n\u2022 Payment links\n\nMake sales while your team sleeps \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-11-30T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-11-30 EVENING FACEBOOK ---
  {
    id: 'sched_2026_11_30_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "EXPENSIVE WEBSITE MISTAKES",
    carePillars: "Curiosity + Reliability",
    caption: "There is one website mistake that is easy to miss and expensive to ignore.\n\nBusiness owners frequently spend weeks agonizing over color palettes, logo positioning, and aesthetic fonts. Meanwhile, their primary inquiry pathway is silently broken.\n\nHere is what happens:\n1. A potential buyer lands on your site, reads your offer, and clicks the inquiry button.\n2. The button connects to an outdated form with an unmonitored email address or a broken WhatsApp redirect link.\n3. The visitor sees an error message, gives up, and immediately searches for another vendor on Google.\n\nYou never receive an error notification. You never see the customer you lost. The inquiry simply vanishes into thin air.\n\nTest your conversion channels like an actual customer at least once a month.\n\nAt Veltrix Hub, we build redundant inquiry routing that sends lead alerts directly to your phone within three seconds, ensuring no buyer ever slips through the cracks.",
    firstComment: "Protect your sales pipeline with verified conversion engineering. Contact Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-nov30-website-mistake-ignore.jpg"],
    scheduledFor: '2026-11-30T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-11-30 EVENING TWITTER ---
  {
    id: 'sched_2026_11_30_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "RECRUITER / HIRING",
    carePillars: "Reliability + Emotion",
    caption: "How developers build \\$3k\u2013\\$5k/month in recurring revenue:\n\nFind 5 local businesses (dentists, gyms, real estate).\nBuild them an automated booking & WhatsApp follow-up system.\nCharge \\$500/mo to maintain it.\n\nRecurring software retainers beat one-off gigs \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-11-30T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-01 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_01_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "FUNCTIONAL DESIGN",
    carePillars: "Curiosity + Alignment",
    caption: "Good design is not how a website looks. Good design is how easily a first-time visitor buys.",
    firstComment: "We build high-performance e-commerce and lead gen platforms designed for seamless user checkout. Connect with us:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec01.jpg"],
    scheduledFor: '2026-12-01T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-01 MORNING TWITTER ---
  {
    id: 'sched_2026_12_01_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "ACCESSIBILITY (A11Y)",
    carePillars: "Curiosity + Alignment",
    caption: "A 1-second delay in page load time cuts customer conversions by 7%.\n\nIf your business earns \\$10,000/month online, a slow site costs you \\$700 every single month.\n\nSite speed isn't technical vanity.\nSpeed is direct revenue optimization \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-01T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-01 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_01_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "YOUR REAL COMPETITOR",
    carePillars: "Curiosity + Alignment",
    caption: "Your biggest online competitor may not be the business you expect.\n\nMost founders spend considerable energy monitoring other businesses in their industry, checking competitor price points and product launches.\n\nIn digital commerce, your biggest rival is rarely another company.\n\nYour biggest competitor is visitor inertia and hesitation:\n1. The distraction of social notifications pulling your buyer away before they finish reading your offer.\n2. The frustration of a mobile page taking five seconds to load on a 4G connection.\n3. The friction of waiting twenty minutes for an inquiry reply while buyer urgency cools off.\n\nYou do not need to beat twenty competitors. You only need to make purchasing easier, faster, and clearer than doing nothing.\n\nAt Veltrix Hub, we build digital infrastructure that cuts load latency, answers buyer questions instantly, and closes deals before momentum is lost.",
    firstComment: "Eliminate buying friction and outperform your real competitors. Talk to Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec01-biggest-competitor.jpg"],
    scheduledFor: '2026-12-01T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-01 EVENING TWITTER ---
  {
    id: 'sched_2026_12_01_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "COMMUNICATION SKILLS",
    carePillars: "Reliability + Emotion",
    caption: "To business owners and founders:\n\nWhat is the single most annoying, repetitive task you or your staff waste hours on every week?\n\nInvoicing? Answering WhatsApp DMs? Scheduling appointments?\n\nDrop it below. Let's see if it can be automated! \ud83d\udcac",
    mediaUrls: [],
    scheduledFor: '2026-12-01T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-02 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_02_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "PROFESSIONAL DOMAIN",
    carePillars: "Curiosity + Alignment",
    caption: "Stop sending high-value prospects to an Instagram bio link. Give them a professional home to evaluate your business.",
    firstComment: "Establish your brand's official corporate web presence with custom engineering from Veltrix Hub:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec02.jpg"],
    scheduledFor: '2026-12-02T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-02 MORNING TWITTER ---
  {
    id: 'sched_2026_12_02_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PORTFOLIO & SHOWCASE",
    carePillars: "Curiosity + Alignment",
    caption: "If your business stops making money the moment you step away, you don't own a business.\nYou own a stressful job.\n\nTrue business leverage:\n\u2022 Automated lead capture\n\u2022 Automated follow-ups\n\u2022 Automated delivery\n\nBuild systems that work without you \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-02T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-02 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_02_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "WHY CUSTOMERS DO NOT BUY",
    carePillars: "Curiosity + Reliability",
    caption: "What if your website is not the real reason customers are not buying?\n\nWhen conversions drop, business owners often assume they need a brand-new website template, new brand colors, or modern graphic design.\n\nThey spend weeks on redesigns, only to discover sales remain completely flat.\n\nThe issue is rarely visual aesthetics. The underlying blocker is usually strategic:\n1. Vague positioning. You are trying to sell everything to everyone instead of solving one specific problem for an identifiable customer.\n2. Lack of perceived safety. The visitor cannot tell whether your business has delivered for real clients in the past because reviews and proof are nowhere to be found.\n3. Unclear next steps. There is no obvious call to action telling the prospect exactly how to book a consultation or place an order.\n\nBefore paying for cosmetic redesigns, fix your offer clarity and proof architecture.\n\nAt Veltrix Hub, we diagnose your entire conversion funnel from initial headline to final inquiry, ensuring your platform converts traffic into tangible revenue.",
    firstComment: "Fix your conversion funnel with strategic technical engineering. Message Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec02-website-real-reason.jpg"],
    scheduledFor: '2026-12-02T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-02 EVENING TWITTER ---
  {
    id: 'sched_2026_12_02_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "MID-POINT REFLECTION",
    carePillars: "Reliability + Emotion",
    caption: "Week 1 complete! \ud83d\ude80\n\nThe biggest difference between a coder and a high-earning tech partner:\n\n\u2022 Coders talk about frameworks and syntax\n\u2022 Partners talk about revenue, automation, and saved hours\n\nSpeak the language of business profit and you'll never lack clients \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-12-02T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-03 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_03_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "ROI VELOCITY",
    carePillars: "Curiosity + Alignment",
    caption: "A slow website does not just frustrate visitors. It quietly kills your advertising return on investment.",
    firstComment: "Speed up your web infrastructure and slash your cost per customer acquisition. Message Veltrix Hub:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec03.jpg"],
    scheduledFor: '2026-12-03T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-03 MORNING TWITTER ---
  {
    id: 'sched_2026_12_03_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "TECH & PRACTICALITY",
    carePillars: "Curiosity + Alignment",
    caption: "Don't pitch \"custom software development\". It sounds expensive and risky.\n\nPitch a specific outcome:\n\"I install an automated WhatsApp assistant that qualifies your leads and books appointments 24/7.\"\n\nClear offer. Obvious ROI. Instant yes \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-03T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-03 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_03_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE SILENT CUSTOMER LEAK",
    carePillars: "Reliability + Emotion",
    caption: "You may be losing potential customers before they ever contact you.\n\nOne of the most dangerous metrics in business is the silent visitor: the qualified buyer who arrived on your site, spent sixty seconds looking around, and left without saying a single word.\n\nThey had purchasing intent and the budget to buy. Why did they leave?\n1. Unclear terms and delivery timelines. If they cannot quickly confirm how long delivery takes or how service is delivered, they leave to find an answer elsewhere.\n2. Missing verification details. An unfamiliar buyer looks for company registration, direct office addresses, or executive identities before parting with their money.\n3. Too much friction to ask a simple question. If asking a price requires submitting a lengthy form with an email address, they will simply open a competitor's direct WhatsApp chat.\n\nMake reaching your team effortless and present your credentials prominently.\n\nAt Veltrix Hub, we build trust-engineered platforms that anticipate buyer concerns and eliminate hesitation before inquiries are lost.",
    firstComment: "Turn silent visitors into active, qualified buyers. Talk with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec03-losing-customers-before-contact.jpg"],
    scheduledFor: '2026-12-03T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-03 EVENING TWITTER ---
  {
    id: 'sched_2026_12_03_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS FIRST IMPRESSION",
    carePillars: "Reliability + Emotion",
    caption: "Business owners don't care about AI, LLMs, or fancy algorithms.\n\nThey care about 3 things:\n1. Will it get me more customers?\n2. Will it cut my operating costs?\n3. Will it save me time?\n\nIf your tech doesn't do one of these, don't build it \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-03T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-04 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_04_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "ACTIVE CREDENTIALS",
    carePillars: "Curiosity + Alignment",
    caption: "Never make a client ask: \"Are you still in business?\" Keep your digital presence active, current, and verified.",
    firstComment: "Maintain an active, credible digital footprint with continuous updates from Veltrix Hub. Reach out:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec04.jpg"],
    scheduledFor: '2026-12-04T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-04 MORNING TWITTER ---
  {
    id: 'sched_2026_12_04_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "API INTEGRATION",
    carePillars: "Curiosity + Alignment",
    caption: "Chasing unpaid invoices with awkward phone calls drains mental energy.\n\nAutomated payment reminders:\n\u2022 Friendly alert 3 days before due date\n\u2022 1-click payment link on due date\n\u2022 Automated receipt upon payment\n\nGet paid faster without uncomfortable calls \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-04T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-04 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_04_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE ZERO-INQUIRY DIAGNOSTIC",
    carePillars: "Curiosity + Alignment",
    caption: "Here is what I would check first if a business website was not getting inquiries:\n\nWhen traffic lands on a website but inquiries remain at zero, do not guess what is wrong. Run this diagnostic:\n\n1. The Mobile Tap Test. Open your website on a mobile phone with low cellular signal. Tap every single button. Does your inquiry button open WhatsApp immediately with a clean pre-filled prompt, or does it trigger an error screen?\n2. The 5-Second Headline Audit. Does your primary headline state the concrete result you deliver, or is it a vague philosophical slogan?\n3. The Proof Placement. Is your client social proof buried in a footer subpage, or is it prominently positioned directly beneath your primary offer?\n\nIn almost every audit, fixing these three elements unlocks an immediate flow of inquiries without spending an extra dollar on marketing.\n\nAt Veltrix Hub, we perform systematic conversion audits to help business owners turn stagnant websites into dependable lead engines.",
    firstComment: "Request a comprehensive conversion audit for your business website on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec04-check-first-no-inquiries.jpg"],
    scheduledFor: '2026-12-04T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-04 EVENING TWITTER ---
  {
    id: 'sched_2026_12_04_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "NETWORKING & BREADTH",
    carePillars: "Reliability + Emotion",
    caption: "The fastest way to 10x your software income:\n\nStop asking:\n\"How do I write this function?\"\n\nStart asking:\n\"How does this software directly generate revenue or cut expenses for the client?\"\n\nBusiness acumen turns good developers into wealthy builders \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-12-04T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-05 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_05_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "COMPOUNDING SYSTEMS",
    carePillars: "Curiosity + Alignment",
    caption: "Consistency beats intensity. Two focused digital inquiries a day will build a bigger company than occasional viral posts.",
    firstComment: "We engineer automated inbound pipelines that generate predictable client inquiries every single week. Message Veltrix Hub:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec05.jpg"],
    scheduledFor: '2026-12-05T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-05 MORNING TWITTER ---
  {
    id: 'sched_2026_12_05_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "CLEAN CODE",
    carePillars: "Curiosity + Alignment",
    caption: "The 3-second website test:\n\nHand your phone to a stranger with your website open for 3 seconds, then take it back.\n\nAsk them:\n\"What do we sell, and who is it for?\"\n\nIf they can't answer, your messaging is costing you customers every day \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-05T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-05 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_05_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE DAILY POSTING TRAP",
    carePillars: "Reliability + Emotion",
    caption: "You post every day, but the sales still are not coming. What could be missing?\n\nIt is one of the most frustrating traps in modern business: you spend three hours designing flyers and writing social media captions daily, but your bank account does not reflect the effort.\n\nHere is the underlying reality: social media algorithms are designed to keep users on their app, not to grow your revenue.\n\nSocial content gets attention, but attention without a conversion mechanism evaporates:\n1. You have no dedicated landing page to collect customer details and qualify serious buyers.\n2. You have no automated inquiry flow to follow up with people who showed interest three days ago.\n3. Your buying process is entirely manual, forcing prospects into slow DM conversations that fizzle out.\n\nStop relying on daily posting alone to feed your business. Build a dedicated conversion hub that captures audience interest and converts it into revenue automatically.\n\nAt Veltrix Hub, we engineer complete inbound systems that turn social visibility into verifiable customer acquisition.",
    firstComment: "Build a real digital conversion hub for your brand. Message Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec05-post-every-day-no-sales.jpg"],
    scheduledFor: '2026-12-05T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-05 EVENING TWITTER ---
  {
    id: 'sched_2026_12_05_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "DIGITAL TRANSFORMATION",
    carePillars: "Reliability + Emotion",
    caption: "Don't try to build the next Facebook or Uber.\n\nBuild an unsexy micro-tool for a specific niche:\n\u2022 Automated invoice generator for mechanics\n\u2022 WhatsApp appointment scheduler for salons\n\n40 clients paying \\$50/month is \\$2,000/mo in pure cash flow \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-05T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-06 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_06_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "SPEED AS MOAT",
    carePillars: "Curiosity + Alignment",
    caption: "If your customer support takes 4 hours to reply, your competitors will close the deal in 4 minutes.",
    firstComment: "Automate instant 24/7 lead responses on WhatsApp and web with Veltrix Hub. Connect with our team:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec06.jpg"],
    scheduledFor: '2026-12-06T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-06 MORNING TWITTER ---
  {
    id: 'sched_2026_12_06_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "FRONTEND ARCHITECTURE",
    carePillars: "Curiosity + Alignment",
    caption: "85% of modern customers visit your business on a smartphone.\n\nIf your mobile site has:\n\u2022 Tiny un-clickable buttons\n\u2022 Long forms with 12 fields\n\u2022 Unoptimized images that lag\n\nYou are actively pushing customers to your competitors. Fix mobile first \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-06T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-06 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_06_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE EFFORT VS INFRASTRUCTURE GAP",
    carePillars: "Reliability + Emotion",
    caption: "You are working harder to promote your business, but growth still feels slow.\n\nWhen business growth stalls, the traditional advice is to work harder: send more cold outreach, run more campaigns, and spend more late nights managing customer DMs.\n\nWorking harder inside a broken system only leads to founder burnout.\n\nEffort cannot compensate for missing infrastructure:\n1. If your website takes six seconds to load, doubling your ad spend only doubles the money you lose to bounce rates.\n2. If inquiry qualification is manual, taking on more leads simply creates a severe operational bottleneck.\n3. If order fulfillment is tracked on paper, inventory errors will destroy client trust as volume increases.\n\nTo grow predictably, you do not need more sweat. You need scalable digital systems that handle inquiries, payments, and confirmations automatically.\n\nAt Veltrix Hub, we build enterprise-grade software and web platforms that scale your operations smoothly without multiplying your workload.",
    firstComment: "Scale your business operations with custom automation. Speak with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec06-working-harder-slow-growth.jpg"],
    scheduledFor: '2026-12-06T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-06 EVENING TWITTER ---
  {
    id: 'sched_2026_12_06_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "INTERVIEW STRATEGY",
    carePillars: "Reliability + Emotion",
    caption: "Why clients happily pay \\$3,000 for software:\n\nIf a business loses \\$10,000 a year in missed inquiries, paying \\$3,000 for an automated booking system isn't an expense.\n\nIt's an immediate \\$7,000 profit.\n\nFrame your work as ROI, and price resistance vanishes \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-12-06T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-07 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_07_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "TRUST VS LOGOS",
    carePillars: "Curiosity + Alignment",
    caption: "Your logo is only 5 percent of your brand. The other 95 percent is the trust customers feel when doing business with you.",
    firstComment: "We engineer high-trust digital assets that establish corporate credibility and elevate client confidence. Connect with us:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec07.jpg"],
    scheduledFor: '2026-12-07T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-07 MORNING TWITTER ---
  {
    id: 'sched_2026_12_07_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PASSION FOR FRONTEND",
    carePillars: "Curiosity + Alignment",
    caption: "Stop wasting 45 minutes on discovery calls with unqualified prospects.\n\nUse automated screening:\n\u2022 What is your budget range?\n\u2022 When do you need this launched?\n\u2022 What is your primary objective?\n\nOnly spend time talking to ready buyers \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-07T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-07 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_07_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "FOLLOWERS VS CUSTOMERS",
    carePillars: "Curiosity + Alignment",
    caption: "More followers will not automatically bring more customers. Here is what else matters:\n\nA social media account with fifty thousand followers can easily generate less monthly profit than a focused business with five hundred qualified contacts.\n\nFollowers represent passive entertainment. Customers represent verified transactions.\n\nTo turn followers into paying buyers, three bridges are required:\n1. Targeted problem alignment. Your audience must know the exact business challenge you solve, not just enjoy entertaining video clips.\n2. Institutional credibility. Serious clients verify businesses outside social media: they look for an official corporate website, transparent policies, and verifiable credentials.\n3. Frictionless transaction pathways. When someone decides to buy, they should not have to navigate back-and-forth chat threads just to obtain an invoice or account number.\n\nFocus on building conversion systems instead of chasing viral follower milestones.\n\nAt Veltrix Hub, we engineer digital business systems that convert audience attention into predictable corporate revenue.",
    firstComment: "Build a predictable revenue engine from your existing audience. Message Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec07-more-followers-not-customers.jpg"],
    scheduledFor: '2026-12-07T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-07 EVENING TWITTER ---
  {
    id: 'sched_2026_12_07_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "FOUNDER ENGAGEMENT",
    carePillars: "Reliability + Emotion",
    caption: "To business owners and founders:\n\nWhat is the #1 objection potential clients give you before buying?\n\n\"Too expensive\"? \"Need to think about it\"? \"Send a proposal\"?\n\nMost objections stem from unclear digital positioning. Let's discuss below! \ud83d\udcac",
    mediaUrls: [],
    scheduledFor: '2026-12-07T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-08 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_08_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "OWNED PLATFORMS",
    carePillars: "Curiosity + Alignment",
    caption: "Do not build a digital business on rented land alone. Own your domain, your customer database, and your website.",
    firstComment: "Own your business infrastructure with a dedicated web platform from Veltrix Hub. Speak with us:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec08.jpg"],
    scheduledFor: '2026-12-08T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-08 MORNING TWITTER ---
  {
    id: 'sched_2026_12_08_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "ERROR HANDLING UX",
    carePillars: "Curiosity + Alignment",
    caption: "Building your business only on Instagram or TikTok is building on rented land.\n\nAn algorithm tweak or ban can kill your pipeline overnight.\n\nOwn your assets:\n\u2022 Dedicated high-converting website\n\u2022 Owned customer email & phone list\n\nProtect your business \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-08T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-08 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_08_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE PURPOSE-DRIVEN WEBSITE",
    carePillars: "Curiosity + Alignment",
    caption: "A website does not grow a business by itself. It needs a clear purpose.\n\nHaving a website is not a badge of honor. A website that sits on the internet without a defined assignment is simply an ongoing hosting expense.\n\nEvery effective business website is built around one primary job:\n1. For service businesses: qualify incoming leads, filter out budget mismatches, and book consultations automatically.\n2. For product brands: display real-time inventory, handle seamless checkout, and route orders directly to fulfillment.\n3. For corporate agencies: establish enterprise authority, showcase proven case studies, and initiate structured RFP inquiries.\n\nWhen your website has one clear mission, every headline, testimonial, and button works toward that single measurable goal.\n\nStop treating your website as an online brochure. Build it as an active revenue generator.\n\nAt Veltrix Hub, we build goal-oriented web applications engineered to achieve specific business outcomes from day one.",
    firstComment: "Turn your website into an active revenue generator. Talk with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec08-website-clear-purpose.jpg"],
    scheduledFor: '2026-12-08T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-08 EVENING TWITTER ---
  {
    id: 'sched_2026_12_08_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PROFESSIONAL GROWTH",
    carePillars: "Reliability + Emotion",
    caption: "The easiest way to close a \\$2,000 tech project:\n\nDon't send a 10-page text proposal.\nRecord a 2-minute video:\n1. Show their current website bottleneck\n2. Demo a working prototype fixing it\n3. State the price and timeline\n\nVisual proof sells faster than words \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-08T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-09 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_09_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "FOLLOW-UP AUTOMATION",
    carePillars: "Curiosity + Alignment",
    caption: "An inquiry without follow-up is wasted marketing money. Automate your reminders or lose the deal.",
    firstComment: "Implement automated follow-up workflows that close warm leads systematically. Message Veltrix Hub:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec09.jpg"],
    scheduledFor: '2026-12-09T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-09 MORNING TWITTER ---
  {
    id: 'sched_2026_12_09_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "FULLSTACK / BACKEND AWARENESS",
    carePillars: "Curiosity + Alignment",
    caption: "Case study in automation:\n\nA client lost 40% of evening orders when staff logged off.\n\nWe deployed an automated WhatsApp order assistant.\nResult: Orders converted 24/7. Monthly revenue jumped by 35% in 30 days.\n\nAutomation prints revenue \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-09T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-09 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_09_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "UNBURDENING WHATSAPP",
    carePillars: "Reliability + Emotion",
    caption: "WhatsApp is a useful tool, but it should not have to do everything.\n\nWhatsApp is arguably the most powerful closing tool in commerce today. But when business owners use it to handle initial browsing, payment accounting, stock tracking, and customer onboarding simultaneously, the entire system grinds to a halt.\n\nManual chat management creates friction:\n1. Prospects wait three hours for basic price quotes while you type replies to thirty other chats.\n2. Details are lost in scrolling conversations, causing fulfillment errors and delayed shipments.\n3. You are chained to your phone eighteen hours a day, unable to step away without losing sales.\n\nUnburden your WhatsApp. Use a custom website to display products, calculate totals, and answer standard FAQs, and use WhatsApp exclusively to close warm, qualified buyers.\n\nAt Veltrix Hub, we build integrated web platforms that automate browsing and preliminary vetting while keeping your final sales conversations personal.",
    firstComment: "Free yourself from manual WhatsApp fatigue. Connect with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec09-whatsapp-not-everything.jpg"],
    scheduledFor: '2026-12-09T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-09 EVENING TWITTER ---
  {
    id: 'sched_2026_12_09_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "CODE REVIEWS & FEEDBACK",
    carePillars: "Reliability + Emotion",
    caption: "Day 14. Halfway through my 28-day business & automation series! \ud83d\ude80\n\nKey lesson so far:\nTechnology is commoditized. Practical solutions that save business owners time and generate cash flow are priceless.\n\nWhat has resonated most with you so far? Let me know below! \ud83d\udcac",
    mediaUrls: [],
    scheduledFor: '2026-12-09T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-10 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_10_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "CHECKOUT EFFICIENCY",
    carePillars: "Curiosity + Alignment",
    caption: "If your checkout process takes more than 3 steps, you are actively paying customers to leave.",
    firstComment: "Streamline your checkout and inquiry flows with custom web engineering from Veltrix Hub. Message us:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec10.jpg"],
    scheduledFor: '2026-12-10T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-10 MORNING TWITTER ---
  {
    id: 'sched_2026_12_10_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "AI IN ENGINEERING",
    carePillars: "Curiosity + Alignment",
    caption: "Why slow businesses bleed money:\n\nWhen someone wants a quote, they are ready to buy NOW.\nIf you reply in 5 minutes, conversion is 80%.\nIf you reply in 24 hours, conversion drops to 10%.\n\nAutomated instant responses aren't a luxury. They protect your pipeline \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-10T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-10 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_10_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "BEAUTY VS DIRECTION",
    carePillars: "Curiosity + Alignment",
    caption: "A beautiful website can still fail if people do not know what to do next.\n\nMany businesses spend considerable budgets hiring design agencies to craft visually stunning websites with full-screen video backgrounds, complex animations, and minimalist typography.\n\nYet months later, the business owner wonders why nobody is actually buying.\n\nAesthetic beauty without directional clarity is a recipe for low conversion:\n1. When everything looks artistic, the primary call-to-action button blends into the background.\n2. Visitors admire the visual flair, but leave without understanding how to initiate an order.\n3. Complex animation scripts slow down mobile page loading, frustrating customers on cellular data.\n\nClarity must always lead. Your website should tell visitors precisely what you do, why it matters to them, and what button to click next without ambiguity.\n\nAt Veltrix Hub, our technical team combines elegant modern aesthetics with laser-focused conversion architecture so your website looks exceptional and sells consistently.",
    firstComment: "Build a website that combines executive design with high conversion. Reach Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec10-beautiful-website-fails.jpg"],
    scheduledFor: '2026-12-10T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-10 EVENING TWITTER ---
  {
    id: 'sched_2026_12_10_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS CONVERSION",
    carePillars: "Reliability + Emotion",
    caption: "When selling software to businesses, never pitch technical features.\n\nDon't say: \"Built with Next.js & PostgreSQL.\"\nSay: \"Loads in 1 second and automatically sends orders straight to your phone.\"\n\nSell the vacation, not the airplane engine \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-12-10T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-11 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_11_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "CREDIBILITY ACCELERATORS",
    carePillars: "Curiosity + Alignment",
    caption: "Trust is the ultimate conversion accelerator. Display your verified credentials and testimonials prominently.",
    firstComment: "We build high-trust digital platforms engineered to turn skeptical prospects into committed buyers. Connect with us:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec11.jpg"],
    scheduledFor: '2026-12-11T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-11 MORNING TWITTER ---
  {
    id: 'sched_2026_12_11_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "CONTINUOUS LEARNING",
    carePillars: "Curiosity + Alignment",
    caption: "Practical AI workflow every team should use:\n\nRecord a 2-minute voice note after a client meeting.\nAI automatically:\n1. Transcribes the notes\n2. Pulls key deliverables & deadlines\n3. Emails a summary to the client\n\nSaves 4 hours of administrative busywork weekly \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-11T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-11 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_11_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE CREDIBILITY EQUATION",
    carePillars: "Reliability + Alignment",
    caption: "What makes customers trust one business website over another?\n\nWhen a customer searches for a service online, they typically open three competing tabs in their browser. All three businesses claim to be the best.\n\nWhich one wins the inquiry? The one that establishes the highest degree of trust the fastest.\n\nHere are the credibility signals that tip the balance:\n1. Verifiable business identity. An active CAC registration number, verified physical office address, and executive contact line eliminate the fear of internet fraud.\n2. Concrete proof of competence. Specific case studies detailing exact client problems, the solutions implemented, and verified results speak louder than generic marketing claims.\n3. Transparent terms of service. Clear refund policies, delivery guarantees, and straightforward pricing demonstrate corporate maturity.\n\nTrust is built deliberately into every line of code and every headline on your platform.\n\nAt Veltrix Hub, we build trust-engineered web platforms designed to position your company as the authoritative, risk-free choice in your market.",
    firstComment: "Elevate your business credibility and win high-value clients. Connect with Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec11-why-customers-trust-website.jpg"],
    scheduledFor: '2026-12-11T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-11 EVENING TWITTER ---
  {
    id: 'sched_2026_12_11_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "NETWORKING & OPPORTUNITIES",
    carePillars: "Reliability + Emotion",
    caption: "Don't build custom software when a simple automated workflow does the job.\n\nMost businesses don't need a \\$15,000 custom app.\nThey need an automated bridge between their website, WhatsApp, and spreadsheet.\n\nSimple, reliable solutions win every time \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-11T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-12 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_12_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "CONVERSION PRIORITY",
    carePillars: "Curiosity + Alignment",
    caption: "You do not need more website visitors if you are converting zero percent of the ones you already have.",
    firstComment: "Fix your conversion mechanics before spending on more traffic. Get a conversion audit with Veltrix Hub:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec12.jpg"],
    scheduledFor: '2026-12-12T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-12 MORNING TWITTER ---
  {
    id: 'sched_2026_12_12_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "CODE REVIEW CULTURE",
    carePillars: "Curiosity + Alignment",
    caption: "3 trust signals that instantly double your website conversions:\n\n1. Real customer photos & video testimonials\n2. Transparent pricing without hidden surprises\n3. A physical address or direct WhatsApp contact\n\nRemove hesitation, and sales naturally surge \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-12T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-12 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_12_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "WHERE INQUIRIES DIE",
    carePillars: "Curiosity + Reliability",
    caption: "People visit your website, but why are they not making inquiries?\n\nIt is disheartening to see analytics confirm that hundreds of unique users visited your business website this week, yet your WhatsApp inbox remained completely quiet.\n\nWhere did those potential inquiries disappear?\n1. The question was too hard to ask. If asking a price or timeline requires filling out a six-field contact form and waiting for an email response, prospects abandon the effort.\n2. The proposition lacked relevance. If your headline uses generic industry terms instead of speaking directly to the customer's specific problem, they assume you do not understand their needs.\n3. No risk reversal. Without clear warranties, verified client reviews, or satisfaction guarantees, the perceived risk of reaching out feels too high.\n\nFixing these friction points transforms a dormant website into an active inquiry magnet.\n\nAt Veltrix Hub, we build conversion-engineered web platforms that make initiating inquiries as fast and frictionless as tapping a button.",
    firstComment: "Turn passive web visitors into active customer inquiries. Message Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec12-visitors-no-inquiries.jpg"],
    scheduledFor: '2026-12-12T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-12 EVENING TWITTER ---
  {
    id: 'sched_2026_12_12_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PLATFORM OWNERSHIP",
    carePillars: "Reliability + Emotion",
    caption: "3 ways developers monetize skills without a 9-5:\n\n1. Workflow Automations: $1k-$3k streamlining operations\n2. Website Speed Audits: $500 fixing mobile load times\n3. Retainer Maintenance: $500/mo keeping systems live\n\nBuild your own income \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-12-12T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-13 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_13_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "ACCESSIBLE CONTACT",
    carePillars: "Curiosity + Alignment",
    caption: "Make your contact details impossible to miss. A customer ready to pay should never have to search for your number.",
    firstComment: "We design frictionless communication pathways that connect ready buyers straight to your phone. Message us:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec13.jpg"],
    scheduledFor: '2026-12-13T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-13 MORNING TWITTER ---
  {
    id: 'sched_2026_12_13_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "FRONTEND SECURITY",
    carePillars: "Curiosity + Alignment",
    caption: "Human error in data entry costs businesses thousands.\n\nWhen staff manually retype customer numbers or order details:\n\u2022 Digits get swapped\n\u2022 Deliveries get delayed\n\u2022 Customers get frustrated\n\nAutomated data syncing never forgets a digit. Zero errors \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-13T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-13 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_13_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "REMOVING BUYER HURDLES",
    carePillars: "Reliability + Alignment",
    caption: "Stop making customers work too hard to buy from your business.\n\nMany businesses unintentionally design their buying process like an obstacle course.\n\nConsider the typical journey:\n1. The customer finds your product and has to send a direct message to ask for the price.\n2. You take four hours to reply, by which time their buying impulse has cooled down.\n3. They agree to buy, but you have to manually copy-paste account numbers, ask for payment screenshots, and manually verify transactions.\n\nEvery manual hurdle cuts your completed sales by twenty to thirty percent.\n\nMake buying effortless. Provide transparent pricing, instant catalog selection, and direct one-click WhatsApp checkout so customers can complete transactions in sixty seconds.\n\nAt Veltrix Hub, we engineer streamlined e-commerce and lead workflows that eliminate friction and maximize completed business transactions.",
    firstComment: "Eliminate buying hurdles and accelerate your sales. Talk to Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec13-stop-making-customers-work-hard.jpg"],
    scheduledFor: '2026-12-13T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-13 EVENING TWITTER ---
  {
    id: 'sched_2026_12_13_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "RELATIONSHIP BUILDING",
    carePillars: "Reliability + Emotion",
    caption: "The easiest service to sell local businesses:\n\nFind a site where the booking button is broken on mobile or leads go unmonitored.\n\nShow them lost inquiries. Offer to connect it to WhatsApp.\n\nEasiest closed deal you'll ever have \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-13T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-14 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_14_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "LOCAL DISCOVERY",
    carePillars: "Curiosity + Alignment",
    caption: "If Google cannot find your business, your local competitors will take all your inbound customers.",
    firstComment: "We engineer websites with clean technical SEO and structured data to dominate local search. Chat with Veltrix Hub:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec14.jpg"],
    scheduledFor: '2026-12-14T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-14 MORNING TWITTER ---
  {
    id: 'sched_2026_12_14_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "ENGINEERING REALITY",
    carePillars: "Curiosity + Alignment",
    caption: "Why raw ChatGPT fails for business support:\n\nIt hallucinates fake discounts and promises things you don't offer.\n\nProfessional business AI uses deterministic guardrails:\n\u2022 Answers only from approved data\n\u2022 Escalates to humans\n\nReliability > hype \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-14T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-14 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_14_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "THE SEARCH VISIBILITY AUDIT",
    carePillars: "Curiosity + Alignment",
    caption: "Your website may be invisible to Google. Here is what to check:\n\nYou paid for a website, put it live, and waited for customers to find you on search engines. Months later, typing your service into Google yields nothing but your competitors.\n\nWhy does Google ignore your website?\n1. Missing Google Search Console integration. If you have not submitted your XML sitemap to Google, search crawler bots may not even know your pages exist.\n2. Generic page titles and meta descriptions. Leaving page titles as \"Home\" or \"Services\" tells Google zero about what you do or which city you serve.\n3. Severe mobile speed penalties. Google evaluates websites on mobile-first indexing. A website that takes five seconds to load on mobile is quietly demoted beneath faster competitors.\n\nFixing your technical SEO foundations is the most cost-effective long-term client acquisition strategy you can deploy.\n\nAt Veltrix Hub, every web platform we engineer comes pre-configured with schema markup, optimized metadata, and lightning-fast speed for maximum search engine discovery.",
    firstComment: "Make your business visible to high-intent Google searchers. Message Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec14-website-invisible-google.jpg"],
    scheduledFor: '2026-12-14T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-14 EVENING TWITTER ---
  {
    id: 'sched_2026_12_14_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS PAIN POINTS",
    carePillars: "Reliability + Emotion",
    caption: "To service business owners:\n\nHow many times today did someone message you asking:\n\"How much is this?\"\n\"Where are you located?\"\n\"Do you have availability?\"\n\nAn automated AI assistant handles these in 3 seconds. Stop typing the same reply 50x a day! \ud83d\udcac",
    mediaUrls: [],
    scheduledFor: '2026-12-14T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-15 MORNING FACEBOOK ---
  {
    id: 'sched_2026_12_15_fb_am',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'MORNING',
    formatType: 'RED_BACKGROUND',
    topicBadge: "DIGITAL WORKFORCE",
    carePillars: "Curiosity + Alignment",
    caption: "Your website should be your hardest-working employee: never sleeping, never taking a break, and always closing deals.",
    firstComment: "Build an automated digital powerhouse that generates revenue 24/7 with Veltrix Hub. Message us on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/morning/red-card-dec15.jpg"],
    scheduledFor: '2026-12-15T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-15 MORNING TWITTER ---
  {
    id: 'sched_2026_12_15_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "CODE MAINTAINABILITY",
    carePillars: "Curiosity + Alignment",
    caption: "Every extra field in your checkout form drops conversions by ~5%.\n\nDo you really need their fax number, secondary address, and company size just to sell a \\$50 product?\n\nAsk for Name, Email, and Payment.\nCut the friction. Watch sales rise \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-15T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-15 EVENING FACEBOOK ---
  {
    id: 'sched_2026_12_15_fb_pm',
    socialPageId: '112352500475248',
    channel: 'FACEBOOK',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "FRICTIONLESS E-COMMERCE",
    carePillars: "Reliability + Alignment",
    caption: "Your online store is not broken—it may be making buying harder than it needs to be.\n\nIf customers are visiting your e-commerce store, viewing products, and even adding items to cart, but dropping off before finalizing payment, you do not have a product issue.\n\nYou have a checkout friction leak:\n1. Forcing mandatory user account creation before purchase. First-time buyers want to pay and leave; demanding passwords and account setup causes sixty percent of cart abandonments.\n2. Hidden delivery fees revealed at the very end. State delivery pricing upfront on product pages so there are zero unpleasant surprises at checkout.\n3. Limited payment pathways. If you only accept one card gateway that frequently fails on local bank networks, provide direct transfer or instant WhatsApp order confirmation as seamless fallbacks.\n\nStreamline your e-commerce buying flow and watch your completed order volume compound immediately.\n\nAt Veltrix Hub, we build friction-free commerce platforms engineered for rapid mobile checkout, multi-channel payment fallbacks, and maximum order completion rates.",
    firstComment: "Optimize your online store for maximum completed orders. Contact Veltrix Hub on WhatsApp:\nhttps://wa.me/2348087098270",
    mediaUrls: ["/designs/executive/flyer-dec15-online-store-buying-hard.jpg"],
    scheduledFor: '2026-12-15T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Veltrixhq', pageId: '112352500475248' }
  },
  // --- 2026-12-15 EVENING TWITTER ---
  {
    id: 'sched_2026_12_15_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "RECRUITER / PORTFOLIO ADVICE",
    carePillars: "Reliability + Emotion",
    caption: "The freelance feast-or-famine cycle is brutal.\n\nHow to fix it:\nNever deliver a project without offering an ongoing monthly care retainer:\n\u2022 Hosting & security\n\u2022 Speed monitoring\n\u2022 2 monthly content updates\n\nPredictable recurring revenue changes everything \ud83d\udca1",
    mediaUrls: [],
    scheduledFor: '2026-12-15T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-16 MORNING TWITTER ---
  {
    id: 'sched_2026_12_16_x_am',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "CORE ENGINEERING PHILOSOPHY",
    carePillars: 'Curiosity + Alignment',
    caption: "First impressions define client retention.\n\nWhen a client pays, don't make them wait 24 hours to hear from you.\n\nWith automated onboarding:\n\u2022 Branded welcome message\n\u2022 Intake form sent in 60s\n\u2022 Project dashboard created\n\nProfessionalism builds trust \ud83d\udccc",
    mediaUrls: [],
    scheduledFor: '2026-12-16T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },
  // --- 2026-12-16 EVENING TWITTER ---
  {
    id: 'sched_2026_12_16_x_pm',
    socialPageId: 'AbiodunBuilds',
    channel: 'TWITTER',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "GRAND FINALE & NETWORK EXPANSION",
    carePillars: 'Reliability + Emotion',
    caption: "The most valuable skill in 2026 isn't writing syntax.\n\nIt's taking messy, chaotic business operations and turning them into automated digital systems that run on autopilot.\n\nBusinesses have infinite budget for people who make their company run smoother \ud83d\ude80",
    mediaUrls: [],
    scheduledFor: '2026-12-16T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Abiodun Builds (@AbiodunBuilds)', pageId: 'AbiodunBuilds' }
  },

  // === START LINKEDIN SCHEDULED POSTS ===
  // --- 2026-12-01 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_01_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Recruiters / Hiring Managers / Engineers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Short, high-contrast engineering posts about production edge cases perform best as pure scannable text.",
    hookAlternative: "Testing an endpoint in Postman is not the same as integrating it in React. The real edge cases show up once users touch the UI.",
    caption: "Most frontend bugs I debug aren\u2019t CSS layout issues.\nThey happen when a REST API returns a shape slightly different from what the UI expected.\n\nDuring Postman testing, responses look clean and predictable.\nIn real React and TypeScript apps, three habits prevent quiet UI crashes:\n\n1. Model loading, empty, and failure states explicitly\nWrite TypeScript interfaces that force components to handle missing fields instead of assuming data always arrives.\n\n2. Keep API mapping in a dedicated service layer\nWhen Node.js or Express.js payloads evolve, reshaping fields in one place protects dozens of UI components.\n\n3. Render honest recovery actions\nWhen a request fails on weak mobile data, replace endless spinners with a clear message and a retry option.\n\nReliable frontend engineering is mostly about protecting the user when networks misbehave.\n\nEngineers: how do you structure API error handling across your React projects?\n\n#ReactJS #TypeScript #SoftwareEngineering",
    firstComment: "For full-stack devs: do you normalize API payloads inside a dedicated service file or directly inside components?",
    mediaUrls: [],
    scheduledFor: '2026-12-01T09:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-01 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_01_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Business Owners / Founders",
    imageNeeded: true,
    imageType: "MOBILE UI COMPARISON SCREENSHOT",
    imageRecommendation: "Attach a clean side-by-side smartphone mockup comparing a cluttered homepage navigation vs a single clear service headline and 'Request Quote on WhatsApp' button.",
    hookAlternative: "A business website rarely loses prospects over pricing first. It loses them when visitors spend 15 seconds trying to find the contact button.",
    caption: "Many service businesses ask why their website looks modern but brings zero WhatsApp inquiries.\n\nThe gap is usually navigation, not visual style.\n\nWhen a prospective customer opens your website on a phone, they rarely browse like a designer.\nThey skim looking for three fast answers:\n\n\u2022 Do you clearly solve my exact problem?\n\u2022 Are your services or packages easy to scan without guessing?\n\u2022 How quickly can I reach a real person for a quote?\n\nWhen contact details sit buried inside nested menus, interested visitors leave before starting a conversation.\n\nAt Veltrix Hub, the biggest conversion shift we make for businesses is simply bringing clear service breakdowns and direct WhatsApp inquiry buttons where visitors expect them.\n\nFounders: what is the one question customers always ask you before they feel confident enough to book?\n\n#WebDesign #SmallBusinessGrowth #DigitalPresence",
    firstComment: "Business owners: what is the first page visitors usually click when they land on your website?",
    mediaUrls: [],
    scheduledFor: '2026-12-01T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-02 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_02_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Recruiters / Engineers / Founders",
    imageNeeded: true,
    imageType: "PROJECT SCREENSHOT",
    imageRecommendation: "Attach a clean screenshot of the TeePearl Event Services desktop/mobile view showing clearly organized service packages and direct WhatsApp quote routing.",
    hookAlternative: "Redesigning an event business website taught me more about clarity than adding complex animations ever could.",
    caption: "When we redesigned the TeePearl Event Services website, the core problem wasn't lack of services.\nIt was helping prospective clients quickly understand how those multiple event services fit together.\n\nMulti-service businesses often run into the same web bottleneck:\nVisitors feel overwhelmed when everything sits on one crowded page.\n\nHere is how we restructured the user flow:\n\n1. Scannable service grouping\nWe separated core event offerings into distinct, easy-to-browse sections so visitors immediately identify what matches their event.\n\n2. Direct WhatsApp quote routing\nInstead of forcing users through long contact forms with no confirmation, every package path leads smoothly into a direct WhatsApp quote inquiry.\n\n3. Responsive mobile layout\nMost event inquiries happen on phones while comparing vendors quickly.\n\nGood web development is organizing complexity so a busy buyer takes action effortlessly.\n\nHow do you help multi-service clients keep their websites focused without hiding what they offer?\n\n#FrontendDevelopment #UXDesign #WebDevelopment",
    firstComment: "When building for service businesses, do you place fixed prices upfront or guide visitors into structured quote inquiries?",
    mediaUrls: [],
    scheduledFor: '2026-12-02T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-02 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_02_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "LESSONS FROM TEACHING & MENTORING",
    carePillars: "Hiring Managers / Developers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Authentic classroom mentorship observations from SQi College of ICT read best as clean, personal storytelling text.",
    hookAlternative: "Teaching practical coding sessions changed how I debug my own React applications forever.",
    caption: "One habit I noticed repeatedly while mentoring coding students at SQi College of ICT:\n\nWhen code breaks, beginners immediately start changing random lines hoping the red error vanishes.\n\nThat usually breaks two working features while leaving the original bug untouched.\n\nDuring practical sessions, I taught students to pause and answer three questions before touching the editor:\n\n\u2022 What exact line or component threw the error?\n\u2022 What value was actually inside the variable right before it failed?\n\u2022 Which assumption about the data or browser state turned out to be wrong?\n\nThe moment a learner slows down to inspect console logs and network tabs deliberately, everything shifts.\nThey stop guessing and start engineering.\n\nMentoring reminded me that clear problem decomposition beats typing speed on every project.\n\nWhat debugging habit made the biggest difference in your growth as a developer?\n\n#SoftwareEngineering #TechMentorship #WebDevelopment",
    firstComment: "Senior devs: what single debugging habit took beginners the longest to build on your team?",
    mediaUrls: [],
    scheduledFor: '2026-12-02T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-03 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_03_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Recruiters / Engineers",
    imageNeeded: true,
    imageType: "6-SLIDE CAROUSEL PDF",
    imageRecommendation: "Attach a clean 6-slide PDF carousel titled 'React State Mistakes I Fix Most Often' (dark clean background, crisp white typography, zero clutter).",
    hookAlternative: "Most messy React components do not fail because React is complex. They fail because three different types of state are stuffed into one place.",
    carouselSlides: ["Slide 1: Cover \u2014 5 React State Decisions That Keep Apps Maintainable", "Slide 2: Derive values instead of mirroring props inside state", "Slide 3: Keep modal and form UI state local before reaching for Redux", "Slide 4: Separate server/async loading state from UI state cleanly", "Slide 5: Avoid deeply nested objects where flat updates suffice", "Slide 6: Summary checklist + Question for React engineers"],
    caption: "Over-engineering state management makes simple React features painful to maintain.\n\nAcross client work and production interfaces, most state complexity comes down to keeping state too far from where it belongs.\n\nI put together a quick 6-slide checklist on how I decide where state lives:\n\n\u2022 Derived values stay computed during render instead of duplicated in extra state variables.\n\u2022 Local UI controls (dropdowns, tabs, draft inputs) stay inside their immediate component.\n\u2022 Redux earns its keep when genuinely shared application state needs predictable updates across distant screens.\n\u2022 TypeScript enforces strict action and state shapes so refactors fail at compile time, not in front of users.\n\nSwipe through the slides for practical examples you can apply in your next code review.\n\nWhat is your personal rule of thumb before introducing global state like Redux into an app?\n\n#ReactJS #Redux #FrontendEngineering",
    firstComment: "When do you decide a React feature actually justifies Redux over local component state?",
    mediaUrls: [],
    scheduledFor: '2026-12-03T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-03 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_03_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUILDING VELTRIX HUB & CAREER REFLECTIONS",
    carePillars: "Founders / Recruiters / Engineers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Candid reflections bridging software engineering and client business requirements work better without promotional graphics.",
    hookAlternative: "Building websites for Nigerian businesses in Osogbo taught me something pure tutorials never covered.",
    caption: "Building digital solutions at Veltrix Hub taught me a lesson tutorials never cover:\n\nClients rarely describe their problem in technical terms.\nThey won't say they need responsive breakpoints or REST API error handling.\n\nThey say things like:\n\"People visit our page, ask questions on WhatsApp, and still hesitate to pay.\"\n\nBridging that gap made me a better Software Engineer overall.\nTranslating vague business frustrations into concrete UI requirements forces you to ask sharper questions before opening VS Code.\n\nWhether working inside an engineering team like NimbleByte Global or consulting directly with business founders, the skill is identical:\nListen carefully to the real bottleneck, simplify the workflow, and deploy reliably.\n\nDevelopers: what non-technical skill has helped your engineering career the most?\n\n#SoftwareEngineer #VeltrixHub #FrontendDeveloper",
    firstComment: "Engineers who work directly with non-technical founders: how do you gather clearer project scopes early?",
    mediaUrls: [],
    scheduledFor: '2026-12-03T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-04 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_04_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Hiring Managers",
    imageNeeded: true,
    imageType: "ARCHITECTURE / CODE GRAPHIC",
    imageRecommendation: "Attach a clean Ray.so code card showing JavaScript loose typing vs strict TypeScript discriminated union / interface validation.",
    hookAlternative: "TypeScript catches typos, sure. Its real value shows up six months later when someone changes a backend field.",
    caption: "People often think TypeScript only prevents basic spelling mistakes inside your code editor.\n\nIts real payoff appears months later when an application grows and another engineer has to modify a shared workflow.\n\nWhen building React and TypeScript interfaces at Expansion Cyber Technologies, strict typing steadily improved how fast we shipped safely:\n\n\u2022 Component props became self-documenting without digging through three unrelated files.\n\u2022 REST API integration mismatches surfaced right during local testing instead of failing silently in the browser.\n\u2022 Refactoring shared state and UI components felt calm because the compiler flagged every affected call site immediately.\n\nJavaScript (ES6+) lets you start fast on day one.\nTypeScript lets teams keep shipping cleanly months later without accidentally breaking older features.\n\nWhere did TypeScript save you from a sneaky production bug recently?\n\n#TypeScript #JavaScript #ReactJS",
    firstComment: "Do you enforce strict TypeScript checks on small prototype builds too, or only long-term projects?",
    mediaUrls: [],
    scheduledFor: '2026-12-04T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-04 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_04_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Business Owners / Founders",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Short, clear founder advice on trust signals works smoothly as text-only so owners read every line.",
    hookAlternative: "Many business websites fail on credibility long before a customer ever reads the pricing page.",
    caption: "A customer visiting your website for the first time asks one quiet question:\n\"Can I trust this business with my money?\"\n\nYet many business websites accidentally create doubt within the first five seconds:\n\n\u2022 Broken layouts on Android phones\n\u2022 Generic stock photos that feel disconnected from the brand\n\u2022 Outdated contact numbers or forms that never confirm submission\n\u2022 Unclear service descriptions full of vague buzzwords\n\nEstablishing trust online does not require flashy 3D animations.\nIt requires crisp layout hierarchy, real branding, fast loading on mobile networks, and an active maintenance routine so nothing silently breaks.\n\nWhen your digital foundation looks dependable, prospects enter conversations already expecting professionalism.\n\nFounders: when was the last time you tested every button and form on your own site using your phone?\n\n#BusinessGrowth #WebsiteMaintenance #Branding",
    firstComment: "Business owners: when choosing a new service vendor online, what single website flaw makes you close the tab?",
    mediaUrls: [],
    scheduledFor: '2026-12-04T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-05 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_05_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Recruiters / Engineers",
    imageNeeded: true,
    imageType: "SYSTEM FLOW DIAGRAM",
    imageRecommendation: "Attach a simple box-and-arrow Excalidraw diagram showing NUMACE Learning Platform flows: Student/Tutor Auth -> Course Outlines/Schedules -> REST API -> Cloud File Handling.",
    hookAlternative: "An educational platform looks simple from the homepage until you map student, tutor, and file workflows together.",
    caption: "Building the NUMACE Learning Platform taught me why role separation matters early in web architecture.\n\nFrom the outside, an academy platform just shows courses and schedules.\nUnderneath, tutors and students need very different workflows:\n\n\u2022 Structured course outlines and live schedule visibility\n\u2022 Authenticated access separating student actions from tutor permissions\n\u2022 Consistent REST API integration connecting frontend views cleanly\n\u2022 Reliable cloud file handling for learning materials\n\nThe biggest engineering lesson from working on NUMACE Coding Academy was keeping UI components tightly aligned with clean backend contracts.\nOnce authentication states and data flows were clearly mapped before building views, extending new course screens became straightforward.\n\nWhen starting a multi-role web platform, do you design the UI flows first or lock down role permissions and data routes upfront?\n\n#WebArchitecture #ReactJS #FullStackDevelopment",
    firstComment: "What has been the trickiest role-permission edge case you had to design in an auth workflow?",
    mediaUrls: [],
    scheduledFor: '2026-12-05T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-05 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_05_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Hiring Managers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise developer workflow advice on Git discipline needs no visual attachment.",
    hookAlternative: "You can tell how cleanly a developer thinks just by reading their recent Git commit history.",
    caption: "Clean code is not only about what runs inside the browser.\nIt shows up in your Git workflow before anyone reviews your Pull Request.\n\nEarlier in production environments, I saw how one giant commit labeled \"fix everything\" slows an entire engineering team down when something breaks.\n\nThree simple Git habits make collaboration calmer for everyone:\n\n1. Keep commits focused on one logical change\nFixing an API bug and restyling a navbar belong in separate commits so rollbacks stay painless.\n\n2. Write messages that explain why, not just what\n\"Handle null user profile on auth refresh\" helps teammates weeks later far more than \"updated file.\"\n\n3. Review your own diff on GitHub before requesting feedback\nCatching leftover console logs takes thirty seconds and respects reviewers' time.\n\nEngineers: what Git habit do you wish every teammate practiced consistently?\n\n#Git #GitHub #SoftwareEngineering",
    firstComment: "What commit or PR habit immediately makes reviewing someone else's code easier for you?",
    mediaUrls: [],
    scheduledFor: '2026-12-05T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-06 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_06_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Business Owners / Local Service Founders",
    imageNeeded: true,
    imageType: "SHOWCASE INTERFACE SCREENSHOT",
    imageRecommendation: "Attach a clean screenshot of the Veltrixtech Construction or ProFlow Plumbing Services showcase UI highlighting clean category tabs and instant quote CTA.",
    hookAlternative: "Service businesses don\u2019t need bloated enterprise portals. They need a clear path from trust to a quote request.",
    caption: "While building showcase web interfaces for local trades \u2014 including ProFlow Plumbing Services, Veltrix Hub Painting Contractors, and Veltrixtech Construction \u2014 one pattern stood out clearly:\n\nHomeowners and commercial managers don't read long company essays when they need urgent work done.\n\nThey scan for clarity across four areas:\n\n\u2022 Explicit list of services covered (no guessing if you handle their job)\n\u2022 Clean, mobile-ready layout that loads cleanly on mobile connections\n\u2022 Simple step-by-step overview of how quotes and scheduling work\n\u2022 Direct contact buttons placed naturally after each service section\n\nThose concepts reinforced how we approach real business builds at Veltrix Hub: strip away clutter and design every section around helping a serious buyer request a quote without hesitation.\n\nIf someone visited your business page today needing help fast, how many taps would it take them to contact you?\n\n#WebDesign #ServiceBusiness #UXDesign",
    firstComment: "Service founders: how do most of your best clients reach out today \u2014 phone calls, WhatsApp, or website forms?",
    mediaUrls: [],
    scheduledFor: '2026-12-06T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-06 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_06_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Recruiters",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Practical CSS/Tailwind layout discussion triggers strong peer replies as a pure text post.",
    hookAlternative: "Most responsive UI bugs don\u2019t come from missing CSS frameworks. They happen when we only test at one screen width.",
    caption: "Responsive design is not shrinking a desktop layout until it squeezes onto a phone screen.\n\nWorking across Tailwind CSS, Material UI, Chakra UI, and Bootstrap showed me that tools never fix layout habits on their own.\n\nThree checks I run before calling any interface mobile-ready:\n\n1. Test awkward middle widths, not just 375px and 1440px\nCards, navbars, and tables break most often on small laptops and large tablets.\n\n2. Check long real words and unpredictable content\nClean layouts often collapse when a user enters a long email address or multi-word Nigerian name.\n\n3. Verify touch targets and form spacing\nButtons that look tidy with a mouse feel frustrating when tapped with a thumb.\n\nWhen working from UI mockups, caring about those real-world edge cases makes the difference between a passable page and dependable frontend craft.\n\nFrontend devs: what responsive bug still catches teams off guard most often?\n\n#CSS3 #TailwindCSS #FrontendDevelopment",
    firstComment: "Do you build mobile layouts strictly with utility classes like Tailwind CSS, or mix with component libraries like Material UI?",
    mediaUrls: [],
    scheduledFor: '2026-12-06T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-07 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_07_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Engineers / Technical Leads / Recruiters",
    imageNeeded: true,
    imageType: "ARCHITECTURE / CODE DIAGRAM",
    imageRecommendation: "Attach a crisp Node.js/Express folder and middleware diagram showing NimbleBash API route separation (routes -> controllers -> validation).",
    hookAlternative: "Even as a Frontend Engineer, building a clean Node.js and Express.js API changed how I inspect backend contracts.",
    caption: "Building the NimbleBash API with Node.js and Express.js reminded me why every frontend engineer benefits from designing structured backend endpoints.\n\nWhen you only consume APIs on client screens, it is easy to treat backend endpoints like mysterious black boxes.\nOnce you design routing, request validation, and consistent error responses yourself, your frontend integration habits improve immediately:\n\n\u2022 Clearer REST resource naming makes endpoint usage predictable across client teams.\n\u2022 Consistent HTTP status codes eliminate guesswork inside React and TypeScript error handlers.\n\u2022 Separating route definitions from handler logic keeps endpoints easy to verify in Postman.\n\nUnderstanding Express.js routing and MongoDB data structures also helps me ask sharper questions during integration before writing components.\n\nTechnical leads: how valuable is backend familiarity when you evaluate Frontend Engineer candidates?\n\n#NodeJS #ExpressJS #RESTAPI",
    firstComment: "Frontend devs: has building your own Node/Express backend changed how you collaborate with backend teammates?",
    mediaUrls: [],
    scheduledFor: '2026-12-07T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-07 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_07_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "BUILDING VELTRIX HUB & CAREER REFLECTIONS",
    carePillars: "Recruiters / Founders / Peers",
    imageNeeded: true,
    imageType: "AUTHENTIC FOUNDER WORKSPACE PHOTO",
    imageRecommendation: "Attach a natural candid photo of Kayode working at his laptop or reviewing code/UI on mobile (real lighting, zero stock graphics).",
    hookAlternative: "Writing my HND Computer Science exams in Ede while building web interfaces gave me one habit I still rely on.",
    caption: "People often ask how studying Computer Science at Federal Polytechnic Ede connects to shipping React apps and running Veltrix Hub today.\n\nSchool never handed me every modern framework I use now.\nWhat my HND gave me was patience with fundamentals: data structures, logical problem breakdown, and reading documentation without panic.\n\nFrom early responsive builds at Digital Creative Dev. to React and TypeScript API integration at Expansion Cyber Technologies, performance work at NimbleByte Global, and launching Veltrix Hub \u2014 the pattern stayed consistent:\n\nShow up steadily, debug honestly, and keep learning in public.\n\nHere in Osogbo or collaborating remotely across time zones, strong foundations compound.\n\nFor those working in tech today: which foundational habit carried you furthest across different roles?\n\n#SoftwareEngineering #TechJourney #NigeriaTech",
    firstComment: "What early milestone in your tech education or self-taught path still shapes how you work today?",
    mediaUrls: [],
    scheduledFor: '2026-12-07T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-08 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_08_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Hiring Managers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise React component composition insights gain great saves and thoughtful engineering comments in plain text.",
    hookAlternative: "If a React component takes twelve boolean props to decide what to look like, it isn\u2019t reusable. It\u2019s fragile.",
    caption: "Premature abstraction quietly slows frontend teams down far more than writing a little extra markup.\n\nOften we start out trying to make a single button, modal, or card component support every possible future variation.\nThree sprints later, one tiny spacing adjustment requires tracing six conditional boolean flags through one fragile file.\n\nA cleaner React component architecture approach I stick to:\n\n\u2022 Favor composition using React children instead of stuffing configuration flags into one monolith.\n\u2022 Allow minor UI duplication twice before extracting a shared reusable abstraction.\n\u2022 Keep business and API logic separated cleanly from presentational Tailwind CSS or Material UI components.\n\nThoughtful component boundaries make a codebase calmer to modify or delete from months later.\n\nEngineers: what early warning sign tells you a shared React component has taken on too many responsibilities?\n\n#ReactJS #CleanCode #FrontendArchitecture",
    firstComment: "Where do you draw the line between configuring a shared component with props vs building two clean separate components?",
    mediaUrls: [],
    scheduledFor: '2026-12-08T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-08 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_08_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Business Owners / Founders",
    imageNeeded: true,
    imageType: "6-SLIDE CAROUSEL PDF",
    imageRecommendation: "Attach a 6-slide PDF carousel titled 'Why Business Websites Lose Mobile Visitors Before They Message You' \u2014 practical checklist format for SME owners.",
    hookAlternative: "Most businesses don\u2019t have a traffic problem. Their visitors simply hit quiet friction the moment the page opens on a phone.",
    carouselSlides: ["Slide 1: Cover \u2014 5 Quiet Reasons Visitors Leave Your Business Site", "Slide 2: Heavy uncompressed images slow mobile page loads down", "Slide 3: Unclear headline \u2014 visitors cannot tell what you offer in 5 seconds", "Slide 4: Contact info hidden behind multiple taps or broken forms", "Slide 5: Zero proof of real services, process, or packages", "Slide 6: Action checklist for SME founders"],
    caption: "Spending money to bring visitors to a confusing website is like welcoming guests to an office with no signage on the door.\n\nAt Veltrix Hub, whenever business owners reach out for consultation or website redesigns, the same five gaps show up before we write a single line of code.\n\nI put them into a quick 6-slide audit checklist for founders:\n\n\u2022 Clear positioning above the fold\n\u2022 Compressed visuals so mobile customers aren't stuck waiting on slower data\n\u2022 Logical grouping of core services or e-commerce products\n\u2022 Direct, reliable WhatsApp or contact pathways that get tested regularly\n\nSwipe through to run a quick check on your own site this evening.\n\nBusiness owners: which of these gaps took you longest to spot on your own online presence?\n\n#SMEGrowth #WebsiteStrategy #VeltrixHub",
    firstComment: "Business owners: which item on this checklist have you noticed most often on websites in your industry?",
    mediaUrls: [],
    scheduledFor: '2026-12-08T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-09 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_09_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Recruiters / Engineers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Performance debugging experience from real frontend work performs strongly in clean text.",
    hookAlternative: "User-facing performance isn\u2019t solved by adding useMemo everywhere. Usually the bottleneck is much simpler.",
    caption: "Working on user-facing performance improvements at NimbleByte Global reinforced an honest rule:\n\nMeasure what is actually slowing the browser down before rewriting state logic.\n\nToo often, we reach for micro-optimizations while obvious bottlenecks sit in plain sight:\n\n1. Oversized, uncompressed images blocking mobile rendering.\n2. Repeated network requests firing on minor UI re-renders.\n3. Heavy third-party scripts loading synchronously before core content appears.\n\nChecking Chrome DevTools Network and Performance tabs under throttled mobile conditions uncovers most real issues within five minutes.\n\nFix asset weight and unnecessary requests first; tune React rendering second.\n\nWhen users feel an app respond instantly on everyday devices, architecture choices become invisible \u2014 and that is the goal.\n\nEngineers: what is the most surprising performance bottleneck you uncovered in DevTools recently?\n\n#WebPerformance #FrontendEngineering #ReactJS",
    firstComment: "What performance tool or browser panel gives you the fastest answer when an app feels sluggish?",
    mediaUrls: [],
    scheduledFor: '2026-12-09T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-09 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_09_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "LESSONS FROM TEACHING & MENTORING",
    carePillars: "Developers / Hiring Managers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Clear mentorship insight for transitioning from tutorials to real builds reads organically as text.",
    hookAlternative: "Watching tutorials feels productive until you open an empty editor without anyone telling you the next step.",
    caption: "During practical sessions at SQi College of ICT, students regularly asked how to bridge the gap from video lessons to building apps independently.\n\nThe discomfort happens because tutorials hide decision-making.\nWhen an instructor pauses and thinks aloud, those small decisions disappear in edited videos.\n\nHere is the three-step transition I recommend to learners:\n\n\u2022 Rebuild a familiar interface from memory without replaying the video.\n\u2022 Change one real requirement \u2014 add validation, wire a new REST endpoint, or adjust mobile layout.\n\u2022 Read the browser error stack carefully before searching for a shortcut.\n\nProgress speeds up the day frustration stops scaring you.\n\nEngineering leads: when mentoring junior developers, how do you build confidence without writing the solution for them?\n\n#CodingMentorship #SoftwareDevelopment #CareerGrowth",
    firstComment: "For experienced devs: what first independent project finally broke you out of tutorial dependency?",
    mediaUrls: [],
    scheduledFor: '2026-12-09T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-10 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_10_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Technical Leads",
    imageNeeded: true,
    imageType: "WORKFLOW / DIAGRAM GRAPHIC",
    imageRecommendation: "Attach a clean visual workflow showing Postman Collection Testing -> Shared TypeScript API Client -> React UI Error Boundary / Fallback.",
    hookAlternative: "Testing endpoints properly in Postman before writing React components saves hours of guessing inside the browser.",
    caption: "One habit that drastically cuts debugging time during frontend-to-backend integration:\n\nValidate every endpoint behavior in Postman before connecting it to React components.\n\nWhen integrating REST APIs cleanly:\n\u2022 Test invalid payloads and expired tokens, not only happy-path 200 responses.\n\u2022 Check exact field types (strings vs numbers, nullable arrays, nested metadata).\n\u2022 Verify what headers or auth tokens every protected endpoint strictly expects.\n\nWhen you isolate API behavior early, any broken screen in React narrows down immediately to state or rendering rather than guessing whether the backend failed.\n\nWhether hitting a Node.js and Express.js backend or Firebase services, separating API verification from UI work keeps delivery predictable.\n\nHow do your frontend and backend developers verify API contracts before integrating features?\n\n#RESTAPI #Postman #FrontendDevelopment",
    firstComment: "Do you maintain shared Postman collections across frontend and backend engineers, or rely mainly on OpenAPI specs?",
    mediaUrls: [],
    scheduledFor: '2026-12-10T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-10 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_10_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "SME Owners / Entrepreneurs",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise business insight contrasting social-media-only selling with an owned web storefront.",
    hookAlternative: "Social media brings discovery. A reliable website closes customers who are ready to check you out seriously.",
    caption: "Many growing businesses rely entirely on Instagram DMs or WhatsApp statuses to explain their pricing, process, and credibility.\n\nSocial feeds are great for visibility.\nThey are tiring when used as your entire storefront.\n\nCustomers end up scrolling past weeks of unrelated updates just to find what packages you offer or whether you operate legitimately.\n\nA well-structured website solves three bottlenecks at once:\n1. Organizes your services and e-commerce offers in one predictable place.\n2. Positions your brand seriously alongside established competitors.\n3. Lets formal buyers, corporate clients, and international partners verify your business cleanly.\n\nThat is why Veltrix Hub pairs brand clarity, website development, and structured consultation rather than treating a site like decoration.\n\nFounders: what question do you find yourself copying and pasting into WhatsApp DMs every single week?\n\n#DigitalStrategy #Ecommerce #BusinessOwners",
    firstComment: "Business owners: when you send a prospect your link, do they land on a dedicated site or scroll through old social posts?",
    mediaUrls: [],
    scheduledFor: '2026-12-10T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-11 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_11_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Recruiters / Hiring Managers / Engineers",
    imageNeeded: true,
    imageType: "PROJECT ARCHITECTURE GRAPHIC",
    imageRecommendation: "Attach a clean architecture card illustrating NUMACE Learning Platform's cloud file upload flow (Client validation -> Auth check -> Cloud storage -> UI feedback).",
    hookAlternative: "Cloud file uploads look straightforward in mockups until a user uploads a wrong file format on slow mobile data.",
    caption: "While working on cloud file handling and tutor/student workflows for the NUMACE Learning Platform, file uploads revealed several UX edge cases worth designing upfront.\n\nIn real educational platforms, learners and instructors deal with mixed file sizes and unpredictable internet speeds.\n\nTo keep uploads dependable, four pieces need to work together:\n\n\u2022 Client-side file type and size checks before any upload request starts.\n\u2022 Honest loading indicators so users never assume the app froze and click submit twice.\n\u2022 Authenticated API endpoints validating permission before storing or serving files.\n\u2022 Clear fallback messaging if a network drop interrupts the upload.\n\nPaying attention to those small recovery paths builds real user confidence in web software.\n\nEngineers: what edge case caught you off guard the first time you implemented file uploads in production?\n\n#FrontendEngineering #CloudStorage #WebDevelopment",
    firstComment: "How do you handle upload feedback and retry logic cleanly in React without blocking the rest of the page?",
    mediaUrls: [],
    scheduledFor: '2026-12-11T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-11 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_11_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Recruiters",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Semantic HTML accessibility take invites strong agreement and engineering discussion in plain text.",
    hookAlternative: "Replacing a native HTML button with a styled div creates three accessibility bugs you then have to fix manually.",
    caption: "One pattern I always watch out for when reviewing frontend interfaces:\nClickable `div` tags standing in for real HTML5 `<button>` or anchor elements.\n\nWith CSS tools like Tailwind CSS or Bootstrap, it takes five seconds to make almost any element look like an interactive button.\nYet visual styling alone misses everything semantic HTML5 gives users out of the box:\n\n\u2022 Native keyboard navigation using Tab, Enter, and Space\n\u2022 Predictable focus outlines for people navigating interfaces without a mouse\n\u2022 Meaningful screen-reader announcements without extra manual attributes\n\u2022 Built-in disabled attribute handling during form submissions\n\nStrong HTML5 and CSS3 fundamentals never go out of fashion just because we build inside React.js.\nPicking the right tag saves extra JavaScript and respects every visitor.\n\nDevelopers: do you check keyboard navigation carefully before merging frontend pull requests?\n\n#HTML5 #Accessibility #FrontendDeveloper",
    firstComment: "What accessibility check has become completely non-negotiable in your team's pull request reviews?",
    mediaUrls: [],
    scheduledFor: '2026-12-11T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-12 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_12_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Technical Leads",
    imageNeeded: true,
    imageType: "6-SLIDE CAROUSEL PDF",
    imageRecommendation: "Attach a 6-slide PDF carousel: 'UI Library Choice in React: Tailwind CSS vs Material UI vs Chakra UI vs Bootstrap \u2014 When I Pick Each'.",
    hookAlternative: "Picking a styling system isn\u2019t about which framework wins polls on social media. It\u2019s about design consistency six months later.",
    carouselSlides: ["Slide 1: Cover \u2014 Choosing the Right UI Approach in React Projects", "Slide 2: Tailwind CSS \u2014 Custom brand designs & fine visual control", "Slide 3: Material UI \u2014 Structured enterprise dashboards & rich data tables", "Slide 4: Chakra UI \u2014 Clean accessible primitives & rapid SaaS builds", "Slide 5: Bootstrap \u2014 Legacy maintenance & simple fast layouts", "Slide 6: Decision rule: Match team maintenance capacity, not hype"],
    caption: "Over the past few years working with React.js across startups, client brands, and teams, I\u2019ve built interfaces using Tailwind CSS, Material UI, Chakra UI, and Bootstrap.\n\nEach solves a slightly different engineering problem:\n\n\u2022 Tailwind CSS shines when you need custom branding and tight spacing control without fighting library overrides.\n\u2022 Material UI works well when shipping data-heavy admin panels quickly using consistent patterns.\n\u2022 Chakra UI keeps accessibility straightforward with composable primitives.\n\u2022 Bootstrap remains practical when maintaining established web apps cleanly.\n\nI summarized my simple decision framework across 6 slides so teams spend less time debating tools and more time shipping clean UI.\n\nWhat factors weigh heaviest when your team chooses a UI library for a new frontend repo?\n\n#TailwindCSS #MaterialUI #ReactJS",
    firstComment: "Which React styling approach has held up cleanly across your largest long-term project?",
    mediaUrls: [],
    scheduledFor: '2026-12-12T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-12 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_12_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Founders / Business Owners",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Honest advice about website maintenance after launch resonates well with SME founders as plain text.",
    hookAlternative: "Launching a business website is day one, not the finish line. Unmaintained sites quietly decay within months.",
    caption: "One blind spot I see often among growing SMEs:\nTreating website launch day like buying a printed banner you never need to touch again.\n\nMonths later:\n\u2022 Business prices or WhatsApp numbers change, leaving old details on the site.\n\u2022 Seasonal banners sit live six months too late.\n\u2022 Small mobile layout issues go unnoticed after new content goes up.\n\nVisitors interpret outdated websites as businesses that might no longer be active.\n\nThat is why Website Maintenance is a dedicated pillar alongside Website Design and Development at Veltrix Hub.\nRegular updates, link checks, performance reviews, and post-launch improvements keep your digital presence sharp long after launch week.\n\nFounders: do you treat your website like a living storefront or a one-time project?\n\n#WebsiteMaintenance #SmallBusiness #BusinessOperations",
    firstComment: "Business owners: how often does someone on your team review broken links, outdated offers, or contact forms?",
    mediaUrls: [],
    scheduledFor: '2026-12-12T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-13 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_13_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Hiring Managers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Clean comparison of deployment habits on Vercel and AWS reads sharply in text format.",
    hookAlternative: "If a feature works perfectly on localhost and crashes right after deployment, check environment variables first.",
    caption: "Deploying web apps across AWS at NimbleByte Global and Vercel for Veltrix Hub builds taught me never to celebrate until live URLs load cleanly.\n\n\"It works fine on localhost\" usually breaks in cloud environments over four predictable oversights:\n\n1. Missing or mismatched environment variables between local configuration and cloud dashboard settings.\n2. Case-sensitive file import paths passing locally on Windows or macOS yet failing Linux build steps.\n3. API base URLs or CORS allowlists accidentally still pointing toward local development ports.\n4. Unhandled client routing rewrites causing 404 screens whenever users refresh nested React routes directly.\n\nKeeping a quick pre-deploy verification routine turns stressful launch evenings into quiet, repeatable releases.\n\nEngineers: what deployment gotcha still catches developers off guard most often across AWS or Vercel?\n\n#AWS #Vercel #SoftwareEngineering",
    firstComment: "What deployment mistake only happens once before you add it permanently to your pre-deploy checklist?",
    mediaUrls: [],
    scheduledFor: '2026-12-13T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-13 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_13_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUILDING VELTRIX HUB & CAREER REFLECTIONS",
    carePillars: "Recruiters / Founders / Engineers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Honest perspective on wearing both Frontend Engineer and Founder hats works strongly as a pure thought piece.",
    hookAlternative: "Running client solutions work alongside core engineering roles makes me sharper at both, not stretched thinner.",
    caption: "Recruiters occasionally ask how building Veltrix Hub fits alongside working as a Frontend Engineer inside collaborative product teams.\n\nIn daily practice, both roles sharpen each other significantly.\n\nWorking directly with SME founders forces clear product empathy: understanding why a website exists, how visitors judge credibility, and what makes a customer journey obvious.\n\nMeanwhile, collaborating closely with designers, backend peers, and cloud deployments across teams like NimbleByte Global and Expansion Cyber Technologies keeps technical engineering standards sharp \u2014 strict TypeScript, modular React, and clean Git workflows.\n\nAn engineer who appreciates business outcomes ships better software faster because far fewer requirements get misunderstood along the way.\n\nHiring managers: how much weight do you place on practical business awareness alongside core coding skills?\n\n#FrontendEngineer #RemoteWork #CareerReflections",
    firstComment: "For engineers who also consult or build businesses: how has client-facing work influenced how you collaborate on product teams?",
    mediaUrls: [],
    scheduledFor: '2026-12-13T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-14 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_14_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Recruiters / Business Owners / Developers",
    imageNeeded: true,
    imageType: "PORTFOLIO / UI CASE CARD",
    imageRecommendation: "Attach a clean UI screenshot of ProFlow Plumbing Services or Veltrix Hub Painting Contractors showcase clearly labeled 'Showcase UI Concept \u2014 Local Service Navigation & Quote Flow'.",
    hookAlternative: "Most developer portfolios show screenshots without explaining the user problem the interface was designed to fix.",
    caption: "When I designed showcase service interfaces like ProFlow Plumbing Services and Veltrix Hub Painting Contractors, I didn't treat them as empty visual templates.\n\nI built them as focused UX studies around one specific business problem:\nHow does a local contractor guide an anxious visitor cleanly from landing on the page to sending a quote inquiry?\n\nEvery showcase layout tested practical layout choices:\n\u2022 Grouping urgent vs planned services clearly above the fold\n\u2022 Removing distracting navigation links that pull users away from action\n\u2022 Keeping mobile contact flows readable under fast thumb scrolling\n\nBeing transparent about what is a showcase study vs a live business build matters just as much as clean code.\n\nRecruiters and engineers: what makes a project breakdown stand out quickly when reviewing portfolios?\n\n#Portfolio #FrontendDeveloper #UIUX",
    firstComment: "Hiring managers: do live interactive prototypes carry weight in a portfolio when framed honestly alongside production builds?",
    mediaUrls: [],
    scheduledFor: '2026-12-14T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-14 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_14_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Technical Leads",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Practical data-modeling discussion on MongoDB and Firebase stays clean as text.",
    hookAlternative: "NoSQL databases feel flexible on day one until your frontend components start handling three inconsistent versions of the same document.",
    caption: "Working with MongoDB and Firebase across JavaScript and Node.js applications offers welcome flexibility during early feature development.\n\nThe trouble starts quietly when schema flexibility turns into accidental inconsistency:\nOlder records store `fullName`, newer records store `name`, and frontend components fail unexpectedly weeks later.\n\nThree steady safeguards keep document collections predictable across full-stack builds:\n\n1. Validate every incoming payload cleanly at your Express.js route boundary before writing to MongoDB or Firebase.\n2. Keep TypeScript interfaces aligned closely with backend response shapes and collection schemas.\n3. Handle optional or legacy fields defensively before rendering arrays or nested keys in React.\n\nSchema-flexible databases still reward clear, disciplined data planning upfront.\n\nDevelopers: what lesson did your first MongoDB or Firebase application teach you about modeling data cleanly?\n\n#MongoDB #Firebase #WebDevelopment",
    firstComment: "When using MongoDB or Firebase, how strictly do you validate document shapes before they enter your database?",
    mediaUrls: [],
    scheduledFor: '2026-12-14T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-15 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_15_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Hiring Managers",
    imageNeeded: true,
    imageType: "6-SLIDE CAROUSEL PDF",
    imageRecommendation: "Attach a 6-slide PDF carousel titled 'From Designer Mockup to Production React UI: 5 Checks Before Handover'.",
    hookAlternative: "A static Figma mockup only shows the happy path. Half of real frontend engineering is designing the states missing from the artboard.",
    carouselSlides: ["Slide 1: Cover \u2014 Turning UI/UX Mockups Into Production Web Interfaces", "Slide 2: Define interactive states designers rarely draw (loading, empty, error)", "Slide 3: Check typography scaling & long real-world text wrapping", "Slide 4: Verify mobile responsiveness beyond static Figma frames", "Slide 5: Audit keyboard focus and accessible contrast", "Slide 6: Keep designer feedback loops short with preview deploys"],
    caption: "Collaborating closely with designers at Digital Creative Dev. and NimbleByte Global taught me one clear lesson:\n\nFigma files rarely show what happens when an API slows down, a list comes back empty, or a user enters three lines of text into a single-line card.\n\nBridging UI mockups to production web apps takes more than matching pixel spacing.\n\nIn this 6-slide guide, I mapped the exact five checks I walk through when translating designs into React and CSS:\n\u2022 Mapping missing loading, empty, and validation states early\n\u2022 Handling unpredictable copy lengths cleanly\n\u2022 Catching mobile spacing issues before final review\n\u2022 Sharing live preview links early so feedback happens quickly\n\nFrontend devs: what missing mockup detail do you always ask your designer about first?\n\n#UIDesign #FrontendEngineer #ReactJS",
    firstComment: "How early do your frontend developers talk to UI designers about loading and error states?",
    mediaUrls: [],
    scheduledFor: '2026-12-15T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-15 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_15_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Business Owners / E-commerce Brands",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Practical e-commerce clarity tips perform cleanly as text-only updates.",
    hookAlternative: "An online store rarely fails because of product quality. It loses buyers when shipping and checkout details feel uncertain.",
    caption: "When businesses add E-commerce Solutions to their growth plans, they often focus heavily on product photos and discount banners.\n\nThose bring attention.\nWhat turns first-time browsers into paying customers is removing uncertainty at checkout.\n\nBuyers hesitate when three simple answers are missing:\n\n\u2022 Delivery timelines and realistic shipping costs\n\u2022 Clear product variants (size, quantity, availability) without hidden surprises\n\u2022 Fast human fallback support via WhatsApp if a payment hiccup happens\n\nEvery extra confusing step in mobile checkout creates an easy excuse for a busy shopper to abandon their cart.\n\nAt Veltrix Hub, building reliable online storefronts means designing for clarity and buyer confidence from the product card down to order confirmation.\n\nE-commerce founders: what small checkout tweak noticeably improved customer follow-through for your brand?\n\n#Ecommerce #CustomerExperience #WebSolutions",
    firstComment: "Shop owners: what question do online customers ask most often right before completing payment?",
    mediaUrls: [],
    scheduledFor: '2026-12-15T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-16 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_16_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "LESSONS FROM TEACHING & MENTORING",
    carePillars: "Hiring Managers / Developers",
    imageNeeded: true,
    imageType: "CLEAN MENTORSHIP / DESK PHOTO",
    imageRecommendation: "Attach an authentic photo from mentoring/reviewing code or annotating an interface structure on a screen/notebook.",
    hookAlternative: "If you cannot explain how a React feature works in plain English, you probably don\u2019t understand it deeply yet.",
    caption: "Supporting students during practical sessions at SQi College of ICT challenged my own communication habits more than writing code ever did.\n\nOn an engineering team, throwing jargon around makes it sound like you know plenty.\nIn front of a student stuck on an asynchronous JavaScript bug, jargon gets you blank stares.\n\nTeaching forces clarity:\n\u2022 Breaking complex data flow into simple everyday steps\n\u2022 Showing why a bug happens rather than typing the fix for them\n\u2022 Listening patiently to pinpoint where someone's mental model broke\n\nThose same habits carry directly into team code reviews and client consultations at Veltrix Hub.\nClear communication turns isolated coders into strong teammates.\n\nWhat technical topic took you the most practice to explain simply to junior devs or clients?\n\n#TechnicalCommunication #Mentorship #SoftwareEngineering",
    firstComment: "Engineers: what technical concept did you only truly master after explaining it to someone else?",
    mediaUrls: [],
    scheduledFor: '2026-12-16T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-16 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_16_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Recruiters",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise React form validation pattern works smoothly as pure scannable text.",
    hookAlternative: "Validating forms only when the user hits submit creates unnecessary frustration on mobile.",
    caption: "Forms look deceptively simple until real users interact with them.\n\nNothing frustrates mobile users faster than filling six fields, tapping submit, watching the page jump awkwardly, and seeing vague red borders with no explanation.\n\nThree practical patterns I apply across React forms:\n\n1. Validate cleanly after field blur and submit \u2014 avoid yelling \"invalid email\" after the user types the first two letters.\n2. Prevent accidental double submissions by disabling buttons cleanly while REST requests are in flight.\n3. Keep error copy specific and human (\"Enter a valid 11-digit phone number\" beats \"Invalid input\").\n\nSmooth form UX protects user patience on both internal dashboards and public lead forms.\n\nFrontend devs: what form UX detail do you always implement manually or check before shipping?\n\n#ReactJS #UXEngineering #JavaScript",
    firstComment: "How do you balance helpful inline form validation without overwhelming users before they finish typing?",
    mediaUrls: [],
    scheduledFor: '2026-12-16T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-17 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_17_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Engineers / Recruiters / Technical Leads",
    imageNeeded: true,
    imageType: "ARCHITECTURE DIAGRAM",
    imageRecommendation: "Attach a clean diagram illustrating NUMACE Learning Platform's client/API separation for course outlines vs live schedule updates.",
    hookAlternative: "Structuring course outlines alongside dynamic student schedules requires separating static curriculum from live state.",
    caption: "While engineering workflows for Numace Coding Academy / NUMACE Learning Platform, one architectural distinction made everything cleaner to build:\n\nNot every piece of platform information changes at the same rhythm.\n\n\u2022 Detailed course outlines, module lessons, and curriculum structures remain relatively steady once tutors publish them.\n\u2022 Student enrollment status, live cohort schedules, and active learning workflows update continuously as people use the platform.\n\nBy separating static curriculum presentation cleanly from authenticated dynamic schedule endpoints, the React frontend avoided redundant re-fetching, kept state predictable, and stayed responsive across slower connections.\n\nPairing modular React.js components with structured REST API contracts keeps educational software dependable as course libraries expand.\n\nWhen building multi-view dashboards, how do you separate slow-changing content from active user workflows?\n\n#SystemDesign #ReactJS #WebDevelopment",
    firstComment: "How do you prevent client dashboards from making redundant calls for data that barely changes during a session?",
    mediaUrls: [],
    scheduledFor: '2026-12-17T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-17 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_17_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Founders / Nigerian SMEs",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Grounded perspective on combining branding, legal registration (CAC), and web trust resonates best as clean text.",
    hookAlternative: "A clean logo alone doesn\u2019t turn visitors into confident buyers. Brand trust happens when every touchpoint matches.",
    caption: "In our consultation sessions at Veltrix Hub, many new founders arrive thinking Branding just means ordering a quick logo.\n\nThen they launch with inconsistent colors on social media, an unregistered business name, and a slow landing page \u2014 and wonder why larger prospects hesitate.\n\nTrust compounds when foundational signals align:\n\n\u2022 Proper CAC business registration giving institutional legitimacy\n\u2022 Consistent visual identity across your site and customer profiles\n\u2022 A dependable, mobile-friendly website explaining your exact offer cleanly\n\nThat combination is why Veltrix Hub pairs digital development with Branding, Business Consultation, and CAC Registration \u2014 because technology works best on top of a credible business structure.\n\nEntrepreneurs: what gave your business the strongest boost in early client trust?\n\n#Branding #NigeriaBusiness #Entrepreneurship",
    firstComment: "Founders: which touchpoint upgraded customer confidence in your business the fastest once you fixed it?",
    mediaUrls: [],
    scheduledFor: '2026-12-17T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-18 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_18_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Hiring Managers",
    imageNeeded: true,
    imageType: "CODE SNIPPET CARD",
    imageRecommendation: "Attach a clean Ray.so code card showing JavaScript ES6+ object destructuring & optional chaining preventing undefined runtime crashes.",
    hookAlternative: "Most 'Cannot read properties of undefined' errors aren\u2019t mysterious. They happen when we trust optional nested data.",
    caption: "The most common JavaScript runtime error inside frontend interfaces remains surprisingly ordinary:\nTrying to read a nested property before confirming the parent object actually arrived.\n\nEven experienced engineers hit this when an external REST API omits an optional object on specific user records.\n\nCombining modern ES6+ patterns with TypeScript keeps component rendering safe and readable:\n\u2022 Type optional API response fields honestly instead of silencing warnings with `any`.\n\u2022 Supply clear fallback defaults (`??`) for missing labels, counters, and optional arrays.\n\u2022 Guard array mapping and text formatting cleanly at component boundaries before rendering JSX.\n\nDefensive JavaScript prevents frustrating blank screens whenever real data behaves unexpectedly.\n\nEngineers: what small TypeScript or ESLint rule catches the most runtime surprises across your codebase?\n\n#JavaScript #TypeScript #FrontendDevelopment",
    firstComment: "Do you handle fallback defaults right where API data enters your frontend, or directly inside JSX rendering?",
    mediaUrls: [],
    scheduledFor: '2026-12-18T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-18 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_18_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUILDING VELTRIX HUB & CAREER REFLECTIONS",
    carePillars: "Founders / Recruiters",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise reflection on handling client feedback calmly reads well in text format.",
    hookAlternative: "Client feedback feels frustrating only until you realize they are pointing directly at what users will struggle with.",
    caption: "Early in web development, receiving a long list of layout revisions feels discouraging \u2014 especially right after hours adjusting Tailwind CSS spacing.\n\nDelivering business solutions at Veltrix Hub and iterating across product teams reshaped how I listen to stakeholder feedback.\n\nNon-technical founders rarely critique internal React folder structure or technical trade-offs.\nWhen a business owner says \"this section feels confusing,\" they are giving you an early preview of how real customers will react on launch day.\n\nNow I group feedback calmly into two buckets:\n\u2022 Clear usability confusion (fix immediately before visitors see it)\n\u2022 Subjective visual preference (explain the UX reasoning clearly and align on user outcomes)\n\nListening closely without ego turns tense review sessions into stronger products.\n\nDevelopers and designers: what mindset shift made stakeholder feedback easier to work through?\n\n#ProductDesign #ClientWork #SoftwareEngineering",
    firstComment: "How do you keep feedback cycles structured so client revisions improve usability instead of spinning endlessly?",
    mediaUrls: [],
    scheduledFor: '2026-12-18T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-19 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_19_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Technical Leads",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Direct take on keeping React component folders intuitive works great as plain text.",
    hookAlternative: "A messy project folder slows down onboarding faster than unfamiliar syntax ever does.",
    caption: "Whenever joining an existing React codebase, the first clue to long-term maintainability is folder predictability.\n\nSorting every file strictly inside giant generic `components/`, `hooks/`, and `utils/` folders looks neat in week one.\nOnce an application grows past twenty screens, tracing which helper belongs to checkout, scheduling, or user onboarding becomes slow work.\n\nGrouping source files around product features improves daily navigation immediately:\n\u2022 UI views, feature hooks, API service calls, and TypeScript interfaces stay close together.\n\u2022 Onboarding new team members gets faster because folders mirror actual product workflows.\n\u2022 Updating or removing an old capability rarely leaves unused files scattered across five directories.\n\nClear organization helps teammates navigate your repository confidently before opening documentation.\n\nHow does your engineering team organize growing React and TypeScript projects?\n\n#ReactJS #SoftwareArchitecture #CleanCode",
    firstComment: "Do you organize React codebases strictly by technical type or group files by business feature?",
    mediaUrls: [],
    scheduledFor: '2026-12-19T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-19 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_19_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "SME Owners / Founders",
    imageNeeded: true,
    imageType: "6-SLIDE CAROUSEL PDF",
    imageRecommendation: "Attach a 6-slide PDF carousel titled 'Preparing Before You Hire a Web Developer: What Every Founder Should Gather First'.",
    hookAlternative: "Half of website project delays happen before any developer writes code \u2014 because core business offers aren\u2019t clarified upfront.",
    carouselSlides: ["Slide 1: Cover \u2014 5 Things to Prepare Before Starting Your Website Project", "Slide 2: Define the #1 customer action you want on the homepage", "Slide 3: List your core services or products clearly in plain words", "Slide 4: Gather real team/work photos (avoid generic stock photos)", "Slide 5: Confirm official WhatsApp, email, and business details", "Slide 6: Plan ongoing maintenance & updates post-launch"],
    caption: "When business owners ask why custom website projects sometimes pause mid-build, the slowdown is rarely coding speed.\nIt is almost always missing clarity upfront on what the business actually wants visitors to understand and do.\n\nBefore kicking off design and development at Veltrix Hub, we guide founders through five practical preparation steps mapped inside this 6-slide checklist:\n\n1. Pick the single primary customer action (WhatsApp inquiry, consultation booking, or product order).\n2. Outline core services or offerings in plain language customers immediately recognize.\n3. Gather authentic brand photos instead of relying solely on generic internet pictures.\n4. Confirm official contact details and WhatsApp numbers someone actively responds to daily.\n\nPreparing those answers early turns website projects from drawn-out revisions into smooth, dependable launches.\n\nFounders: which step feels hardest when summarizing your business on one clear page?\n\n#WebDesign #Founders #BusinessConsultation",
    firstComment: "Founders who have built a website before: what part of gathering content took you longest?",
    mediaUrls: [],
    scheduledFor: '2026-12-19T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-20 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_20_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Recruiters / Engineers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise technical breakdown of Node.js middleware and clean REST responses works neatly as text.",
    hookAlternative: "A single shared error-handling middleware in Express.js prevents twenty inconsistent try-catch blocks across controllers.",
    caption: "Building endpoints for the NimbleBash API underscored how much cleaner backend routing becomes when error shapes stay predictable.\n\nAnyone who has integrated messy REST APIs on the frontend knows the pain:\nOne route returns `{ error: 'Not found' }`, another returns a plain string, and a third crashes with raw HTML.\n\nCentralizing validation and error handling inside Node.js and Express.js middleware solves that for frontend teams immediately:\n\n\u2022 Every failure returns a uniform JSON contract with clear status codes.\n\u2022 Frontend services read `error.message` reliably across every screen.\n\u2022 Postman endpoint collections become clear living references for integration.\n\nClean backend architecture is one of the best gifts you can give a Frontend Engineer.\n\nDevelopers: what is your favorite small API design convention that saves frontend integration headaches?\n\n#NodeJS #ExpressJS #APIDesign",
    firstComment: "Backend and full-stack devs: what standard JSON error shape do you love consuming in React?",
    mediaUrls: [],
    scheduledFor: '2026-12-20T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-20 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_20_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Developers / Hiring Managers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Honest engineering debugging discussion generates thoughtful developer comments without graphics.",
    hookAlternative: "The best debugging skill isn\u2019t memorizing console tricks. It\u2019s reproducing a bug consistently before touching any code.",
    caption: "Across roles from Digital Creative Dev. to NimbleByte Global, resolving stubborn frontend issues taught me one strict rule:\n\nNever claim a bug is fixed if you never figured out how to trigger it reliably first.\n\nWhen an interface behaves unpredictably, rushing to edit code hides the symptom without proving the cause.\n\nA repeatable 4-step debugging loop:\n1. Trigger the bug cleanly twice in a row.\n2. Check Network tab vs local React state to narrow down where truth diverged.\n3. Inspect edge inputs (empty states, slow mobile networks, fast repeated clicks).\n4. Verify the fix breaks nothing nearby on different screen widths.\n\nCalm reproduction turns confusing production issues into straightforward puzzles.\n\nEngineers: what is the hardest frontend bug you ever tracked down once you finally reproduced it?\n\n#Debugging #FrontendDeveloper #SoftwareEngineering",
    firstComment: "What step in your debugging workflow saves you from chasing false leads the fastest?",
    mediaUrls: [],
    scheduledFor: '2026-12-20T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-21 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_21_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Founders / Service Businesses",
    imageNeeded: true,
    imageType: "WEBSITE AUDIT SCREENSHOT",
    imageRecommendation: "Attach a clean mobile screenshot comparing a clear hero headline + instant quote action vs text-heavy desktop-shrunk banner.",
    hookAlternative: "Your customer is likely checking your business website on a smartphone while commuting or comparing two quotes.",
    caption: "Across Nigerian and international service markets, mobile phones are the primary screen your clients use first.\n\nYet many company websites still feel built exclusively around 24-inch office monitors:\n\n\u2022 Tiny clickable text links packed close together\n\u2022 Multi-megabyte banner photos stalling mobile loads\n\u2022 Phone numbers typed inside images where customers cannot even tap to dial or copy\n\nDesigning mobile-first is not an aesthetic trend.\nIt ensures someone comparing your services on a 3G connection gets clear information, fast loading, and an immediate tap-to-WhatsApp option without pinching their screen.\n\nIf mobile visitors struggle to reach you in under 10 seconds, they rarely switch to a laptop later \u2014 they move on.\n\nWhat mobile frustration drives you away from a website fastest as a customer?\n\n#MobileFirst #UXDesign #BusinessGrowth",
    firstComment: "Business owners: when did you last walk through your own website on mobile data instead of office WiFi?",
    mediaUrls: [],
    scheduledFor: '2026-12-21T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-21 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_21_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "LESSONS FROM TEACHING & MENTORING",
    carePillars: "Developers / Tech Leads",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise mentoring reflection on reading official docs reads authentically as text.",
    hookAlternative: "Teaching learners to navigate official docs instead of random blog snippets accelerates their independence overnight.",
    caption: "A pattern I pushed hard while assisting students at SQi College of ICT:\nOpen the official React or MDN documentation before clicking the third random tutorial link.\n\nVideo clips show one author's quick workaround, often written two versions ago.\nOfficial docs teach how the tool actually works, why an option exists, and what edge cases will break it.\n\nLearning to skim documentation calmly is a force multiplier because:\n\u2022 You stop fearing unfamiliar libraries on new job teams.\n\u2022 You verify syntax accurately in seconds.\n\u2022 You debug root behavior rather than pasting code blindly.\n\nFrameworks keep evolving; knowing how to read docs well stays useful permanently.\n\nDevelopers: what helped you become comfortable reading technical documentation early in your career?\n\n#SoftwareDevelopment #TechEducation #FrontendDeveloper",
    firstComment: "Which technology's official documentation impressed you most when you were learning it?",
    mediaUrls: [],
    scheduledFor: '2026-12-21T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-22 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_22_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Recruiters / Hiring Managers / Engineers",
    imageNeeded: true,
    imageType: "6-SLIDE CAROUSEL PDF",
    imageRecommendation: "Attach a 6-slide PDF carousel: 'Clean React Pull Requests: 5 Things Senior Reviewers Look For Immediately'.",
    hookAlternative: "Strong Pull Requests are rarely just about syntax. They make it easy for busy teammates to review safely in five minutes.",
    carouselSlides: ["Slide 1: Cover \u2014 How Frontend Engineers Make Code Reviews Effortless", "Slide 2: Keep PR scope focused on one clear feature or bug fix", "Slide 3: Explain the 'Why' in a 3-line summary before sharing", "Slide 4: Handle loading, empty, and error UI paths cleanly", "Slide 5: Include mobile + desktop screenshots or Loom walkthrough", "Slide 6: Self-review diff to remove dead code & test logs"],
    caption: "In remote software teams, your Pull Request is often how teammates experience working with you every day.\n\nAcross Git workflows at Expansion Cyber Technologies and collaborative React builds, I noticed clear habits that turn awkward code reviews into smooth approvals.\n\nIn this 6-slide checklist, here is what I inspect before opening a PR:\n\n\u2022 Keep changes scoped cleanly instead of mixing unrelated cleanups with core logic.\n\u2022 Summarize the problem solved and edge cases tested.\n\u2022 Verify TypeScript builds cleanly with zero ignored errors.\n\u2022 Add quick screenshots or screen captures when changing UI layouts.\n\nWriting clear PRs builds trust across distributed teams faster than almost any technical trick.\n\nEngineers: what makes reviewing a teammate's frontend PR genuinely enjoyable for you?\n\n#CodeReview #GitHub #RemoteEngineering",
    firstComment: "Tech leads: what single addition to a Pull Request description immediately wins you over during reviews?",
    mediaUrls: [],
    scheduledFor: '2026-12-22T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-22 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_22_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Founders / Engineers / Recruiters",
    imageNeeded: true,
    imageType: "PROJECT SCREENSHOT",
    imageRecommendation: "Attach a clean screenshot of Kayode's personal portfolio or TeePearl Event Services desktop/mobile view showing clear hierarchy and fast call-to-action layout.",
    hookAlternative: "A developer portfolio shouldn\u2019t just prove you know React. It should show visitors quickly what problems you solve.",
    caption: "When structuring my personal portfolio alongside Veltrix Hub projects, I wanted visitors \u2014 whether technical hiring managers or SME business owners \u2014 to find real proof without hunting.\n\nToo many developer portfolios hide core projects behind heavy motion effects that lag on everyday phones.\n\nInstead, I structured the layout around clear, honest verification:\n\n\u2022 Primary roles (Frontend Engineer / React Developer) and verified tech stack surfaced cleanly upfront\n\u2022 Live production builds clearly separated from showcase/concept industry interfaces\n\u2022 Brief explanations of what problem each system addressed (student/tutor auth, multi-service event redesigns, structured REST routing)\n\u2022 Responsive performance across mobile data and desktop views\n\nStraightforward layout respects a busy recruiter scanning engineering readiness as well as a founder evaluating reliability.\n\nEngineers and recruiters: what makes a developer portfolio trustworthy at first glance?\n\n#FrontendDeveloper #TechPortfolio #WebDevelopment",
    firstComment: "Recruiters: when opening a developer's portfolio for the first time, what do you look for in the first 20 seconds?",
    mediaUrls: [],
    scheduledFor: '2026-12-22T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-23 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_23_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Hiring Managers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise React useEffect lifecycle insight gets high developer saves in text-only format.",
    hookAlternative: "Half the tricky React infinite-loop bugs I\u2019ve fixed came from synchronizing derived values inside useEffect.",
    caption: "Whenever a React screen renders twice unexpectedly or triggers duplicate network calls, checking `useEffect` dependencies is usually where I start.\n\nVery often, `useEffect` gets used for calculations that don't actually need side-effect synchronization:\n\u2022 Joining formatted display strings from props\n\u2022 Filtering a local array whenever a search input changes\n\u2022 Computing summary counts directly from existing component state\n\nMirroring derived data into separate `useState` inside `useEffect` forces an extra render cycle with stale values before updating cleanly.\n\nComputing derived values directly during render:\n\u2022 Removes redundant state synchronization bugs\n\u2022 Makes data flow much easier to trace during debugging\n\u2022 Reserves `useEffect` strictly for real external effects like APIs or subscriptions\n\nEngineers: what simple React refactor cleaned up your component behavior most noticeably?\n\n#ReactJS #JavaScript #FrontendEngineering",
    firstComment: "What useEffect habit took you the longest to unlearn in modern React development?",
    mediaUrls: [],
    scheduledFor: '2026-12-23T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-23 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_23_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Founders / Business Owners",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Direct founder discussion about turning website visitors into actual conversations performs strongly in text.",
    hookAlternative: "Replacing a broken contact form with a clean WhatsApp inquiry flow immediately rescues inquiries many businesses miss.",
    caption: "Across SME builds in Nigeria, one user behavior shows up over and over:\nCustomers hesitate to spend four minutes typing into generic web contact forms that never reply.\n\nWhen someone submits a form and sees nothing happen \u2014 or wonders if anyone reads that email inbox \u2014 trust drops immediately.\n\nCompare that with pairing clear website service sections alongside intentional WhatsApp quote flows:\n\u2022 The website handles education, credibility, and service scope transparently.\n\u2022 Pressing \"Request Quote\" opens a structured WhatsApp message pre-labeled with the exact service they viewed.\n\u2022 Your sales team responds immediately with full context.\n\nDesigning around how real customers already communicate turns passive web traffic into real conversations.\n\nFounders: which contact option closes inquiries fastest for your team?\n\n#CustomerExperience #SmallBusiness #VeltrixHub",
    firstComment: "Business owners: do your clients prefer filling long inquiry forms or starting directly with WhatsApp?",
    mediaUrls: [],
    scheduledFor: '2026-12-23T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-24 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_24_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Hiring Managers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Practical URL-state / authentication workflow takeaway fits clean plain-text structure.",
    hookAlternative: "Auth persistence fails subtly when refreshing the browser logs users out even with a valid session.",
    caption: "Handling authentication cleanly across React apps requires paying close attention to what happens during those first 300 milliseconds after a browser refresh.\n\nIf your app checks token validity asynchronously after first mount, unguarded routes either flash protected screens briefly or bounce logged-in users back to login prematurely.\n\nWorking on role workflows like the NUMACE Learning Platform reinforced three simple habits:\n\n1. Keep an explicit `isInitializingAuth` state so route guards wait calmly before redirecting.\n2. Clear expired tokens gracefully when APIs return 401 instead of looping failed requests.\n3. Never expose privileged data or admin endpoints behind frontend UI hiding alone \u2014 always verify permissions server-side.\n\nClean auth guards feel invisible when done right.\n\nEngineers: what authentication edge case surprised you during a React or Node.js build?\n\n#Authentication #ReactJS #WebSecurity",
    firstComment: "How do you cleanly protect private React routes during initial auth verification without flashing protected layouts?",
    mediaUrls: [],
    scheduledFor: '2026-12-24T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-24 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_24_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "BUILDING VELTRIX HUB & CAREER REFLECTIONS",
    carePillars: "Founders / Recruiters / Peers",
    imageNeeded: true,
    imageType: "AUTHENTIC FOUNDER PHOTO",
    imageRecommendation: "Attach a genuine, warm portrait or desk photo of Kayode reflecting on steady progress from Osogbo across engineering and Veltrix Hub.",
    hookAlternative: "Building a serious engineering career from Osogbo proves location matters far less than consistent execution.",
    caption: "Building a serious software engineering career out of Osogbo in Osun State while collaborating across Nigeria and positioning for international remote teams reinforces one steady lesson:\n\nDependability travels cleanly across any time zone.\n\nRemote engineering managers and startup founders rarely ask how close your desk sits to their office.\nWhat earns long-term trust is consistent day-to-day execution:\n\u2022 Flagging technical blockers clearly before sprint deadlines slip\n\u2022 Writing clean React.js, TypeScript, and Node.js code teammates maintain easily\n\u2022 Verifying mobile responsiveness and REST API error states carefully before marking tasks complete\n\nAcross Veltrix Hub, NimbleByte Global, Expansion Cyber Technologies, and SQi College of ICT, steady delivery speaks louder than location.\n\nWhere are you building or collaborating from today?\n\n#RemoteWork #NigeriaTech #FrontendEngineer",
    firstComment: "Remote engineers outside major capital tech hubs: what has helped you connect most effectively with global teams?",
    mediaUrls: [],
    scheduledFor: '2026-12-24T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-25 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_25_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'TEXT_ONLY',
    topicBadge: "LESSONS FROM TEACHING & MENTORING",
    carePillars: "Developers / Engineering Managers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise reflection on pairing and asking clear questions reads cleanly in text.",
    hookAlternative: "How a developer asks for help says almost everything about how ready they are for a real engineering team.",
    caption: "One practical habit I coached coding students on at SQi College of ICT wasn't syntax \u2014 it was how to ask technical questions effectively.\n\n\"My React code is broken, please help\" forces everyone into guessing games.\n\nWhen learners switch to a three-line summary instead:\n1. What I expected to happen.\n2. What error or behavior actually happened instead.\n3. What two steps I already tested to narrow it down.\n\nOften, just writing those three lines reveals the fix before anyone even replies.\nAnd when they still need a second pair of eyes on GitHub or Slack, senior engineers can help in two minutes instead of twenty.\n\nStrong async communication makes remote engineering teams move calmly.\n\nDevelopers: do you encourage teammates to rubber-duck problems with a template like this?\n\n#Teamwork #RemoteEngineering #DeveloperHabits",
    firstComment: "Tech leads: what information do you appreciate seeing right away when a teammate asks for debugging help?",
    mediaUrls: [],
    scheduledFor: '2026-12-25T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-25 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_25_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Business Owners / Recruiters / Engineers",
    imageNeeded: true,
    imageType: "SHOWCASE INTERFACE SCREENSHOT",
    imageRecommendation: "Attach a clean mobile/desktop UI screenshot of Veltrixtech Construction concept showcase demonstrating clear trust navigation and quote CTA.",
    hookAlternative: "High-trust industries like construction and home services need structured proof on their websites, not loud visual clutter.",
    caption: "When prototyping the Veltrixtech Construction showcase web interface, the real UX challenge was translating an offline, high-trust trade into a calm, dependable digital layout.\n\nUnlike quick retail purchases, construction and contracting projects require careful evaluation before anyone books an initial call.\nLoud animations or disorganized pages actively reduce buyer confidence across contracting, painting, and plumbing businesses.\n\nOur showcase interface focused deliberately on three functional layout decisions:\n\n\u2022 Distinct service categories clearly separated so project leads spot relevant capabilities quickly\n\u2022 Straightforward process sections walking prospects from initial inspection to project quote\n\u2022 Direct, uncluttered quote and contact flows tested cleanly on mobile screens\n\nBuilding realistic industry prototypes sharpens design instincts well ahead of live commercial builds.\n\nBusiness owners: when evaluating a contractor online, what detail gives you immediate confidence?\n\n#WebDesign #UXStrategy #ConstructionTech",
    firstComment: "Founders in traditional trades: what helps prospects feel safest requesting a quote from your business online?",
    mediaUrls: [],
    scheduledFor: '2026-12-25T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-26 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_26_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Technical Leads",
    imageNeeded: true,
    imageType: "6-SLIDE CAROUSEL PDF",
    imageRecommendation: "Attach a 6-slide PDF carousel titled 'Frontend Pre-Launch Checklist: 6 Details Users Notice Immediately'.",
    hookAlternative: "Users rarely forgive a sluggish, broken form just because your folder structure looked tidy inside GitHub.",
    carouselSlides: ["Slide 1: Cover \u2014 6 Frontend Checks Before Hitting Deploy", "Slide 2: Loading, empty, and API error fallbacks tested", "Slide 3: Mobile widths, touch buttons, and long text wrapping checked", "Slide 4: Uncompressed images converted & assets optimized", "Slide 5: Semantic HTML tags & keyboard Tab flow verified", "Slide 6: Production env vars, CORS, and routing rules confirmed"],
    caption: "Finishing a feature locally is only step one.\nBefore marking any build ready across Veltrix Hub or team sprints, running through a quiet pre-launch checklist prevents embarrassing post-deploy surprises.\n\nI turned the 6 checks I rely on most into a compact PDF carousel:\n\n1. Test every API error, timeout, and empty state.\n2. Inspect mobile layouts with long real text strings.\n3. Trim oversized images so pages open crisply on mobile data.\n4. Check semantic HTML `<button>` / link structure and keyboard Tab flow.\n5. Verify environment variables and production URLs on AWS or Vercel.\n\nSwipe through and save this for your next deployment day.\n\nEngineers: which check on this list caught a sneaky bug for you right before going live?\n\n#FrontendEngineering #WebChecklist #ReactJS",
    firstComment: "What final check stays on your personal checklist right before sending a deploy link to a client or QA?",
    mediaUrls: [],
    scheduledFor: '2026-12-26T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-26 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_26_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "BUSINESS TECHNOLOGY & WEBSITE INSIGHTS",
    carePillars: "Business Owners / Founders",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Concise business consultation advice about clarity over bells and whistles reads crisply in plain text.",
    hookAlternative: "Adding ten extra widgets to your business website rarely increases sales. Usually it distracts buyers from the one action that matters.",
    caption: "During business consultations at Veltrix Hub, owners sometimes bring long wishlists of website extras: pop-ups, auto-playing background sliders, chat bubbles fighting WhatsApp buttons, and crowded sidebars.\n\nMore features feel like more value \u2014 until a real customer tries reading on a phone.\n\nWhen three widgets compete for attention at the same time, prospects close the tab rather than deciding where to tap.\n\nSimpler business sites outperform cluttered ones because every element earns its place:\n\u2022 Clear statement of who you help\n\u2022 Focused list of core offerings or products\n\u2022 Clean branding and one unmistakable way to start an inquiry\n\nGood business consultation removes friction before design ever begins.\n\nBusiness owners: have you ever simplified your website and watched customer clarity improve right away?\n\n#BusinessConsultation #WebDesign #UX",
    firstComment: "Founders: if you had to simplify your homepage down to just three sections, which three actually win clients?",
    mediaUrls: [],
    scheduledFor: '2026-12-26T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-27 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_27_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "PRACTICAL FRONTEND & SOFTWARE ENGINEERING",
    carePillars: "Engineers / Hiring Managers",
    imageNeeded: true,
    imageType: "ARCHITECTURE / WORKFLOW DIAGRAM",
    imageRecommendation: "Attach a simple diagram contrasting Tightly Coupled React Components (fetching directly everywhere) vs Clean API Client + Typed Hooks.",
    hookAlternative: "Scattering raw fetch calls inside twenty UI components turns one small API update into an afternoon hunt.",
    caption: "When a React application starts small, dropping a raw `fetch()` call straight inside a page component feels harmless and quick.\n\nOnce authentication headers, API base URLs, TypeScript response shapes, and error formatting repeat across fifteen views, scattered network logic turns into fragile maintenance debt.\n\nCreating a clean boundary around REST API integration pays back quickly:\n\n\u2022 A single API service layer attaches auth tokens and handles HTTP errors consistently across every screen.\n\u2022 UI components receive predictable TypeScript domain models without worrying about raw endpoint URLs.\n\u2022 Updating an Express.js route path or response field later requires touching one file instead of hunting through fifteen components.\n\nClear separation keeps frontend features calm to modify under tight shipping deadlines.\n\nEngineers: do you organize REST endpoints inside custom React hooks or plain TypeScript service functions?\n\n#ReactJS #TypeScript #SoftwareArchitecture",
    firstComment: "How does your frontend team organize REST API calls cleanly across growing React TypeScript codebases?",
    mediaUrls: [],
    scheduledFor: '2026-12-27T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-27 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_27_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'TEXT_ONLY',
    topicBadge: "LESSONS FROM TEACHING & MENTORING",
    carePillars: "Recruiters / Tech Leads / Developers",
    imageNeeded: false,
    imageType: "TEXT ONLY (No Image Needed)",
    imageRecommendation: "No image needed. Honest perspective on helping beginners ship complete small projects reads cleanly in text.",
    hookAlternative: "One finished, modest project deployed live teaches beginners more than five half-built ambitious ideas sitting on localhost.",
    caption: "Helping coding students scope projects at SQi College of ICT highlighted a common pattern:\n\nLearners often start trying to build an entire enterprise marketplace in week four, hit authentication or API walls, and abandon the repo half-done.\n\nFinishing and deploying a focused scope builds far stronger engineering instincts:\n\u2022 Connecting one clean UI form through a REST endpoint to MongoDB or Firebase\n\u2022 Fixing real mobile layout breaks instead of skipping responsiveness\n\u2022 Pushing a live deployment to Vercel and verifying every state works\n\nCompletion builds judgment.\nOnce you finish one solid web app end-to-end, scaling up to multi-feature platforms becomes clear and repeatable.\n\nHiring managers: how do you evaluate a finished, smaller real-world project vs huge unfinished repos?\n\n#DeveloperGrowth #Mentorship #WebDevelopment",
    firstComment: "What small project first taught you how much happens between coding locally and deploying a live link?",
    mediaUrls: [],
    scheduledFor: '2026-12-27T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-28 MORNING LINKEDIN ---
  {
    id: 'sched_2026_12_28_li_am',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'MORNING',
    formatType: 'PICTURE',
    topicBadge: "REAL-WORLD PROJECT BREAKDOWNS",
    carePillars: "Recruiters / Engineers / Founders",
    imageNeeded: true,
    imageType: "6-SLIDE CAROUSEL PDF",
    imageRecommendation: "Attach a 6-slide PDF carousel recapping architectural & UX principles applied across NUMACE, TeePearl, NimbleBash API, and Veltrix Hub interfaces.",
    hookAlternative: "Frameworks change fast. What stays valuable across every build is matching architecture and UI directly to the human problem.",
    carouselSlides: ["Slide 1: Cover \u2014 Engineering Judgment Across 4 Real Builds", "Slide 2: NUMACE Learning Platform \u2014 Auth roles & cloud file flows", "Slide 3: TeePearl Event Services \u2014 Service clarity & WhatsApp routing", "Slide 4: NimbleBash API \u2014 Clean Express routing & predictable errors", "Slide 5: Veltrix Hub Showcases \u2014 Local service conversion structure", "Slide 6: Common thread: Simple software solving clear user bottlenecks"],
    caption: "Across projects spanning education platforms, local service business websites, and structured backend APIs, one lesson stays consistent:\n\nGood engineering is rarely about picking the flashiest tool.\nIt is about making sensible trade-offs for the people using the software.\n\nIn this 6-slide wrap-up, I summarized key engineering decisions from four verified builds:\n\u2022 NUMACE Learning Platform: separating tutor/student auth workflows cleanly\n\u2022 TeePearl Event Services: organizing multi-service packages for fast mobile quote inquiries\n\u2022 NimbleBash API: structured Node.js/Express routing and consistent REST contracts\n\u2022 Service showcase interfaces: straightforward quote and navigation paths\n\nEvery layer \u2014 frontend UI, TypeScript contracts, and deployment \u2014 exists to serve clarity.\n\nEngineers and founders: what kind of technical breakdown would you like to see next?\n\n#SoftwareEngineering #ReactJS #ProjectBreakdown",
    firstComment: "Which type of breakdown helps you most on LinkedIn: frontend React patterns, backend API contracts, or business UX decisions?",
    mediaUrls: [],
    scheduledFor: '2026-12-28T08:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // --- 2026-12-28 EVENING LINKEDIN ---
  {
    id: 'sched_2026_12_28_li_pm',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: 'EVENING',
    formatType: 'PICTURE',
    topicBadge: "BUILDING VELTRIX HUB & CAREER REFLECTIONS",
    carePillars: "Recruiters / Hiring Managers / Founders",
    imageNeeded: true,
    imageType: "AUTHENTIC FOUNDER PORTRAIT",
    imageRecommendation: "Attach a clean, approachable portrait photo of Kayode (professional smart-casual look, warm natural lighting) wrapping up the 28-day series.",
    hookAlternative: "28 days of writing honestly about React, TypeScript, and practical business websites reinforced what I build toward.",
    caption: "Wrapping up 28 days of sharing real engineering notes and digital solutions thoughts here on LinkedIn.\n\nWriting consistently about React, TypeScript, REST APIs, teaching at SQi College of ICT, and building Veltrix Hub clarified how these threads belong together:\n\n\u2022 As a Frontend & Software Engineer, I care deeply about resilient TypeScript interfaces, clean component boundaries, mobile performance, and calm team collaboration.\n\u2022 As Founder of Veltrix Hub, I care deeply about helping businesses turn confusing digital pages into credible, dependable storefronts and e-commerce solutions.\n\nThank you to everyone who shared thoughtful replies and engineering lessons across these four weeks.\nWhether you are hiring a Frontend / React Engineer (locally or international remote) or rethinking your company's web presence, let's stay connected.\n\nWhat topic from this past month resonated most with your work right now?\n\n#FrontendEngineer #ReactDeveloper #VeltrixHub",
    firstComment: "For fellow Frontend Engineers and business founders following along: what topic should we dig deeper into next month?",
    mediaUrls: [],
    scheduledFor: '2026-12-28T18:00:00.000Z',
    status: 'SCHEDULED',
    page: { pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }
  },
  // === END LINKEDIN SCHEDULED POSTS ===
];

const INITIAL_HISTORICAL_PUBLISHED: PublishedPost[] = [];

// Helper functions for persistent flyer caching across reloads & devices
function getFlyerSlotKey(scheduledFor: string, channel: string): string {
  try {
    const d = new Date(scheduledFor);
    const hour = d.getHours();
    const isMorning = hour < 14;
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}_${channel}_${isMorning ? 'am' : 'pm'}`;
  } catch (e) {
    return '';
  }
}

function getStoredFlyersCache(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem('veltrix_flyers_cache');
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveFlyerToCache(postId: string, scheduledFor: string, channel: string, dataUrl: string) {
  if (typeof window === 'undefined') return;
  try {
    const cache = getStoredFlyersCache();
    if (postId) cache[postId] = dataUrl;
    const slotKey = getFlyerSlotKey(scheduledFor, channel);
    if (slotKey) cache[slotKey] = dataUrl;
    localStorage.setItem('veltrix_flyers_cache', JSON.stringify(cache));
  } catch (e) {
    console.warn('Flyer cache storage warning:', e);
  }
}

function removeFlyerFromCache(postId: string, scheduledFor: string, channel: string) {
  if (typeof window === 'undefined') return;
  try {
    const cache = getStoredFlyersCache();
    if (postId) delete cache[postId];
    const slotKey = getFlyerSlotKey(scheduledFor, channel);
    if (slotKey) delete cache[slotKey];
    localStorage.setItem('veltrix_flyers_cache', JSON.stringify(cache));
  } catch (e) {}
}

function applyFlyerCacheToPosts(posts: ScheduledPost[]): ScheduledPost[] {
  const cache = getStoredFlyersCache();
  return posts.map((post) => {
    const cleanMedia = (post.mediaUrls || []).filter(
      (u) => !u.includes('/designs/flyers/') && !u.includes('veltrix-design')
    );
    if (cleanMedia.length > 0) {
      return { ...post, mediaUrls: cleanMedia };
    }
    const slotKey = getFlyerSlotKey(post.scheduledFor, post.channel);
    const cached = (post.id && cache[post.id]) || (slotKey && cache[slotKey]);
    if (cached) {
      return { ...post, mediaUrls: [cached] };
    }
    return { ...post, mediaUrls: [] };
  });
}

function mergePersonalWeek1Posts(posts: ScheduledPost[]): ScheduledPost[] {
  const existingIds = new Set(posts.map((p) => p.id));
  const missing = (FB_PERSONAL_WEEK1_POSTS as ScheduledPost[]).filter((p) => !existingIds.has(p.id));
  return [...posts, ...missing];
}

export const ContentCalendarPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline'>('calendar');
  const [currentDate, setCurrentDate] = useState(() => new Date());

  // Cache key v26 (includes FB Personal 4.6K, Facebook Veltrixhq, X Twitter, and LinkedIn schedule)
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('veltrix_scheduled_posts_v26');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return applyFlyerCacheToPosts(mergePersonalWeek1Posts(parsed));
          }
        } catch (e) {
          // ignore
        }
      }
    }
    return applyFlyerCacheToPosts(mergePersonalWeek1Posts(INITIAL_CURATED_SCHEDULED));
  });

  const [publishedPosts, setPublishedPosts] = useState<PublishedPost[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('veltrix_published_posts_v26');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.map((p: PublishedPost) => ({
              ...p,
              mediaUrls: (p.mediaUrls || []).filter(
                (u) => !u.includes('/designs/flyers/') && !u.includes('veltrix-design')
              )
            }));
          }
        } catch (e) {
          // ignore
        }
      }
    }
    return INITIAL_HISTORICAL_PUBLISHED;
  });

  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SCHEDULED' | 'PUBLISHED'>('ALL');
  const [platformFilter, setPlatformFilter] = useState<'FB_PERSONAL' | 'FACEBOOK' | 'TWITTER' | 'LINKEDIN'>('FB_PERSONAL');

  // Selected Day View Modal (for desktop grid inspection)
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  // Active day for Mobile Daily Calendar view (defaults to today)
  const [mobileDay, setMobileDay] = useState<number>(() => new Date().getDate());

  // Calendar Layout Mode: 'daily' (default on all devices to avoid confusion) vs 'month'
  const [calendarLayout, setCalendarLayout] = useState<'daily' | 'month'>('daily');

  // Fullscreen Lightbox Flyer Modal
  const [lightboxFlyer, setLightboxFlyer] = useState<{ url: string; title: string; badge?: string } | null>(null);

  // Schedule Post Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<'FACEBOOK' | 'TWITTER' | 'LINKEDIN'>('LINKEDIN');
  const [newCaption, setNewCaption] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Direct publishing state (Metricool mode)
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [directPublishNotice, setDirectPublishNotice] = useState<{
    post: ScheduledPost;
    message: string;
  } | null>(null);

  // Auto-Publisher Countdown & Status State
  const [nowTime, setNowTime] = useState<number>(Date.now());
  const [isTriggeringAutoPublish, setIsTriggeringAutoPublish] = useState<boolean>(false);
  const [autoPublishStatus, setAutoPublishStatus] = useState<{
    lastRun?: string;
    publishedCount?: number;
    error?: string | null;
  }>({});
  const [isTokenModalOpen, setIsTokenModalOpen] = useState<boolean>(false);
  const [quickTokenInput, setQuickTokenInput] = useState<string>('');
  const [isSubmittingQuickToken, setIsSubmittingQuickToken] = useState<boolean>(false);
  const [quickTokenError, setQuickTokenError] = useState<string | null>(null);

  // Ticking 1-second timer for live countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setNowTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate next scheduled or overdue post
  const { overduePosts, nextUpcomingPost, countdownText } = React.useMemo(() => {
    const activeScheduled = scheduledPosts.filter((p) => p.status === 'SCHEDULED');
    const overdue = activeScheduled.filter((p) => new Date(p.scheduledFor).getTime() <= nowTime);
    const upcoming = activeScheduled
      .filter((p) => new Date(p.scheduledFor).getTime() > nowTime)
      .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime());

    const nextPost = upcoming[0] || null;
    let cdText = '00:00:00';

    if (nextPost) {
      const diffMs = Math.max(0, new Date(nextPost.scheduledFor).getTime() - nowTime);
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs / (1000 * 60)) % 60);
      const secs = Math.floor((diffMs / 1000) % 60);
      cdText = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    return {
      overduePosts: overdue,
      nextUpcomingPost: nextPost,
      countdownText: cdText
    };
  }, [scheduledPosts, nowTime]);

  // Trigger Auto-Publisher
  const triggerAutoPublish = async (isManual = false) => {
    if (isTriggeringAutoPublish) return;
    setIsTriggeringAutoPublish(true);
    try {
      const res = await fetch('/api/v1/calendar/cron/publish-due', { method: 'POST' });
      const data = await res.json();
      if (data && data.success) {
        const failErr = data.results?.find((r: any) => r.status === 'FAILED')?.error;
        setAutoPublishStatus({
          lastRun: new Date().toLocaleTimeString(),
          publishedCount: data.publishedCount,
          error: failErr || null
        });

        if (data.publishedCount > 0) {
          setActionSuccess(`Auto-Publisher successfully published ${data.publishedCount} post(s)!`);
          setTimeout(() => setActionSuccess(null), 4000);
          fetchCalendarData();
        } else if (isManual) {
          if (failErr) {
            setActionSuccess(`Auto-publish note: ${failErr}`);
          } else {
            setActionSuccess('Auto-Publisher checked queue: all due posts are up to date.');
          }
          setTimeout(() => setActionSuccess(null), 4000);
        }
      }
    } catch (e: any) {
      setAutoPublishStatus({
        lastRun: new Date().toLocaleTimeString(),
        error: e.message || 'Network error triggering publisher'
      });
    } finally {
      setIsTriggeringAutoPublish(false);
    }
  };

  // Quick Token Submit
  const handleQuickTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTokenInput.trim()) return;
    setIsSubmittingQuickToken(true);
    setQuickTokenError(null);

    try {
      const res = await fetch('/api/v1/calendar/quick-update-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawToken: quickTokenInput.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsTokenModalOpen(false);
        setQuickTokenInput('');
        setActionSuccess(`Meta Page Token verified & saved! ${data.publishResult?.publishedCount || 0} due posts published to Facebook!`);
        setTimeout(() => setActionSuccess(null), 5000);
        fetchCalendarData();
      } else {
        setQuickTokenError(data.error?.message || 'Token verification failed. Please check token permissions.');
      }
    } catch (err: any) {
      setQuickTokenError(err.message || 'Connection failed');
    } finally {
      setIsSubmittingQuickToken(false);
    }
  };

  // Sync to localStorage with safe try-catch
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('veltrix_scheduled_posts_v26', JSON.stringify(scheduledPosts));
      } catch (err) {
        console.warn('Storage quota exceeded, preserving in-memory state:', err);
      }
    }
  }, [scheduledPosts]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('veltrix_published_posts_v26', JSON.stringify(publishedPosts));
      } catch (err) {
        console.warn('Storage quota exceeded, preserving in-memory state:', err);
      }
    }
  }, [publishedPosts]);

  // Fetch from backend API
  const fetchCalendarData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('veltrix_token');
      const response = await fetch('/api/v1/calendar/posts', {
        headers: {
          Authorization: token ? `Bearer ${token}` : ''
        }
      });
      const data = await response.json();
      if (data.success && data.data) {
        if (data.data.scheduledPosts && data.data.scheduledPosts.length > 0) {
          const cache = getStoredFlyersCache();
          const mappedScheduled: ScheduledPost[] = data.data.scheduledPosts.map((p: any) => {
            const isLinkedIn =
              p.channel === 'LINKEDIN' ||
              p.page?.pageId === 'AgbajeAbiodunKayode' ||
              p.socialPageId === 'AgbajeAbiodunKayode' ||
              p.socialPageId === '6b0e82b72d9d42555f9cbe2c' ||
              p.page?.pageName?.includes('LinkedIn');

            const isTwitter =
              !isLinkedIn &&
              (p.channel === 'TWITTER' ||
                p.page?.pageId === 'AbiodunBuilds' ||
                p.socialPageId === 'AbiodunBuilds' ||
                p.socialPageId === '6af8033978f3c833e6f4bf5c' ||
                p.caption?.includes('@AbiodunBuilds') ||
                p.caption?.includes('#ReactJS'));

            const channel: 'TWITTER' | 'FACEBOOK' | 'LINKEDIN' = isLinkedIn
              ? 'LINKEDIN'
              : isTwitter
              ? 'TWITTER'
              : 'FACEBOOK';
            const slotKey = getFlyerSlotKey(p.scheduledFor, channel);

            // Match with curated post by time or ID to preserve rich metadata & image tips
            const curated = INITIAL_CURATED_SCHEDULED.find((cur) => {
              if (cur.id === p.id) return true;
              const pTime = new Date(p.scheduledFor).getTime();
              const curTime = new Date(cur.scheduledFor).getTime();
              return cur.channel === channel && Math.abs(curTime - pTime) < 3600000;
            });

            let cleanMediaUrls = Array.isArray(p.mediaUrls)
              ? p.mediaUrls.filter(
                  (u: string) => !u.includes('/designs/flyers/') && !u.includes('veltrix-design')
                )
              : [];

            // Restore from flyer cache if backend has no flyer
            if (cleanMediaUrls.length === 0 && (cache[p.id] || (slotKey && cache[slotKey]))) {
              cleanMediaUrls = [cache[p.id] || cache[slotKey]];
            }

            // Sync into cache if backend has flyer
            if (cleanMediaUrls.length > 0) {
              if (p.id) cache[p.id] = cleanMediaUrls[0];
              if (slotKey) cache[slotKey] = cleanMediaUrls[0];
            }

            return {
              id: p.id,
              socialPageId:
                p.socialPageId ||
                (isLinkedIn ? 'AgbajeAbiodunKayode' : isTwitter ? 'AbiodunBuilds' : '153585724815630'),
              caption: p.caption,
              mediaUrls: cleanMediaUrls.length > 0 ? cleanMediaUrls : (curated?.mediaUrls || []),
              scheduledFor: p.scheduledFor,
              status: p.status || 'SCHEDULED',
              channel,
              slotType: p.slotType || curated?.slotType,
              formatType: p.formatType || curated?.formatType,
              carePillars: p.carePillars || curated?.carePillars,
              firstComment: p.firstComment || curated?.firstComment,
              imageNeeded: p.imageNeeded ?? curated?.imageNeeded,
              imageType: p.imageType || curated?.imageType,
              imageRecommendation: p.imageRecommendation || curated?.imageRecommendation,
              hookAlternative: p.hookAlternative || curated?.hookAlternative,
              carouselSlides: p.carouselSlides || curated?.carouselSlides,
              isManual: p.isManual ?? curated?.isManual,
              topicBadge:
                p.topicBadge ||
                curated?.topicBadge ||
                (isLinkedIn ? 'LinkedIn Authority' : isTwitter ? 'Tech Insight' : 'Facebook Broadcast'),
              page: p.page || {
                pageName: isLinkedIn
                  ? 'Agbaje Abiodun Kayode (LinkedIn)'
                  : isTwitter
                  ? 'Abiodun Builds (@AbiodunBuilds)'
                  : 'Veltrix Hub',
                pageId: isLinkedIn ? 'AgbajeAbiodunKayode' : isTwitter ? 'AbiodunBuilds' : '153585724815630'
              }
            };
          });

          try {
            localStorage.setItem('veltrix_flyers_cache', JSON.stringify(cache));
          } catch (e) {}

          setScheduledPosts(mergePersonalWeek1Posts(mappedScheduled));
        }
        if (data.data.publishedPosts && data.data.publishedPosts.length > 0) {
          const mappedPublished: PublishedPost[] = data.data.publishedPosts.map((p: any) => {
            const isLinkedIn =
              p.channel === 'LINKEDIN' ||
              p.page?.pageId === 'AgbajeAbiodunKayode' ||
              p.socialPageId === '6b0e82b72d9d42555f9cbe2c' ||
              p.pageName?.includes('LinkedIn');
            const isTwitter =
              !isLinkedIn &&
              (p.channel === 'TWITTER' ||
                p.page?.pageId === 'AbiodunBuilds' ||
                p.caption?.includes('AbiodunBuilds'));
            return {
              id: p.id,
              socialPageId: p.socialPageId,
              externalPostId: p.externalPostId,
              pageName:
                p.pageName ||
                (isLinkedIn
                  ? 'Agbaje Abiodun Kayode (LinkedIn)'
                  : isTwitter
                  ? 'Abiodun Builds (@AbiodunBuilds)'
                  : 'Veltrix Hub'),
              caption: p.caption,
              mediaUrls: Array.isArray(p.mediaUrls)
                ? p.mediaUrls.filter(
                    (u: string) => !u.includes('/designs/flyers/') && !u.includes('veltrix-design')
                  )
                : [],
              contentPillar: isLinkedIn
                ? 'LinkedIn Broadcast'
                : isTwitter
                ? '𝕏 Broadcast'
                : 'Facebook Broadcast',
              publishedAt: p.publishedAt,
              channel: isLinkedIn ? 'LINKEDIN' : isTwitter ? 'TWITTER' : 'FACEBOOK',
              permalinkUrl: p.permalinkUrl,
              metrics: p.metrics || { reach: 0, impressions: 0 }
            };
          });

          // Strict deduplication by externalPostId or caption
          const uniqueMap = new Map<string, PublishedPost>();
          for (const item of mappedPublished) {
            const key = item.externalPostId || item.caption.trim().slice(0, 60);
            if (!uniqueMap.has(key)) {
              uniqueMap.set(key, item);
            }
          }
          setPublishedPosts(Array.from(uniqueMap.values()));
        } else {
          setPublishedPosts([]);
        }
      }
    } catch (err) {
      console.info('Using loaded curated schedule for November 2026');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarData();

    // Automated background heartbeat: checks every 60 seconds for due posts
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/v1/calendar/cron/publish-due', { method: 'POST' });
        const data = await res.json();
        if (data && data.publishedCount > 0) {
          fetchCalendarData();
        }
      } catch (e) {
        // background check
      }
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);


  // Batch upload single flyer for all Facebook posts on a specific day
  const handleBatchFacebookUpload = async (day: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setActionSuccess('Compressing & applying flyer image...');
      const dataUrl = await compressImageFile(file);

      // Find all scheduled Facebook posts for this day
      let dayPosts = scheduledPosts.filter((p) => {
        const d = new Date(p.scheduledFor);
        const isSameDay = d.getDate() === day;
        const isTweet =
          p.channel === 'TWITTER' ||
          p.page?.pageId === 'AbiodunBuilds' ||
          p.socialPageId === 'AbiodunBuilds';
        const isLinkedIn =
          p.channel === 'LINKEDIN' ||
          p.page?.pageId === 'AgbajeAbiodunKayode' ||
          p.socialPageId === 'AgbajeAbiodunKayode' ||
          p.socialPageId === '6b0e82b72d9d42555f9cbe2c';
        return isSameDay && !isTweet && !isLinkedIn;
      });

      // Secondary check by string match if local timezone differs from UTC
      if (dayPosts.length === 0) {
        const targetDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        dayPosts = scheduledPosts.filter((p) => {
          const isTweet =
            p.channel === 'TWITTER' ||
            p.page?.pageId === 'AbiodunBuilds' ||
            p.socialPageId === 'AbiodunBuilds';
          const isLinkedIn =
            p.channel === 'LINKEDIN' ||
            p.page?.pageId === 'AgbajeAbiodunKayode' ||
            p.socialPageId === 'AgbajeAbiodunKayode' ||
            p.socialPageId === '6b0e82b72d9d42555f9cbe2c';
          return p.scheduledFor.startsWith(targetDateStr) && !isTweet && !isLinkedIn;
        });
      }

      const targetPostIds = dayPosts.map((p) => p.id);

      if (targetPostIds.length === 0) {
        setActionSuccess(`No scheduled Facebook posts found for Day ${day}. Please schedule a Facebook post first.`);
        setTimeout(() => setActionSuccess(null), 3500);
        return;
      }

      // Persist to local flyer cache across all day's Facebook posts
      dayPosts.forEach((p) => {
        saveFlyerToCache(p.id, p.scheduledFor, p.channel, dataUrl);
      });

      setScheduledPosts((prev) =>
        prev.map((post) => {
          if (targetPostIds.includes(post.id)) {
            return { ...post, mediaUrls: [dataUrl] };
          }
          return post;
        })
      );

      setActionSuccess(`Single flyer successfully attached to all ${targetPostIds.length} Facebook posts for Day ${day}!`);
      setTimeout(() => setActionSuccess(null), 4000);

      // Persist to backend database
      const token = localStorage.getItem('veltrix_token');
      await fetch('/api/v1/calendar/posts/batch-flyer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          flyerUrl: dataUrl,
          postIds: targetPostIds
        })
      });
    } catch (err: any) {
      console.error('Batch upload error:', err);
      setActionSuccess(`Upload failed: ${err.message || 'Please choose a valid image file'}`);
      setTimeout(() => setActionSuccess(null), 4000);
    } finally {
      e.target.value = '';
    }
  };


  // Helper to distinguish 9:00 AM morning post vs 6:00 PM evening post
  const isMorningPost = (post: ScheduledPost) => {
    if (post.slotType === 'MORNING') return true;
    const d = new Date(post.scheduledFor);
    const hour = d.getHours();
    const utcHour = d.getUTCHours();
    return hour < 14 || utcHour < 14;
  };

  // Upload flyer for a specific time slot (9:00 AM or 6:00 PM) on a day
  const handleSlotFacebookUpload = async (
    day: number,
    slot: 'MORNING' | 'EVENING',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const slotLabel = slot === 'MORNING' ? '9:00 AM' : '6:00 PM';

    try {
      setActionSuccess(`Compressing & applying ${slotLabel} flyer to Facebook...`);
      const dataUrl = await compressImageFile(file);

      let targetPosts = scheduledPosts.filter((p) => {
        const d = new Date(p.scheduledFor);
        const isSameDay = d.getDate() === day;
        const isTweet =
          p.channel === 'TWITTER' ||
          p.page?.pageId === 'AbiodunBuilds' ||
          p.socialPageId === 'AbiodunBuilds';
        const isLinkedIn =
          p.channel === 'LINKEDIN' ||
          p.page?.pageId === 'AgbajeAbiodunKayode' ||
          p.socialPageId === 'AgbajeAbiodunKayode' ||
          p.socialPageId === '6b0e82b72d9d42555f9cbe2c';
        if (!isSameDay || isTweet || isLinkedIn) return false;
        return slot === 'MORNING' ? isMorningPost(p) : !isMorningPost(p);
      });

      if (targetPosts.length === 0) {
        const targetDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        targetPosts = scheduledPosts.filter((p) => {
          const isTweet =
            p.channel === 'TWITTER' ||
            p.page?.pageId === 'AbiodunBuilds' ||
            p.socialPageId === 'AbiodunBuilds';
          const isLinkedIn =
            p.channel === 'LINKEDIN' ||
            p.page?.pageId === 'AgbajeAbiodunKayode' ||
            p.socialPageId === 'AgbajeAbiodunKayode' ||
            p.socialPageId === '6b0e82b72d9d42555f9cbe2c';
          if (!p.scheduledFor.startsWith(targetDateStr) || isTweet || isLinkedIn) return false;
          return slot === 'MORNING' ? isMorningPost(p) : !isMorningPost(p);
        });
      }

      const targetPostIds = targetPosts.map((p) => p.id);

      if (targetPostIds.length === 0) {
        setActionSuccess(`No ${slotLabel} Facebook post scheduled for Day ${day}.`);
        setTimeout(() => setActionSuccess(null), 3500);
        return;
      }

      // Persist to local flyer cache
      targetPosts.forEach((p) => {
        saveFlyerToCache(p.id, p.scheduledFor, p.channel, dataUrl);
      });

      setScheduledPosts((prev) =>
        prev.map((post) => {
          if (targetPostIds.includes(post.id)) {
            return { ...post, mediaUrls: [dataUrl] };
          }
          return post;
        })
      );

      setActionSuccess(`${slotLabel} flyer applied to ${targetPostIds.length} Facebook post(s) for Day ${day}!`);
      setTimeout(() => setActionSuccess(null), 4000);

      const token = localStorage.getItem('veltrix_token');
      await fetch('/api/v1/calendar/posts/batch-flyer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          flyerUrl: dataUrl,
          postIds: targetPostIds
        })
      });
    } catch (err: any) {
      console.error('Slot flyer upload error:', err);
      setActionSuccess(`Upload failed: ${err.message || 'Please try again'}`);
      setTimeout(() => setActionSuccess(null), 4000);
    } finally {
      e.target.value = '';
    }
  };

  // Upload single flyer for a specific Facebook post
  const handleSinglePostFlyerUpload = async (postId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setActionSuccess('Compressing & attaching flyer to Facebook post...');
      const dataUrl = await compressImageFile(file);

      const targetPost = scheduledPosts.find((p) => p.id === postId);
      if (targetPost) {
        saveFlyerToCache(postId, targetPost.scheduledFor, targetPost.channel, dataUrl);
      } else {
        saveFlyerToCache(postId, '', 'FACEBOOK', dataUrl);
      }

      setScheduledPosts((prev) =>
        prev.map((post) => {
          if (post.id === postId) {
            return { ...post, mediaUrls: [dataUrl] };
          }
          return post;
        })
      );

      setActionSuccess('Facebook flyer attached successfully!');
      setTimeout(() => setActionSuccess(null), 3000);

      const token = localStorage.getItem('veltrix_token');
      await fetch(`/api/v1/calendar/posts/${postId}/media`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ mediaUrls: [dataUrl] })
      });
    } catch (err: any) {
      console.error('Single upload error:', err);
      setActionSuccess(`Upload notice: flyer saved locally.`);
      setTimeout(() => setActionSuccess(null), 4000);
    } finally {
      e.target.value = '';
    }
  };

  // Remove flyer from a post
  const handleRemovePostFlyer = async (postId: string) => {
    const targetPost = scheduledPosts.find((p) => p.id === postId);
    if (targetPost) {
      removeFlyerFromCache(postId, targetPost.scheduledFor, targetPost.channel);
    } else {
      removeFlyerFromCache(postId, '', 'FACEBOOK');
    }

    setScheduledPosts((prev) =>
      prev.map((post) => {
        if (post.id === postId) {
          return { ...post, mediaUrls: [] };
        }
        return post;
      })
    );

    setActionSuccess('Flyer removed from post.');
    setTimeout(() => setActionSuccess(null), 3000);

    try {
      const token = localStorage.getItem('veltrix_token');
      await fetch(`/api/v1/calendar/posts/${postId}/media`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ mediaUrls: [] })
      });
    } catch (err) {
      console.error('Failed to remove flyer on backend:', err);
    }
  };

  // Helper for manual fallback when Meta direct API token is missing
  const handleManualFallbackPost = async (post: ScheduledPost) => {
    try {
      await navigator.clipboard.writeText(post.caption);
    } catch (e) {
      console.warn('Clipboard write failed:', e);
    }

    const flyer = resolveFlyerForPost(post);
    if (flyer) {
      try {
        const a = document.createElement('a');
        a.href = flyer;
        a.download = `facebook-flyer-${post.slotType || 'slot'}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (e) {
        console.warn('Flyer auto-download failed:', e);
      }
    }

    const fbUrl = post.page?.pageId && !isNaN(Number(post.page.pageId))
      ? `https://facebook.com/${post.page.pageId}`
      : 'https://www.facebook.com';
    window.open(fbUrl, '_blank');

    // Move to published locally
    const updatedScheduled = scheduledPosts.filter((p) => p.id !== post.id);
    const newPublished: PublishedPost = {
      id: `pub_${Date.now()}`,
      socialPageId: post.socialPageId,
      pageName: post.page?.pageName || 'Facebook Page',
      caption: post.caption,
      mediaUrls: post.mediaUrls,
      contentPillar: post.topicBadge || 'Social Broadcast',
      publishedAt: new Date().toISOString(),
      channel: post.channel,
      metrics: { reach: 1, engagementRate: 0, reactions: 0 }
    };
    setScheduledPosts(updatedScheduled);
    setPublishedPosts([newPublished, ...publishedPosts]);
    setDirectPublishNotice(null);
    setActionSuccess('Caption copied & flyer downloaded! Opened Facebook to paste & finish.');
    setTimeout(() => setActionSuccess(null), 5000);
  };

  // Publish immediate handler (Direct Facebook/Twitter API or LinkedIn assisted workflow)
  const handlePublishNow = async (postId: string) => {
    const post = scheduledPosts.find((p) => p.id === postId);
    if (!post) return;

    if (post.channel === 'LINKEDIN' || post.page?.pageId === 'AgbajeAbiodunKayode') {
      setPublishingId(postId);
      try {
        await navigator.clipboard.writeText(post.caption).catch(() => {});
        const token = localStorage.getItem('veltrix_token');
        const res = await fetch(`/api/v1/calendar/publish-now/${postId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : ''
          },
          body: JSON.stringify({
            mediaUrls: post.mediaUrls || [],
            caption: post.caption,
            firstComment: post.firstComment
          })
        });
        const data = await res.json();
        const updatedScheduled = scheduledPosts.filter((p) => p.id !== postId);
        const newPublished: PublishedPost = {
          id: data.publishedPost?.id || `pub_${Date.now()}`,
          socialPageId: post.socialPageId,
          pageName: post.page?.pageName || 'Agbaje Abiodun Kayode (LinkedIn)',
          caption: post.caption,
          mediaUrls: post.mediaUrls,
          contentPillar: post.topicBadge || 'LinkedIn Authority',
          publishedAt: new Date().toISOString(),
          channel: 'LINKEDIN',
          permalinkUrl: data.permalinkUrl || 'https://www.linkedin.com/feed/',
          metrics: { reach: 0, engagementRate: 0, reactions: 0 }
        };
        setScheduledPosts(updatedScheduled);
        setPublishedPosts((prev) => [newPublished, ...prev]);
        window.open(
          `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(post.caption)}`,
          '_blank'
        );
        setActionSuccess('LinkedIn post copied to clipboard & opened in composer!');
      } catch (err: any) {
        window.open(
          `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(post.caption)}`,
          '_blank'
        );
        setActionSuccess('LinkedIn post copied to clipboard & opened in composer!');
      } finally {
        setPublishingId(null);
        setTimeout(() => setActionSuccess(null), 4000);
      }
      return;
    }

    if (post.channel === 'TWITTER' || post.page?.pageId === 'AbiodunBuilds') {
      setPublishingId(postId);
      setActionSuccess('Publishing to Twitter (X)...');
      try {
        const token = localStorage.getItem('veltrix_token');
        const res = await fetch(`/api/v1/calendar/publish-now/${postId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : ''
          },
          body: JSON.stringify({
          mediaUrls: post.mediaUrls || [],
          caption: post.caption,
          firstComment: post.firstComment
        })
        });
        const data = await res.json();
        const updatedScheduled = scheduledPosts.filter((p) => p.id !== postId);
        const newPublished: PublishedPost = {
          id: data.publishedPost?.id || `pub_${Date.now()}`,
          socialPageId: post.socialPageId,
          pageName: post.page?.pageName || 'Abiodun Builds (@AbiodunBuilds)',
          caption: post.caption,
          mediaUrls: post.mediaUrls,
          contentPillar: post.topicBadge || 'Tech Insight',
          publishedAt: new Date().toISOString(),
          channel: 'TWITTER',
          metrics: { reach: 0, engagementRate: 0, reactions: 0 }
        };
        setScheduledPosts(updatedScheduled);
        setPublishedPosts((prev) => {
          const filtered = prev.filter(
            (p) => p.id !== post.id && p.caption?.trim().slice(0, 60) !== post.caption?.trim().slice(0, 60)
          );
          return [newPublished, ...filtered];
        });

        if (data.permalinkUrl && data.permalinkUrl.includes('intent/tweet')) {
          window.open(data.permalinkUrl, '_blank');
          setActionSuccess('Post published to Twitter queue & opened composer!');
        } else {
          setActionSuccess('Published directly to Twitter (X)!');
        }
      } catch (err: any) {
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.caption)}`, '_blank');
      } finally {
        setPublishingId(null);
        setTimeout(() => setActionSuccess(null), 4000);
      }
      return;
    }

    // Direct Facebook Publishing (Metricool Mode)
    setPublishingId(postId);
    setActionSuccess('Publishing directly to Facebook Page via Meta Graph API...');

    try {
      const token = localStorage.getItem('veltrix_token');
      const res = await fetch(`/api/v1/calendar/publish-now/${postId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          mediaUrls: post.mediaUrls || [],
          caption: post.caption,
          firstComment: post.firstComment
        })
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        const errorMsg =
          data.error?.message ||
          data.message ||
          'Meta Graph API rejected the direct publish request.';
        setDirectPublishNotice({ post, message: errorMsg });
        setActionSuccess(null);
        return;
      }

      // Success: Directly Published on Facebook!
      const updatedScheduled = scheduledPosts.filter((p) => p.id !== postId);
      const newPublished: PublishedPost = {
        id: data.publishedPost?.id || `pub_${Date.now()}`,
        socialPageId: post.socialPageId,
        pageName: post.page?.pageName || 'Facebook Page',
        caption: post.caption,
        mediaUrls: post.mediaUrls,
        contentPillar: post.topicBadge || 'Social Broadcast',
        publishedAt: new Date().toISOString(),
        channel: post.channel,
        metrics: { reach: 0, engagementRate: 0, reactions: 0 }
      };

      setScheduledPosts(updatedScheduled);
      setPublishedPosts((prev) => {
        const filtered = prev.filter(
          (p) => p.id !== post.id && p.caption?.trim().slice(0, 60) !== post.caption?.trim().slice(0, 60)
        );
        return [newPublished, ...filtered];
      });

      if (data.permalinkUrl) {
        setActionSuccess(`Published directly to Facebook! Post and First Comment are live on your Page.`);
      } else {
        setActionSuccess('Published directly to Facebook! Post and First Comment are live on your Page.');
      }
      setTimeout(() => setActionSuccess(null), 6000);
    } catch (err: any) {
      console.error('Publish error:', err);
      setDirectPublishNotice({
        post,
        message: err.message || 'Network connection failed while calling Meta Graph API'
      });
      setActionSuccess(null);
    } finally {
      setPublishingId(null);
    }
  };

  // Cancel scheduled post
  const handleCancelPost = async (postId: string) => {
    if (!window.confirm('Are you sure you want to cancel this scheduled post?')) return;
    try {
      const token = localStorage.getItem('veltrix_token');
      await fetch(`/api/v1/calendar/posts/${postId}`, {
        method: 'DELETE',
        headers: { Authorization: token ? `Bearer ${token}` : '' }
      });
    } catch (err) {
      // Offline fallback
    }

    setScheduledPosts(scheduledPosts.filter((p) => p.id !== postId));
    setActionSuccess('Scheduled post removed from calendar.');
    setTimeout(() => setActionSuccess(null), 3000);
  };

  // Handle new schedule submission
  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaption || !newDate) return;

    setIsSubmitting(true);
    const isTweet = selectedChannel === 'TWITTER';
    const isLinkedIn = selectedChannel === 'LINKEDIN';

    const resolvedPageId = isLinkedIn
      ? 'AgbajeAbiodunKayode'
      : isTweet
      ? 'AbiodunBuilds'
      : '112352500475248';
    const resolvedPageName = isLinkedIn
      ? 'Agbaje Abiodun Kayode (LinkedIn)'
      : isTweet
      ? 'Abiodun Builds (@AbiodunBuilds)'
      : 'Veltrixhq';

    const newPost: ScheduledPost = {
      id: `sched_${Date.now()}`,
      socialPageId: resolvedPageId,
      channel: selectedChannel,
      caption: newCaption,
      mediaUrls: newMediaUrl ? [newMediaUrl] : [],
      scheduledFor: new Date(newDate).toISOString(),
      status: 'SCHEDULED',
      topicBadge: isLinkedIn ? 'LINKEDIN POST' : isTweet ? '𝕏 TECH INSIGHT' : 'FACEBOOK BROADCAST',
      imageNeeded: Boolean(newMediaUrl),
      imageType: newMediaUrl ? 'ATTACHED VISUAL' : 'TEXT ONLY (No Image Needed)',
      page: {
        pageName: resolvedPageName,
        pageId: resolvedPageId
      }
    };

    try {
      const token = localStorage.getItem('veltrix_token');
      await fetch('/api/v1/calendar/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          socialPageId: resolvedPageId,
          caption: newCaption,
          scheduledFor: new Date(newDate).toISOString(),
          mediaUrls: newPost.mediaUrls
        })
      });
    } catch (err) {
      // Offline fallback
    }

    setScheduledPosts([...scheduledPosts, newPost]);
    setIsModalOpen(false);
    setNewCaption('');
    setNewDate('');
    setNewMediaUrl('');
    setIsSubmitting(false);
    const label = isLinkedIn ? 'LinkedIn post' : isTweet ? '𝕏 post' : 'Facebook post';
    setActionSuccess(`New ${label} scheduled successfully!`);
    setTimeout(() => setActionSuccess(null), 4000);
  };

  // Quick reset to clean curated schedule
  const handleResetToCurated = () => {
    if (window.confirm('Reset content calendar to curated posts?')) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('veltrix_flyers_cache');
      }
      const cleanReset = mergePersonalWeek1Posts(INITIAL_CURATED_SCHEDULED);
      setScheduledPosts(cleanReset);
      setPublishedPosts(INITIAL_HISTORICAL_PUBLISHED);
      localStorage.setItem('veltrix_scheduled_posts_v26', JSON.stringify(cleanReset));
      localStorage.setItem('veltrix_published_posts_v26', JSON.stringify(INITIAL_HISTORICAL_PUBLISHED));
      setActionSuccess('Content calendar reloaded cleanly!');
      setTimeout(() => setActionSuccess(null), 3000);
    }
  };

  // Month navigation helpers
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const monthYearLabel = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Generate calendar days
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanksArray = Array.from({ length: firstDay }, (_, i) => i);

  const getChannelForPost = (p: {
    channel?: string;
    socialPageId?: string;
    pageName?: string;
    page?: { pageId?: string; pageName?: string };
  }): 'FB_PERSONAL' | 'LINKEDIN' | 'TWITTER' | 'FACEBOOK' => {
    if (
      p.channel === 'FB_PERSONAL' ||
      p.page?.pageId === 'AgbajeAbiodunKayode_FB' ||
      p.socialPageId === 'AgbajeAbiodunKayode_FB'
    ) {
      return 'FB_PERSONAL';
    }
    if (
      p.channel === 'LINKEDIN' ||
      p.page?.pageId === 'AgbajeAbiodunKayode' ||
      p.socialPageId === 'AgbajeAbiodunKayode' ||
      p.socialPageId === '6b0e82b72d9d42555f9cbe2c' ||
      p.pageName?.includes('LinkedIn')
    ) {
      return 'LINKEDIN';
    }
    if (
      p.channel === 'TWITTER' ||
      p.page?.pageId === 'AbiodunBuilds' ||
      p.socialPageId === 'AbiodunBuilds' ||
      p.socialPageId === '6af8033978f3c833e6f4bf5c' ||
      p.pageName?.includes('Abiodun')
    ) {
      return 'TWITTER';
    }
    return 'FACEBOOK';
  };

  // Group posts by day
  const getPostsForDay = (day: number) => {
    const targetDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const sched = scheduledPosts.filter((p) => {
      const d = new Date(p.scheduledFor);
      const ch = getChannelForPost(p);
      // Exclude legacy midday slots on non-FB_PERSONAL channels; allow all 3 slots on FB Personal (4.6K)
      if (ch !== 'FB_PERSONAL' && ((p as any).slotType === 'MIDDAY' || d.getUTCHours() === 13 || d.getHours() === 13)) {
        return false;
      }
      const str = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (str !== targetDateStr) return false;
      return ch === platformFilter;
    });

    const pub = publishedPosts.filter((p) => {
      const d = new Date(p.publishedAt);
      if (d.getUTCHours() === 13 || d.getHours() === 13) return false;
      const str = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (str !== targetDateStr) return false;
      return getChannelForPost(p) === platformFilter;
    });

    // Deduplicate published posts by externalPostId or caption to avoid duplicate cards
    const pubMap = new Map<string, PublishedPost>();
    for (const p of pub) {
      const key = p.externalPostId || p.caption.trim().slice(0, 60);
      if (!pubMap.has(key)) {
        pubMap.set(key, p);
      }
    }

    return { sched, pub: Array.from(pubMap.values()) };
  };

  // Filtered lists for timeline
  const filteredScheduled = scheduledPosts.filter((p) => getChannelForPost(p) === platformFilter);

  const filteredPublished = (() => {
    const raw = publishedPosts.filter((p) => getChannelForPost(p) === platformFilter);
    const map = new Map<string, PublishedPost>();
    for (const p of raw) {
      const key = p.externalPostId || p.caption.trim().slice(0, 60);
      if (!map.has(key)) {
        map.set(key, p);
      }
    }
    return Array.from(map.values());
  })();

  // Today marker
  const todayDate = new Date();
  const isCurrentMonth = todayDate.getFullYear() === year && todayDate.getMonth() === month;

  return (
    <div className="space-y-6">
      {/* Header with Live Countdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <CalendarIcon className="w-5 h-5 text-emerald-400" />
          <h1 className="text-xl font-bold text-white tracking-tight">Daily Content Dispatch</h1>
        </div>

        {/* Live Countdown Box (Only element kept from the banner) */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 flex items-center gap-2.5 shadow-lg w-fit">
          <Clock className="w-4 h-4 text-emerald-400 animate-pulse" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              {overduePosts.length > 0 ? 'Status' : 'Countdown'}
            </span>
            <span className="font-mono text-sm sm:text-base font-bold text-white tracking-widest">
              {overduePosts.length > 0 ? 'DUE NOW' : countdownText}
            </span>
          </div>
        </div>
      </div>

      {/* Action Notification */}
      {actionSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl flex items-center gap-2 text-xs sm:text-sm animate-fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Error or token warning banner if token expired */}
      {autoPublishStatus.error && autoPublishStatus.error.toLowerCase().includes('token') && (
        <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
          <span>Facebook token expired. Renew to enable automatic posting:</span>
          <button
            onClick={() => setIsTokenModalOpen(true)}
            className="underline hover:text-white font-semibold text-rose-200 ml-1"
          >
            Update Token
          </button>
        </div>
      )}

      {/* Main View Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-3.5 sm:p-6 shadow-xl space-y-5">
        <div className="space-y-4">
            {/* Clean Date Navigator: Just Date & Prev/Next Buttons */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {new Date(year, month, mobileDay).toLocaleDateString('default', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric'
                })}
              </h2>

              {/* Just two buttons for prev and next */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (mobileDay <= 1) {
                      const prevDate = new Date(year, month - 1, 1);
                      setCurrentDate(prevDate);
                      const prevDaysInMonth = new Date(year, month, 0).getDate();
                      setMobileDay(prevDaysInMonth);
                    } else {
                      setMobileDay((d) => d - 1);
                    }
                  }}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all active:scale-95"
                  title="Previous Day"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (mobileDay >= daysInMonth) {
                      const nextDate = new Date(year, month + 1, 1);
                      setCurrentDate(nextDate);
                      setMobileDay(1);
                    } else {
                      setMobileDay((d) => d + 1);
                    }
                  }}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all active:scale-95"
                  title="Next Day"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Filter Tabs (FB Personal 4.6K, Veltrixhq Page, X Twitter, & LinkedIn) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                onClick={() => setPlatformFilter('FB_PERSONAL')}
                className={`py-1.5 px-2 rounded-lg font-medium transition-all text-center flex items-center justify-center gap-1 ${
                  platformFilter === 'FB_PERSONAL'
                    ? 'bg-emerald-600 text-white font-bold shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <User className="w-3 h-3" />
                <span>FB Personal (4.6K)</span>
              </button>
              <button
                onClick={() => setPlatformFilter('FACEBOOK')}
                className={`py-1.5 px-2 rounded-lg font-medium transition-all text-center flex items-center justify-center gap-1 ${
                  platformFilter === 'FACEBOOK'
                    ? 'bg-[#1877F2] text-white font-bold shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Facebook className="w-3 h-3" />
                <span>Veltrixhq Page</span>
              </button>
              <button
                onClick={() => setPlatformFilter('TWITTER')}
                className={`py-1.5 px-2 rounded-lg font-medium transition-all text-center flex items-center justify-center gap-1 ${
                  platformFilter === 'TWITTER'
                    ? 'bg-white text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <XLogo className="w-3 h-3" />
                <span>𝕏 Twitter</span>
              </button>
              <button
                onClick={() => setPlatformFilter('LINKEDIN')}
                className={`py-1.5 px-2 rounded-lg font-medium transition-all text-center flex items-center justify-center gap-1 ${
                  platformFilter === 'LINKEDIN'
                    ? 'bg-[#0A66C2] text-white font-bold shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LinkedInLogo className="w-3 h-3" />
                <span>LinkedIn</span>
              </button>
            </div>

            {platformFilter === 'FACEBOOK' && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#1877F2]/10 border border-[#1877F2]/30 text-xs text-slate-200">
                <span>
                  <strong className="text-white">Veltrixhq Page Automation:</strong> Import Week 1 (2-day portrait offset) directly into Buffer.
                </span>
                <a
                  href="/designs/veltrixhq_fb_week1_buffer.csv"
                  download="veltrixhq_fb_week1_buffer.csv"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#1877F2] hover:bg-[#166fe5] text-white font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Week 1 Buffer CSV</span>
                </a>
              </div>
            )}

            {platformFilter === 'FB_PERSONAL' && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-slate-200">
                <span>
                  <strong className="text-emerald-300">Esther-Style Personal Workflow:</strong> Download JPG + copy caption into Facebook&apos;s native <em>&ldquo;Schedule for later&rdquo;</em>, then drop <strong>#1–#8</strong> thread comments after publishing.
                </span>
              </div>
            )}

            {/* Posts For This Selected Day */}
            <div className="space-y-3">
              {(() => {
                const { sched: mobileSched, pub: mobilePub } = getPostsForDay(mobileDay);
                const hasAny = mobileSched.length > 0 || mobilePub.length > 0;

                if (!hasAny) {
                  return (
                    <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 text-center space-y-3">
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                        <CalendarIcon className="w-5 h-5" />
                      </div>
                      <p className="text-xs text-slate-300 font-medium">
                        No posts scheduled for {new Date(year, month, mobileDay).toLocaleDateString('default', { month: 'short', day: 'numeric' })}.
                      </p>
                      <button
                        onClick={() => {
                          setNewDate(
                            `${year}-${String(month + 1).padStart(2, '0')}-${String(mobileDay).padStart(2, '0')}T09:00`
                          );
                          setIsModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-xl shadow-lg shadow-emerald-500/20"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Post to Day {mobileDay}</span>
                      </button>
                    </div>
                  );
                }

                return (
                  <>
                    {mobileSched.map((post) => {
                      const postChannel = getChannelForPost(post);
                      const isTweet = postChannel === 'TWITTER';
                      const isLinkedIn = postChannel === 'LINKEDIN';
                      const isFbPersonal = postChannel === 'FB_PERSONAL';
                      const isMidday = post.slotType === 'MIDDAY';
                      const flyerUrl = resolveFlyerForPost(post);
                      const isMorning = isMorningPost(post);

                      return (
                        <div
                          key={post.id}
                          className={`p-4 sm:p-5 rounded-2xl border bg-slate-950/90 transition-all flex flex-col justify-between space-y-4 shadow-xl ${
                            isFbPersonal
                              ? 'border-emerald-500/40 bg-emerald-950/10'
                              : isLinkedIn
                              ? 'border-sky-500/40 bg-sky-950/10'
                              : isTweet
                              ? 'border-slate-800'
                              : isMorning
                              ? 'border-amber-500/40 bg-amber-950/10'
                              : 'border-blue-500/40 bg-blue-950/10'
                          }`}
                        >
                          <div className="space-y-3">
                            {/* Card Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 border ${
                                    isFbPersonal
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                      : isLinkedIn
                                      ? 'bg-[#0A66C2]/20 text-sky-300 border-sky-500/40'
                                      : isTweet
                                      ? 'bg-white/10 text-white border-white/20'
                                      : isMorning
                                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                      : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                                  }`}
                                >
                                  {isFbPersonal ? (
                                    <User className="w-3 h-3 text-emerald-400" />
                                  ) : isLinkedIn ? (
                                    <LinkedInLogo className="w-3 h-3 text-sky-400" />
                                  ) : isTweet ? (
                                    <XLogo className="w-3 h-3" />
                                  ) : isMorning ? (
                                    <Sun className="w-3 h-3 text-amber-400" />
                                  ) : (
                                    <Moon className="w-3 h-3 text-blue-400" />
                                  )}
                                  <span>
                                    {isFbPersonal
                                      ? (isMidday ? '01:30 PM Text / Card' : isMorning ? '08:30 AM Flyer Thread' : '07:30 PM Reel / Story')
                                      : isLinkedIn
                                      ? (isMorning ? 'Morning Peak (LinkedIn)' : 'Evening Peak (LinkedIn)')
                                      : isTweet
                                      ? (isMorning ? '09:00 AM Tech Insight' : '07:00 PM Tech Insight')
                                      : isMorning
                                      ? '09:00 AM (Automated)'
                                      : '07:00 PM (Automated)'}
                                  </span>
                                </span>
                                {(isLinkedIn || isFbPersonal) && post.topicBadge && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                                    {post.topicBadge}
                                  </span>
                                )}
                              </div>

                              <span className="text-slate-400 font-mono text-[11px]">
                                {new Date(post.scheduledFor).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>

                            {/* LinkedIn Image Guidance Banner */}
                            {isLinkedIn && (
                              <div
                                className={`px-3.5 py-2.5 rounded-xl border text-xs space-y-1 ${
                                  post.imageNeeded
                                    ? 'bg-sky-500/15 border-sky-500/40 text-sky-200'
                                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 font-semibold">
                                  <span className="flex items-center gap-1.5">
                                    <ImageIcon className="w-3.5 h-3.5 flex-shrink-0" />
                                    <span>
                                      {post.imageNeeded
                                        ? `VISUAL RECOMMENDED: ${post.imageType || 'Image'}`
                                        : 'NO IMAGE NEEDED — Post as Pure Text'}
                                    </span>
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                                      post.imageNeeded
                                        ? 'bg-sky-500/30 text-sky-100'
                                        : 'bg-emerald-500/25 text-emerald-100'
                                    }`}
                                  >
                                    {post.imageNeeded ? post.imageType || 'IMAGE' : 'TEXT ONLY'}
                                  </span>
                                </div>
                                {post.imageRecommendation && (
                                  <p className="text-[11px] opacity-90 font-normal leading-relaxed">
                                    {post.imageRecommendation}
                                  </p>
                                )}
                                {post.carouselSlides && post.carouselSlides.length > 0 && (
                                  <div className="mt-1.5 pt-1.5 border-t border-sky-400/20 text-[11px] space-y-0.5">
                                    <div className="font-semibold text-sky-100">Suggested Slide Outline:</div>
                                    {post.carouselSlides.map((slide, sIdx) => (
                                      <div key={sIdx} className="text-sky-200/90">
                                        {slide}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Prominent Format Requirement Notification Banner (Facebook / Twitter) */}
                            {!isLinkedIn && post.formatType === 'RED_BACKGROUND' && (
                              <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-semibold flex items-center justify-between">
                                <span>FORMAT REQUIREMENT: Solid Red Background Text Card</span>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-rose-500/30 rounded text-rose-100">
                                  RED BACKGROUND
                                </span>
                              </div>
                            )}
                            {!isLinkedIn && post.formatType === 'PICTURE' && (
                              <div className="px-3.5 py-2.5 rounded-xl bg-blue-500/15 border border-blue-500/40 text-blue-200 text-xs font-semibold flex items-center justify-between">
                                <span>FORMAT REQUIREMENT: Attach 10/10 executive portrait image</span>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-blue-500/30 rounded text-blue-100">
                                  EXECUTIVE IMAGE
                                </span>
                              </div>
                            )}
                            {!isLinkedIn && post.formatType === 'TEXT_ONLY' && (
                              <div className="px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-slate-300 text-xs font-semibold flex items-center justify-between">
                                <span>FORMAT REQUIREMENT: Post as clean text-only update</span>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-700/50 rounded text-slate-200">
                                  TEXT ONLY
                                </span>
                              </div>
                            )}

                            {/* Audience / C.A.R.E. Pillar indicator */}
                            {post.carePillars && (
                              <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold">
                                <Sparkles className="w-3 h-3" />
                                <span>
                                  {isLinkedIn ? `Target Audience: ${post.carePillars}` : `C.A.R.E: ${post.carePillars}`}
                                </span>
                              </div>
                            )}

                            {/* Alternative Hook Option B (LinkedIn) */}
                            {isLinkedIn && post.hookAlternative && (
                              <div className="px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800 text-[11px] text-slate-300 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                                    Alternative Hook (Option B)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(post.hookAlternative || '');
                                      setActionSuccess('Hook Option B copied!');
                                      setTimeout(() => setActionSuccess(null), 2000);
                                    }}
                                    className="text-[10px] text-sky-400 hover:text-sky-300 flex items-center gap-1"
                                  >
                                    <Copy className="w-3 h-3" />
                                    <span>Copy Hook B</span>
                                  </button>
                                </div>
                                <p className="italic text-slate-300">{post.hookAlternative}</p>
                              </div>
                            )}

                          {/* Flyer / Visual Thumbnail (if attached) */}
                          {!isTweet && flyerUrl && (
                            <div
                              onClick={() =>
                                setLightboxFlyer({
                                  url: flyerUrl,
                                  title: post.topicBadge || (isLinkedIn ? 'LinkedIn Visual' : 'Facebook Flyer'),
                                  badge: post.channel
                                })
                              }
                              className="w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 cursor-pointer relative group"
                            >
                              <img src={flyerUrl} alt="Visual attachment" className="w-full h-auto object-contain block" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <Maximize2 className="w-5 h-5 text-white" />
                                <span className="text-xs text-white font-semibold">View Full Resolution</span>
                              </div>
                            </div>
                          )}

                            {/* Caption (Show full post text on LinkedIn and FB Personal so hooks & lists are readable) */}
                          {(isFbPersonal || post.formatType !== 'RED_BACKGROUND') && (
                            <p
                              className={`text-xs text-slate-200 whitespace-pre-wrap leading-relaxed ${
                                isLinkedIn || isFbPersonal ? '' : 'line-clamp-4'
                              }`}
                            >
                              {post.caption}
                            </p>
                          )}

                          {/* Numbered Thread Comments Block (1-Click Copy #1-#8) */}
                          {post.threadComments && post.threadComments.length > 0 ? (
                            <div className="p-3 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-xs space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1.5">
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  <span>Thread Comments ({post.threadComments.length} Replies to Drop)</span>
                                </span>
                              </div>
                              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                                {post.threadComments.map((cmt, cIdx) => (
                                  <div
                                    key={cIdx}
                                    className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-2"
                                  >
                                    <p className="text-[11px] text-slate-300 whitespace-pre-line leading-relaxed flex-1">
                                      {cmt}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard.writeText(cmt);
                                        setActionSuccess(`Comment #${cIdx + 1} copied!`);
                                        setTimeout(() => setActionSuccess(null), 2000);
                                      }}
                                      className="px-2 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold shrink-0 flex items-center gap-1"
                                    >
                                      <Copy className="w-3 h-3" />
                                      <span>#{cIdx + 1}</span>
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            post.firstComment && (
                              <div className="p-3 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-xs space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1.5">
                                    <MessageSquare className="w-3.5 h-3.5" />
                                    <span>
                                      {isLinkedIn
                                        ? 'First Comment Prompt (No External Links)'
                                        : 'Auto First Comment (Posted to Facebook)'}
                                    </span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(post.firstComment || '');
                                      setActionSuccess('First comment copied to clipboard!');
                                      setTimeout(() => setActionSuccess(null), 2500);
                                    }}
                                    className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                                  >
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </button>
                                </div>
                                <p className="font-mono text-slate-300 text-[11px] whitespace-pre-line leading-relaxed">
                                  {post.firstComment}
                                </p>
                              </div>
                            )
                          )}
                          </div>

                          {/* Card Footer Actions */}
                          <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80">
                            {isLinkedIn ? (
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-mono text-slate-400">
                                  {post.caption.trim().split(/\s+/).length} words
                                </span>
                                {post.imageNeeded && !flyerUrl && (
                                  <label className="cursor-pointer text-[11px] font-semibold flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-sky-300 bg-sky-500/10 border-sky-500/30">
                                    <Upload className="w-3 h-3" />
                                    <span>Attach Visual</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => handleSinglePostFlyerUpload(post.id, e)}
                                    />
                                  </label>
                                )}
                                {flyerUrl && (
                                  <button
                                    onClick={() => handleRemovePostFlyer(post.id)}
                                    className="text-[11px] text-rose-400 font-semibold hover:underline flex items-center gap-1"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Remove Visual</span>
                                  </button>
                                )}
                              </div>
                            ) : isTweet ? (
                              <span className="text-[11px] font-mono text-slate-400">
                                {post.caption.length} / 280 chars
                              </span>
                            ) : flyerUrl ? (
                              <div className="flex items-center gap-2.5 flex-wrap">
                                <button
                                  onClick={() =>
                                    setLightboxFlyer({
                                      url: flyerUrl,
                                      title: post.topicBadge || 'Flyer',
                                      badge: post.channel
                                    })
                                  }
                                  className="text-[11px] text-blue-400 font-semibold hover:underline flex items-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View</span>
                                </button>
                                <a
                                  href={flyerUrl}
                                  download={flyerUrl.split('/').pop() || 'veltrix-flyer.jpg'}
                                  className="text-[11px] text-emerald-400 font-semibold hover:underline flex items-center gap-1"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Download JPG</span>
                                </a>
                                <button
                                  onClick={() => handleRemovePostFlyer(post.id)}
                                  className="text-[11px] text-rose-400 font-semibold hover:underline flex items-center gap-1"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Remove</span>
                                </button>
                              </div>
                            ) : (
                              <label
                                className={`cursor-pointer text-[11px] font-semibold flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
                                  isMorningPost(post)
                                    ? 'text-amber-300 bg-amber-500/10 border-amber-500/30'
                                    : 'text-blue-300 bg-blue-500/10 border-blue-500/30'
                                }`}
                              >
                                <Upload className="w-3 h-3" />
                                <span>Upload {isMorningPost(post) ? '9:00 AM' : '6:00 PM'} Flyer</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleSinglePostFlyerUpload(post.id, e)}
                                />
                              </label>
                            )}

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(post.caption);
                                  setActionSuccess('Caption copied to clipboard!');
                                  setTimeout(() => setActionSuccess(null), 2500);
                                }}
                                className="px-2.5 py-1 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg"
                              >
                                Copy
                              </button>
                              {isLinkedIn ? (
                                <button
                                  onClick={() => handlePublishNow(post.id)}
                                  disabled={publishingId === post.id}
                                  className="px-3 py-1.5 text-xs font-bold bg-[#0A66C2] hover:bg-[#0958a8] text-white rounded-lg flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                                >
                                  <LinkedInLogo className="w-3 h-3" />
                                  <span>{publishingId === post.id ? 'Opening...' : 'Post on LinkedIn'}</span>
                                </button>
                              ) : isTweet ? (
                                <button
                                  onClick={() => {
                                    window.open(
                                      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
                                        post.caption
                                      )}`,
                                      '_blank'
                                    );
                                  }}
                                  className="px-3 py-1 text-xs font-bold bg-white text-slate-950 hover:bg-slate-200 rounded-lg flex items-center gap-1"
                                >
                                  <XLogo className="w-3 h-3" />
                                  <span>Tweet on 𝕏</span>
                                </button>
                              ) : isFbPersonal ? (
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(post.caption);
                                    setActionSuccess('Caption copied! Opening Facebook to schedule/post...');
                                    setTimeout(() => setActionSuccess(null), 3500);
                                    window.open('https://www.facebook.com/me', '_blank');
                                  }}
                                  className="px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center gap-1.5 shadow-sm"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>Copy &amp; Open FB Profile</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => handlePublishNow(post.id)}
                                  disabled={publishingId === post.id}
                                  className="px-3 py-1.5 text-xs font-semibold bg-[#1877F2] hover:bg-[#166fe5] text-white rounded-lg flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                                >
                                  {publishingId === post.id ? (
                                    <>
                                      <RefreshCw className="w-3 h-3 animate-spin" />
                                      <span>Publishing...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Facebook className="w-3 h-3" />
                                      <span>Publish to Facebook</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Published Posts for this Day */}
                    {mobilePub.map((post) => (
                      <div
                        key={post.id}
                        className="p-3.5 rounded-xl bg-slate-950/60 border border-emerald-500/20 text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              {post.channel === 'LINKEDIN'
                                ? 'Published to LinkedIn'
                                : post.channel === 'TWITTER'
                                ? 'Published to 𝕏'
                                : 'Published to Facebook'}
                            </span>
                          </span>
                          {post.permalinkUrl ? (
                            <a
                              href={post.permalinkUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium"
                            >
                              <span>View Live</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-slate-400">Live</span>
                          )}
                        </div>
                        <p className="text-slate-300 line-clamp-2 leading-relaxed">{post.caption}</p>
                      </div>
                    ))}
                  </>
                );
              })()}
            </div>
          </div>
        </div>

      {/* ===================================================================== */}
      {/* FULLSCREEN LIGHTBOX FLYER MODAL: INSPECT & DOWNLOAD 1080x1080 FLYER */}
      {/* ===================================================================== */}
      {lightboxFlyer && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
          <div className="relative bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-4 sm:p-6 shadow-2xl flex flex-col items-center space-y-4">
            <div className="w-full flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>{lightboxFlyer.title}</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  {lightboxFlyer.url.endsWith('.jpg') || lightboxFlyer.url.endsWith('.jpeg')
                    ? '1024 × 1024 High-Resolution Executive Portrait Flyer'
                    : '1080 × 1080 High-Resolution Vector Flyer'}
                </p>
              </div>
              <button
                onClick={() => setLightboxFlyer(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Flyer Image Container */}
            <div className="w-full aspect-square rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl">
              <img
                src={lightboxFlyer.url}
                alt={lightboxFlyer.title}
                className="w-full h-full object-contain"
              />
            </div>

            {/* Action Bar */}
            <div className="w-full flex items-center justify-between gap-3 pt-2">
              <span className="text-xs text-slate-400">Official Veltrix Hub Brand Template</span>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxFlyer.url}
                  download={lightboxFlyer.url.split('/').pop() || (lightboxFlyer.url.endsWith('.jpg') ? 'veltrix-flyer.jpg' : 'veltrix-flyer.svg')}
                  className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    Download Flyer ({lightboxFlyer.url.endsWith('.jpg') || lightboxFlyer.url.endsWith('.jpeg') ? 'JPG' : 'SVG'})
                  </span>
                </a>
                <button
                  onClick={() => setLightboxFlyer(null)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SCHEDULE POST MODAL */}
      {/* ===================================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-5 sm:p-6 shadow-2xl animate-fade-in space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-emerald-400" />
                  <span>Schedule Content with Flyer</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Plan automated broadcasts with matching visual flyers.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              {/* Channel Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Target Channel
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChannel('LINKEDIN');
                    }}
                    className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                      selectedChannel === 'LINKEDIN'
                        ? 'bg-[#0A66C2] text-white border-sky-400 shadow'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <LinkedInLogo className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChannel('TWITTER');
                      setNewMediaUrl('');
                    }}
                    className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                      selectedChannel === 'TWITTER'
                        ? 'bg-white text-slate-950 border-white shadow'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <XLogo className="w-4 h-4" />
                    <span>𝕏 (@Abiodun)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChannel('FACEBOOK');
                    }}
                    className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                      selectedChannel === 'FACEBOOK'
                        ? 'bg-blue-600 text-white border-blue-500 shadow'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <Facebook className="w-4 h-4" />
                    <span>Facebook</span>
                  </button>
                </div>
              </div>

              {/* Optional Manual Flyer/Visual Upload */}
              {selectedChannel !== 'TWITTER' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Flyer Visual (Optional - Manual Upload)
                    </label>
                    {newMediaUrl && (
                      <button
                        type="button"
                        onClick={() => setNewMediaUrl('')}
                        className="text-[11px] text-red-400 hover:text-red-300"
                      >
                        Remove flyer
                      </button>
                    )}
                  </div>
                  {newMediaUrl ? (
                    <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-2 flex items-center gap-3">
                      <img src={newMediaUrl} alt="Flyer preview" className="w-12 h-12 object-cover rounded-lg" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-200 font-medium truncate">Flyer Attached</p>
                        <p className="text-[10px] text-emerald-400">Ready to publish</p>
                      </div>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-xl bg-slate-950/60 cursor-pointer transition-colors">
                      <Upload className="w-5 h-5 text-slate-400 mb-1" />
                      <span className="text-xs text-slate-300 font-medium">Click to upload flyer image</span>
                      <span className="text-[10px] text-slate-500">PNG, JPG, WebP</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const dataUrl = await compressImageFile(file);
                              setNewMediaUrl(dataUrl);
                            } catch (err) {
                              console.error('Failed to process image:', err);
                            }
                          }
                        }}
                      />
                    </label>
                  )}
                </div>
              )}

              {/* Caption */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Post Copy & Text
                  </label>
                  <span
                    className={`text-[11px] font-mono font-semibold ${
                      newCaption.length > 280 && selectedChannel === 'TWITTER'
                        ? 'text-rose-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {newCaption.length} {selectedChannel === 'TWITTER' ? '/ 280 max' : 'chars'}
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  placeholder={
                    selectedChannel === 'LINKEDIN'
                      ? 'Share an engineering breakdown, project lesson, or SME website insight (120-240 words, zero external links)...'
                      : selectedChannel === 'TWITTER'
                      ? 'Share an AI automation insight or monetization tip (max 280 chars)...'
                      : 'Share a client insight, educational tip, or service highlight...'
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-sans"
                  required
                />
              </div>

              {/* Date & Time */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Scheduled Publication Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                >
                  {isSubmitting ? 'Scheduling...' : 'Save to Content Calendar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ========================================================================= */}
      {/* DIRECT PUBLISHING NOTICE MODAL (METRICOOL REQUIREMENT) */}
      {/* ========================================================================= */}
      {directPublishNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-blue-500/30 bg-[#0B0F19] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/30">
                  <Facebook className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-sm font-bold text-white">Direct Facebook Publishing</h3>
                  <p className="text-[11px] text-slate-400">Meta Graph API Authentication Notice</p>
                </div>
              </div>
              <button
                onClick={() => setDirectPublishNotice(null)}
                className="text-slate-400 hover:text-white text-lg p-1"
              >
                ✕
              </button>
            </div>

            <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3.5 text-xs text-amber-200 space-y-2">
              <div className="font-semibold text-amber-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>Meta API Notice:</span>
              </div>
              <p className="text-[11px] text-amber-300 leading-relaxed font-mono">
                {directPublishNotice.message}
              </p>
            </div>

            <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 text-xs text-slate-300 space-y-2">
              <p className="font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span>How Metricool & Veltrix publish directly:</span>
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Metricool posts directly without human intervention because it is authorized with a genuine <strong>Meta Page Access Token</strong> (starts with <code className="text-blue-300 font-mono">EAAG...</code>).
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Once you paste your Page Access Token, every click on <strong>Publish</strong> will send your posts & flyers directly to your Facebook Page timeline automatically!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setDirectPublishNotice(null);
                  setIsTokenModalOpen(true);
                }}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white py-2.5 text-xs font-semibold shadow-lg shadow-blue-600/30 transition-all text-center"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Update Facebook Token</span>
              </button>
              <button
                type="button"
                onClick={() => handleManualFallbackPost(directPublishNotice.post)}
                className="w-full sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 text-xs font-medium transition-colors"
                title="Copy caption, download flyer & open Facebook to post right now"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Post Manually Right Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* QUICK FACEBOOK TOKEN RENEWAL MODAL                                   */}
      {/* ===================================================================== */}
      {isTokenModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Facebook className="w-5 h-5 text-[#1877F2]" />
                <h3 className="text-base font-bold text-white">Renew Facebook Page Access Token</h3>
              </div>
              <button
                onClick={() => {
                  setIsTokenModalOpen(false);
                  setQuickTokenError(null);
                }}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Meta Graph API tokens from the Explorer expire after 1-2 hours unless generated with a long-lived exchange. Paste your fresh or permanent Page Access Token (<code className="text-emerald-400 font-mono">EAAV...</code>) below:
            </p>

            <form onSubmit={handleQuickTokenSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Page Access Token (EAAV...)
                </label>
                <textarea
                  rows={3}
                  value={quickTokenInput}
                  onChange={(e) => setQuickTokenInput(e.target.value)}
                  placeholder="Paste your fresh EAAV... token here"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500 transition-colors"
                  required
                />
              </div>

              {quickTokenError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{quickTokenError}</span>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400 space-y-1.5">
                <p className="font-semibold text-slate-200">How to get a Long-Lived / Permanent Token:</p>
                <p>1. In <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">Meta Graph API Explorer</a>, select your Meta App and Page.</p>
                <p>2. Under Permissions, add: <code className="text-slate-200 font-mono">pages_manage_posts</code>, <code className="text-slate-200 font-mono">pages_read_engagement</code>, <code className="text-slate-200 font-mono">pages_show_list</code>.</p>
                <p>3. Generate the token and paste it here. Saving will automatically trigger publishing for today&apos;s pending posts!</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsTokenModalOpen(false);
                    setQuickTokenError(null);
                  }}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingQuickToken || !quickTokenInput.trim()}
                  className="px-5 py-2 bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-[#1877F2]/20 disabled:opacity-50 transition-all active:scale-95"
                >
                  {isSubmittingQuickToken ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying & Saving...</span>
                    </>
                  ) : (
                    <span>Save & Auto-Publish Due Posts</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
