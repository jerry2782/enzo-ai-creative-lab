# ENZO AI CREATIVE LAB — Architecture Decision Record

Version: 0.2.0
Status: Approved by project owner

## Decision
Use a Hybrid architecture:
- GitHub Pages hosts the responsive ENZO Creative Lab interface.
- ChatGPT remains the AI engine and conversation workspace.
- Module actions hand off to ChatGPT with prepared starter prompts.
- The existing Short Drama Skill V1.1 remains the authoritative production workflow.

## API and infrastructure policy
- API integration: Later.
- No paid API, Cloudflare Worker, database, or object storage is required at this stage.
- Revisit paid infrastructure only when a concrete feature cannot be delivered through the current ChatGPT handoff approach.

## Short Drama workflow preservation
The UI roadmap reflects the established sequence:
1. STEP 1 — Content type and creative direction.
2. STEP 1B — Story topic.
3. STEP 2 — Content brief.
4. PHASE 1 — Script production.
5. PHASE 2 — Character DNA and Environment DNA production.
6. DNA quality control.
7. PHASE 3 — Image and video prompts.
8. PHASE 4 — Final quality control and production pack.

The website roadmap is informational. It must not imply that a stage is independently executable in the browser.

## Asset handling
- The public GitHub repository may contain public UI artwork and non-sensitive sample assets only.
- Private character photographs and sensitive references must not be stored in this public repository.
- Asset Library UI remains a design/planning surface until private storage is selected.

## Non-goals for this phase
- No MCP server or MCP Apps integration.
- No direct model API calls.
- No database, authentication, or cloud storage.
