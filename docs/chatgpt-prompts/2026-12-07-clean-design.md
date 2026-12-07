# ChatGPT prompt packet: one clean, readable design for every page (2026-12-07)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-07)
> Personally, I like white text with black background or reverse. This is kind of hard to read.
> Doesn't look like a news website.   (about the news page; since rebuilt as a headline list, white on black)
> I want every page to look clean. So maybe we should ask ChatGPT for a design, or a fresh brain too. But keep going with everything.

## 2. GOAL AND WHO IT SERVES
God's Atlas (godsatlas.com, not yet public) is a free site of official road-traffic cameras (23,389 from 33 public agency sources in 16 countries) plus world data layers (earthquakes, fires, storms, flights, ships, radio, news) on a 3D globe. Visitors arrive from Google looking for "<city> traffic cameras" or "hurricane tracker" etc., mostly on phones. Money comes later from search traffic, so the pages must be fast, readable and trusted. The owner wants every page to look clean and be easy to read.

## 3. SITUATION (facts)
- Stack: Astro static site, one shared layout (site/src/layouts/Base.astro) + one stylesheet (site/src/styles/terminal.css, 170 lines) used by every page; page types: home, country/region/city camera pages, road pages, 13 layer pages (globe + tables), news page, info pages. Source: repo.
- The current look copies the open-source "God's Eye View" globe app (a dark sci-fi HUD): near-black blue background #0a0a0f, cyan #00d4ff accents and glow, glass panels, monospace UPPERCASE letter-spaced labels. Source: terminal.css header comment and tokens below.
- Screenshots attached (taken 2026-12-07 from the built site): home, Anaheim city camera page, hazards layer page (desktop full page + phone first screen), news page (phone).
- What I (Claude) see as hard to read: monospace UPPERCASE letter-spaced text for the logo, top nav, breadcrumbs, section labels ("LIVE RIGHT NOW"), table headers, footnotes and the main button ("WHAT IS NEAR ME"); two type families mixed; grey-blue label text (#a9c3cc, #9fb0ba) on near-black; cyan links and glow everywhere; many bordered boxes.
- The news page was just changed to plain white bold headlines on pure black (#000/#fff, sans-serif) and the owner liked that direction.
- Owner taste: white text on black, or black on white. High contrast.

## 4. CONSTRAINTS (verbatim from CLAUDE.md)
- "Phone first: check 390 px and desktop; no overflow; 44 px targets; keyboard focus; reduced motion respected."
- "First screen shows the product (real pictures or real-data map), the main action, one short line. No text walls or stock filler."
- "Sans-serif; monospace only for labels, IDs, times, numbers. Missing = "Unknown"."
- "Brand: God's Atlas ... never present as God's Eye View." (we may keep or drop the GEV look; it is not our brand)
- "Argos: copy ideas ... never prose, code, images, logos, brand." (a rival; do not copy its design)
- The 3D globe and the live camera pictures stay; they are the product.

## 5. WHAT I ALREADY DID
- 2026-12-06 an earlier ChatGPT review moved headlines to sans-serif; labels stayed monospace.
- 2026-12-07 news page: white bold sans headlines on #000, grey #bbb meta line; owner approved the direction.

## 6. EXACT EVIDENCE (current tokens)
```
:root { --fg:#e8eaed; --bg:#0a0a0f; --mut:#9aa7b0; --line:#1f2a33; --link:#00d4ff; --cta:#00d4ff; --panel:#10141b; --warn:#f5b942;
  --font-body:Inter,...,sans-serif; --font-mono:'JetBrains Mono',...,monospace; }
--glass: rgba(16,18,28,.86); --label:#a9c3cc; --radius:16px;
header a { font-family:var(--font-mono); font-size:.8rem; letter-spacing:.14em; text-transform:uppercase; }
a.brand { letter-spacing:.3em }    nav.crumbs { font-family: var(--font-mono) }
main h2 { font: 500 .86rem var(--font-mono); letter-spacing:.13rem; text-transform:uppercase; color:var(--label); }   (+ cyan gradient rule after it)
main .meta { font-family: var(--font-mono); color:#9fb0ba }
body background: radial cyan glow over #0a0a0f; panels: glass + 1px border + 16px radius + shadow
```

## 7. MY QUESTION
Give me ONE clean design system for every page, as exact CSS tokens and rules I can paste, judged from the screenshots. Options I see:
A. Dark: pure black #000 background, white #fff text, one accent colour used only for links/buttons, all sans-serif (monospace only for times/numbers), no glow, fewer boxes (rules instead of bordered panels), sentence-case headings.
B. Light: white background, near-black text, same rules, globe/camera tiles stay dark.
C. Keep the current sci-fi look, only fix contrast and the uppercase labels.
My recommendation: A (owner said white on black first; the globe and camera pictures look best on black; the news page already proves it). Attack this if wrong.

## 8. WHAT I WANT BACK
1. Verdict A/B/C with reasons tied to the screenshots.
2. A table: element (body, h1, h2 section label, links, buttons, nav, breadcrumbs, cards/panels, tables, meta/footnotes, warning notice, live-pictures grid caption) | font | size | weight | colour | case | spacing.
3. Paste-ready CSS: the :root tokens and the rules for each element (I will map them onto terminal.css).
4. Top 5 things on the screenshots that look least clean, each with the fix.
5. Contrast ratios for each text colour on its background (WCAG AA 4.5:1 minimum).
Say "could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## ANSWERS (2026-12-07)
- ChatGPT (chatgpt.com, free tier): verdict A. Only home-phone.jpeg reached it (attachment limit), so its page claims cover the home page only. VERIFIED: its contrast numbers for the old colours (all pass AA) match my arithmetic; its point that the problem is decoration (mono, uppercase, glow, boxes) not contrast agrees with the fresh Claude. Used: "Find cameras near me" wording, solid backing behind camera captions, glow off outside the globe. Not used: shorter home headline (content change, not asked), keeping #00d4ff (took #4cc2ff, both pass).
- Fresh Claude (all 7 screenshots): verdict A; same element table. Its "huge gap on the city page" = full-page screenshot artefact (pictures load on scroll), NOT MATERIAL.
- Applied: tokens in Base.astro (#000 / #fff / #a3a3a3 / #4cc2ff), "CLEAN 2026-12-07" block in terminal.css, sentence-case sans labels in index.astro, LiveWall.astro, LayerGlobe.astro.
