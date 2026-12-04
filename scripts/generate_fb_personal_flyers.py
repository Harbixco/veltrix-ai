"""Batch-generate rotated bold black-box Facebook flyers for Veltrix Hub."""

import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORTRAIT_DIR = os.path.join(BASE_DIR, "apps", "web", "public", "designs", "portraits")
OUT_PERSONAL_DIR = os.path.join(BASE_DIR, "apps", "web", "public", "designs", "fb_personal_week1")
OUT_PAGE_DIR = os.path.join(BASE_DIR, "apps", "web", "public", "designs", "veltrixhq_week1")
LOGO_PATH = os.path.join(BASE_DIR, "apps", "web", "public", "designs", "veltrix-logo-circle.png")

FONT_BLACK = r"C:\Windows\Fonts\seguibl.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"

PORTRAITS = {
    "studio": {"file": "studio_suit.webp", "size": (1024, 1024), "badge": False, "bias": 0.0},
    "navy": {"file": "navy_suit.jpg", "size": (1080, 1350), "badge": True, "bias": 0.05},
    "office": {"file": "office_shirt.jpg", "size": (1080, 1350), "badge": True, "bias": 0.04},
    "crewneck": {"file": "crewneck.jpg", "size": (1080, 1350), "badge": True, "bias": 0.05},
}

ROTATION_ORDER = ["studio", "navy", "office", "crewneck"]

WEEK1_PERSONAL = [
    {
        "day": 1,
        "date": "2026-12-04",
        "filename": "day01-dec04-trust-pillars.jpg",
        "lines": ["What makes customers", "trust one business", "website over another?"],
        "subline": "3 credibility pillars:",
    },
    {
        "day": 2,
        "date": "2026-12-05",
        "filename": "day02-dec05-how-much-disappear.jpg",
        "lines": ["Customers ask", "‘How much?’", "and disappear."],
        "subline": "Here are a few possible reasons:",
    },
    {
        "day": 3,
        "date": "2026-12-06",
        "filename": "day03-dec06-losing-buyers.jpg",
        "lines": ["3 signs your website", "is losing buyers before", "they ever message"],
        "subline": "Run this 60-second check:",
    },
    {
        "day": 4,
        "date": "2026-12-07",
        "filename": "day04-dec07-whatsapp-mistakes.jpg",
        "lines": ["5 WhatsApp mistakes", "that turn warm buyers", "away silently"],
        "subline": "Fix these before running ads:",
    },
    {
        "day": 5,
        "date": "2026-12-08",
        "filename": "day05-dec08-website-sells-faster.jpg",
        "lines": ["Why a sharp website", "closes clients faster", "than typing DMs"],
        "subline": "What serious buyers expect:",
    },
    {
        "day": 6,
        "date": "2026-12-09",
        "filename": "day06-dec09-leave-in-10-seconds.jpg",
        "lines": ["Visitors open your", "site and leave in", "under 10 seconds."],
        "subline": "Check these 4 leaks:",
    },
    {
        "day": 7,
        "date": "2026-12-10",
        "filename": "day07-dec10-stop-messy-pdfs.jpg",
        "lines": ["Stop sending clients", "to slow PDF menus", "and random links."],
        "subline": "How top brands present offers:",
    },
]

WEEK1_PAGE_TOPICS = [
    {
        "day": 1,
        "date": "2026-12-04",
        "filename": "page-day01-dec04-no-website-cost.jpg",
        "lines": ["Running a business", "without a website", "costs you trust."],
        "subline": "How Veltrix Hub builds authority:",
    },
    {
        "day": 2,
        "date": "2026-12-05",
        "filename": "page-day02-dec05-mobile-speed.jpg",
        "lines": ["Slow pages kill", "90% of mobile", "ad clicks."],
        "subline": "3 speed fixes we ship:",
    },
    {
        "day": 3,
        "date": "2026-12-06",
        "filename": "page-day03-dec06-law-clinic-trust.jpg",
        "lines": ["Why top firms &", "clinics win retainers", "online first"],
        "subline": "Inside our new /law-firm template:",
    },
    {
        "day": 4,
        "date": "2026-12-07",
        "filename": "page-day04-dec07-whatsapp-flow.jpg",
        "lines": ["Turn WhatsApp chats", "into structured", "booked clients."],
        "subline": "How smart forms filter serious leads:",
    },
    {
        "day": 5,
        "date": "2026-12-08",
        "filename": "page-day05-dec08-google-visibility.jpg",
        "lines": ["When locals search", "your service on", "Google today..."],
        "subline": "Make sure they find YOU first:",
    },
    {
        "day": 6,
        "date": "2026-12-09",
        "filename": "page-day06-dec09-store-checkout.jpg",
        "lines": ["DM-only stores lose", "midnight impulse", "buyers daily."],
        "subline": "Launch an automated storefront:",
    },
    {
        "day": 7,
        "date": "2026-12-10",
        "filename": "page-day07-dec10-preview-before-pay.jpg",
        "lines": ["See your business", "website configured", "before you launch."],
        "subline": "Explore 18+ live industry previews:",
    },
]


def build_logo_badge(logo_path: str) -> Image.Image:
    logo_raw = Image.open(logo_path).convert("RGBA")
    cropped = logo_raw.crop(logo_raw.getbbox())
    cw, ch = cropped.size
    side = max(cw, ch)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    mask = Image.new("L", (side, side), 0)
    pad = int(side * 0.018)
    ImageDraw.Draw(mask).ellipse((pad, pad, side - pad, side - pad), fill=255)
    canvas.paste(Image.new("RGBA", (side, side), (255, 255, 255, 255)), (0, 0), mask)
    canvas.alpha_composite(cropped, ((side - cw) // 2, (side - ch) // 2))
    return canvas


def fit_frame(im: Image.Image, target_w: int, target_h: int, top_bias: float) -> Image.Image:
    sw, sh = im.size
    scale = max(target_w / sw, target_h / sh)
    nw, nh = round(sw * scale), round(sh * scale)
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = max(0, (nw - target_w) // 2)
    top = round(max(0, nh - target_h) * top_bias)
    return resized.crop((left, top, left + target_w, top + target_h))


def fit_font(draw: ImageDraw.ImageDraw, lines: list[str], font_path: str, max_w: int, start_sz: int, min_sz: int = 28) -> ImageFont.FreeTypeFont:
    sz = start_sz
    while sz > min_sz:
        font = ImageFont.truetype(font_path, sz)
        if all(draw.textlength(line, font=font) <= max_w for line in lines):
            return font
        sz -= 2
    return ImageFont.truetype(font_path, min_sz)


def render_flyer(portrait_key: str, badge_img: Image.Image, lines: list[str], subline: str, out_path: str) -> None:
    cfg = PORTRAITS[portrait_key]
    W, H = cfg["size"]
    src_path = os.path.join(PORTRAIT_DIR, cfg["file"])
    base = fit_frame(Image.open(src_path).convert("RGBA"), W, H, cfg["bias"])

    if cfg["badge"]:
        badge_sz = round(W * 0.175)
        mx = round(W * 0.038)
        my = round(H * 0.032)
        resized_badge = badge_img.resize((badge_sz, badge_sz), Image.Resampling.LANCZOS)
        shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        shadow.paste(Image.new("RGBA", (badge_sz, badge_sz), (0, 0, 0, 42)), (mx, my + 2), resized_badge.split()[3])
        shadow = shadow.filter(ImageFilter.GaussianBlur(radius=5))
        base = Image.alpha_composite(base, shadow)
        base.alpha_composite(resized_badge, (mx, my))

    draw = ImageDraw.Draw(base)
    bx1 = round(W * 0.032)
    bx2 = W - bx1
    by2 = round(H * 0.966)
    by1 = round(H * (0.595 if W == H else 0.625))
    radius = round(W * 0.038)

    BLACK = (0, 0, 0, 255)
    WHITE = (255, 255, 255, 255)
    draw.rounded_rectangle([bx1, by1, bx2, by2], radius=radius, fill=BLACK)

    box_w = bx2 - bx1
    box_h = by2 - by1
    max_text_w = box_w - round(W * 0.085)

    f_head = fit_font(draw, lines, FONT_BLACK, max_text_w, start_sz=86 if W == H else 88)
    f_sub = fit_font(draw, [subline], FONT_BOLD, max_text_w, start_sz=46 if W == H else 48)

    head_lh = round(f_head.size * 1.10)
    sub_h = round(f_sub.size * 1.15)
    sub_gap = round(f_head.size * 0.24)
    total_h = len(lines) * head_lh + sub_gap + sub_h

    while total_h > box_h - round(box_h * 0.14) and f_head.size > 38:
        f_head = ImageFont.truetype(FONT_BLACK, f_head.size - 2)
        f_sub = ImageFont.truetype(FONT_BOLD, max(28, round(f_head.size * 0.54)))
        head_lh = round(f_head.size * 1.10)
        sub_h = round(f_sub.size * 1.15)
        sub_gap = round(f_head.size * 0.24)
        total_h = len(lines) * head_lh + sub_gap + sub_h

    cur_y = by1 + (box_h - total_h) // 2 - round(f_head.size * 0.08)
    cx = W // 2

    for line in lines:
        lw = draw.textlength(line, font=f_head)
        draw.text((cx - lw / 2, cur_y), line, font=f_head, fill=WHITE)
        cur_y += head_lh

    cur_y += sub_gap
    sw = draw.textlength(subline, font=f_sub)
    draw.text((cx - sw / 2, cur_y), subline, font=f_sub, fill=WHITE)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    base.convert("RGB").save(out_path, quality=96)
    print(f"Rendered [{portrait_key}] -> {os.path.basename(out_path)}")


def main() -> None:
    os.makedirs(OUT_PERSONAL_DIR, exist_ok=True)
    os.makedirs(OUT_PAGE_DIR, exist_ok=True)
    badge = build_logo_badge(LOGO_PATH)

    for idx, item in enumerate(WEEK1_PERSONAL):
        portrait_key = ROTATION_ORDER[idx % len(ROTATION_ORDER)]
        render_flyer(
            portrait_key,
            badge,
            item["lines"],
            item["subline"],
            os.path.join(OUT_PERSONAL_DIR, item["filename"]),
        )

    for idx, item in enumerate(WEEK1_PAGE_TOPICS):
        # Offset Veltrixhq Page rotation by +2 days so /me and Veltrixhq never post the same photo same day
        portrait_key = ROTATION_ORDER[(idx + 2) % len(ROTATION_ORDER)]
        render_flyer(
            portrait_key,
            badge,
            item["lines"],
            item["subline"],
            os.path.join(OUT_PAGE_DIR, item["filename"]),
        )


if __name__ == "__main__":
    main()
