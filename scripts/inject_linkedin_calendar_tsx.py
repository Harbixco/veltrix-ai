import json
import re

with open("content/linkedin_posts.json", "r", encoding="utf-8") as f:
    linkedin_posts = json.load(f)

with open("apps/web/src/pages/ContentCalendarPage.tsx", "r", encoding="utf-8") as f:
    tsx = f.read()

# Build JS object literals for all 56 LinkedIn posts
entries = []
for p in linkedin_posts:
    date_prefix = p["date"].replace("-", "_")
    slot_suffix = "am" if p["slot_type"] == "MORNING" else "pm"
    post_id = f"sched_{date_prefix}_li_{slot_suffix}"
    format_type = "PICTURE" if p["image_needed"] else "TEXT_ONLY"
    topic_badge = json.dumps(p["pillar"].upper())
    audience = json.dumps(p["audience"])
    caption_js = json.dumps(p["text"])
    first_comment_js = json.dumps(p["first_comment"])
    image_type_js = json.dumps(p["image_type"])
    image_rec_js = json.dumps(p["image_recommendation"])
    hook_b_js = json.dumps(p["hook_b"])
    slides_line = ""
    if "carousel_slides" in p and p["carousel_slides"]:
        slides_line = f"\n    carouselSlides: {json.dumps(p['carousel_slides'])},"

    block = f"""  // --- {p['date']} {p['slot_type']} LINKEDIN ---
  {{
    id: '{post_id}',
    socialPageId: 'AgbajeAbiodunKayode',
    channel: 'LINKEDIN',
    slotType: '{p['slot_type']}',
    formatType: '{format_type}',
    topicBadge: {topic_badge},
    carePillars: {audience},
    imageNeeded: {'true' if p['image_needed'] else 'false'},
    imageType: {image_type_js},
    imageRecommendation: {image_rec_js},
    hookAlternative: {hook_b_js},{slides_line}
    caption: {caption_js},
    firstComment: {first_comment_js},
    mediaUrls: [],
    scheduledFor: '{p['scheduled_for_utc']}',
    status: 'SCHEDULED',
    page: {{ pageName: 'Agbaje Abiodun Kayode (LinkedIn)', pageId: 'AgbajeAbiodunKayode' }}
  }},"""
    entries.append(block)

joined_entries = "\n".join(entries)

# Remove previously injected LinkedIn block if script is re-run
tsx = re.sub(
    r"\n  // === START LINKEDIN SCHEDULED POSTS ===[\s\S]*?// === END LINKEDIN SCHEDULED POSTS ===",
    "",
    tsx
)

marker = "];\n\nconst INITIAL_HISTORICAL_PUBLISHED: PublishedPost[] = [];"
assert marker in tsx, "Could not find end of INITIAL_CURATED_SCHEDULED marker!"

replacement = (
    "\n  // === START LINKEDIN SCHEDULED POSTS ===\n"
    + joined_entries
    + "\n  // === END LINKEDIN SCHEDULED POSTS ===\n"
    + marker
)

tsx = tsx.replace(marker, replacement, 1)

with open("apps/web/src/pages/ContentCalendarPage.tsx", "w", encoding="utf-8") as f:
    f.write(tsx)

print(f"Successfully injected {len(linkedin_posts)} LinkedIn posts into INITIAL_CURATED_SCHEDULED!")
