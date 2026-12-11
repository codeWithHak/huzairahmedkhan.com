# Marketing skills

Five copywriting and conversion skills for Claude Code, used to write and review the copy on huzair.si.

Source: https://github.com/coreyhaines31/marketingskills (MIT, see `LICENSE-marketingskills`), commit `64d38bd2457a813a7c8db1f2f7d0a0cd87bdecb1`, copied unchanged on Dec 11, 2026.

| Skill | Use it for |
|---|---|
| `copywriting` | Writing or rewriting page copy: headline, offer, sections, buttons |
| `copy-editing` | Line-by-line edits of copy that already exists |
| `cro` | Checking a page for conversion: first screen, proof, buttons, objections |
| `marketing-psychology` | Choosing honest persuasion: social proof, risk reversal, framing |
| `offers` | Checking the offer itself: guarantee, timeline, payment terms |

The skills look for `.claude/product-marketing.md` for context about the offer and buyers.

Facts on the site still come only from `lib/home-content.ts`. A skill can suggest a claim, but nothing goes on the page unless it is true and Huzair has signed off.
