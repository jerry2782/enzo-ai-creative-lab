# ENZO AI CREATIVE LAB — Hybrid Prototype 0.2.0

Mobile-first cinematic dark creative interface.

## Architecture decision
- Hybrid: GitHub Pages is the visual interface; ChatGPT is the AI engine.
- API policy: deferred until a later phase. No paid API, cloud server, or database is required for this prototype.
- The existing ChatGPT Short Drama Skill V1.1 remains the production workflow source of truth.
- Website buttons hand off to ChatGPT using a prepared starter prompt. The website itself does not execute AI generation.

## Current scope
- Cinematic dark responsive home page and eight module cards.
- Short Drama workspace with the official sequence: STEP 1, STEP 1B, STEP 2, PHASE 1, PHASE 2, DNA Quality Control, PHASE 3, PHASE 4.
- Character Bible, Environment DNA, Asset Library, and Scene & Sequence are workspace planning panels, not yet connected to persistent storage.
- Other modules remain marked Planned until their workflows are designed and tested.

## Publish
GitHub Pages: Settings → Pages → Deploy from a branch → main → root.

## Safety and continuity
Do not place API keys, access tokens, passwords, or private personal images in this public repository. Keep sensitive character reference assets in a private location. Do not replace or rewrite the existing Short Drama Skill as part of website-only changes.


## Affiliate Agent Studio — V1 workflow specification
- Added as module 01 in the interface, before Short Drama Studio.
- The reference workflow is preserved in this order: STEP 1 — Content Brief; PHASE 1 — Storyboard; PHASE 2 — Prompt Creation; PHASE 3 — Publishing Content.
- Detailed Skill draft: `skills/affiliate-agent-studio/skill.md`.
- Website module is currently a preview. The production handoff remains disabled until the Skill is installed and tested in ChatGPT.
- The source screenshots do not fully specify every field in Phase 3; do not invent unsupported sub-steps.
- Ethical safeguards: no invented product claims, pricing, ratings, testimonials, or availability; clearly distinguish fictional promotional dialogue from verified customer experience.


## AI Influencer Studio — V1.0
- Added as the first module in the home module list.
- Three menu paths: Create AI Influencer; Create Character DNA Sheet; Create Photo or Video AI Influencer.
- Skill specification: `skills/ai-influencer-studio/skill.md`.
- The website hands off to ChatGPT; users must select the matching Skill manually if it is not already active.
- Character identity (Permanent Character DNA), outfit (Outfit DNA), and environment are separate reusable references. Outfit changes do not overwrite permanent character identity.
- Media generation occurs in the user's chosen external service unless a generation tool is explicitly invoked.
