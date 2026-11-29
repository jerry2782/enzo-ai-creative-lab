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
