# Work Plan: Security Fixes + Apple.com Aesthetic UI Redesign

## TL;DR

> **Quick Summary**: Fix critical security vulnerabilities (auth middleware, scheduler) and redesign all 8 frontend pages with an Apple.com-inspired minimalist aesthetic featuring large typography, generous whitespace, subtle animations, and premium feel.

> **Deliverables**:
> - Authentication middleware on all protected API endpoints
> - Scheduler auto-start on app launch
> - Fixed CORS and input validation
> - Complete UI redesign with Apple aesthetic for Dashboard, Listings, Criteria, Sources, Profile, Notifications, History, and Respond pages

> **Estimated Effort**: Large
> **Parallel Execution**: YES - 4 waves
> **Critical Path**: Security backend → UI Design System → Wave 2-3 pages → Final verification

---

## Context

### Original Request
- Code review identified security issues (no auth middleware, scheduler not starting)
- User requested Apple.com-style aesthetic redesign for all pages

### User Requirements Confirmed
- **Scope**: All 8 pages (Dashboard, Listings, Criteria, Sources, Profile, Notifications, History, Respond)
- **Preservation**: Keep all existing functionality, but refactor some components for better UX
- **Priority**: Both security AND UI together

### Research Findings
- Current UI uses basic Tailwind with minimal styling
- No design system or component library
- Apple.com uses: SF Pro Display font, -apple-system, 12px grid, 800px max-width content, frosted glass, subtle shadows, smooth 300ms transitions

---

## Work Objectives

### Core Objective
Deliver a production-ready Housing Agent with:
1. Proper authentication on all API endpoints
2. Auto-starting scheduler for background scraping
3. Premium Apple-inspired UI across all pages

### Security Deliverables (Critical Path)
- [ ] Add auth middleware with HTTPBearer
- [ ] Protect all `/api/*` routes except auth/login and health
- [ ] Start scheduler in FastAPI lifespan
- [ ] Fix CORS to use environment-based origins
- [ ] Mask sensitive fields (telegram_chat_id) in API responses
- [ ] Add Pydantic validators for input validation

### UI Deliverables
- [ ] New design system with Apple.com tokens
- [ ] Redesigned App.jsx with new layout/sidebar
- [ ] Dashboard with premium stats cards
- [ ] Listings with grid/list toggle and filters
- [ ] Criteria page with profile management
- [ ] Sources page with scraper controls
- [ ] Profile page with form sections
- [ ] Notifications page with toggles
- [ ] History page with timeline view
- [ ] Respond page with letter generator

### Must Have
- All existing API endpoints preserved
- All existing functionality works
- Mobile-responsive design
- Dark mode support (Apple style)

### Must NOT Have
- Break any existing API contracts
- Remove any features
- Add external UI libraries (use custom Tailwind)

---

## Verification Strategy

### Test Decision
- **Infrastructure exists**: YES (existing project)
- **Automated tests**: None (manual verification)
- **Framework**: N/A

### QA Policy
Every task includes agent-executed QA scenarios.

---

## Execution Strategy

### Wave 1: Security Foundation (Backend)
Tasks 1-6 can run in parallel - no dependencies between them.

```
Wave 1 (Start Immediately — Security Foundation):
├── Task 1: Add auth middleware with HTTPBearer — backend/main.py
├── Task 2: Protect all API routes with auth dependency — backend/main.py
├── Task 3: Start scheduler in lifespan — backend/main.py
├── Task 4: Fix CORS configuration — backend/main.py
├── Task 5: Add input validation with Pydantic — backend/main.py
└── Task 6: Mask sensitive fields in responses — backend/main.py
```

### Wave 2: Design System + Core Layout
Tasks 7-10 have dependencies: Task 7 must complete before 8-10.

```
Wave 2 (After Wave 1 — Design System):
├── Task 7: Create Apple design system tokens — frontend/tailwind.config.js + index.css
├── Task 8: Redesign App.jsx with new layout — frontend/src/App.jsx
├── Task 9: Create shared UI components — frontend/src/components/
└── Task 10: Update api.js with new auth handling — frontend/src/api.js
```

### Wave 3: Page Redesigns
Tasks 11-17 can run in parallel - all depend on Wave 2 completion.

```
Wave 3 (After Wave 2 — Page Redesigns):
├── Task 11: Dashboard page — frontend/src/pages/Dashboard.jsx
├── Task 12: Listings page — frontend/src/pages/Listings.jsx
├── Task 13: Criteria page — frontend/src/pages/Criteria.jsx
├── Task 14: Sources page — frontend/src/pages/Sources.jsx
├── Task 15: Profile page — frontend/src/pages/Profile.jsx
├── Task 16: Notifications page — frontend/src/pages/Notifications.jsx
└── Task 17: History page — frontend/src/pages/History.jsx
```

### Wave 4: Final Features + Verification
Tasks 18-20 depend on Wave 3. Task 21 is final verification.

```
Wave 4 (After Wave 3 — Final Features + Verification):
├── Task 18: Respond page — frontend/src/pages/Respond.jsx
├── Task 19: Add dark mode support — frontend/src/pages/*.jsx + index.css
├── Task 20: Add animations and transitions — frontend/src/index.css
└── Task 21: Final verification — Run app and verify all pages load
```

---

## TODOs

### Security Tasks (Wave 1)

- [ ] 1. **Add auth middleware with HTTPBearer**

  **What to do**:
  - Import HTTPBearer from fastapi.security
  - Create verify_auth dependency that checks JWT token
  - Add security dependency to FastAPI app

  **References**:
  - `backend/main.py` - Current auth implementation
  - `backend/main.py:182-186` - verify_token function

  **Acceptance Criteria**:
  - [ ] HTTPBearer imported from fastapi.security
  - [ ] verify_auth dependency created
  - [ ] Unauthenticated requests to /api/listings return 403

- [ ] 2. **Protect all API routes with auth dependency**

  **What to do**:
  - Add `Depends(verify_auth)` to all protected endpoints
  - Keep /api/auth/login, /api/auth/check, /api/health unprotected
  - Test that protected routes require valid JWT

  **References**:
  - `backend/main.py` - All route definitions

  **Acceptance Criteria**:
  - [ ] All /api/* routes except /auth/* and /health require auth
  - [ ] Requests without token get 403 response

- [ ] 3. **Start scheduler in lifespan**

  **What to do**:
  - Import start_scheduler in lifespan context manager
  - Call start_scheduler() after init_db
  - Add stop_scheduler on shutdown

  **References**:
  - `backend/main.py:37-41` - Current lifespan
  - `backend/scheduler.py:171` - start_scheduler function

  **Acceptance Criteria**:
  - [ ] Scheduler starts when app launches
  - [ ] Logs show "[Scheduler] Started"

- [ ] 4. **Fix CORS configuration**

  **What to do**:
  - Change allow_origins from ["*"] to environment-based list
  - Add CORS env variable to .env.example

  **References**:
  - `backend/main.py:46-52` - Current CORS middleware

  **Acceptance Criteria**:
  - [ ] CORS uses config instead of "*"
  - [ ] .env.example updated

- [ ] 5. **Add input validation with Pydantic**

  **What to do**:
  - Add field validators to CriteriaCreate, ProfileUpdate
  - Validate price ranges, dates, required fields
  - Add @validator decorators

  **References**:
  - `backend/main.py:506-526` - CriteriaCreate model

  **Acceptance Criteria**:
  - [ ] Invalid prices rejected (negative, too high)
  - [ ] Invalid dates rejected
  - [ ] Invalid email formats rejected

- [ ] 6. **Mask sensitive fields in responses**

  **What to do**:
  - Never return telegram_chat_id in plaintext
  - Return has_telegram boolean instead
  - Review all _to_dict functions

  **References**:
  - `backend/main.py:730-759` - _profile_to_dict

  **Acceptance Criteria**:
  - [ ] telegram_chat_id not in API response
  - [ ] has_telegram boolean returned

### UI Tasks (Wave 2)

- [ ] 7. **Create Apple design system tokens**

  **What to do**:
  - Update tailwind.config.js with Apple-style tokens
  - Add custom colors: Apple grays, system blues
  - Add typography: SF Pro, 12px grid
  - Add spacing, border-radius, shadow tokens
  - Update index.css with base styles

  **References**:
  - `frontend/tailwind.config.js` - Current config
  - Apple.com design principles

  **Acceptance Criteria**:
  - [ ] tailwind.config.js updated with design tokens
  - [ ] index.css has base styles for Apple look
  - [ ] Colors match Apple aesthetic (#1d1d1f, #f5f5f7, etc.)

- [ ] 8. **Redesign App.jsx with new layout**

  **What to do**:
  - New sidebar with frosted glass effect
  - Apple-style navigation with hover states
  - New color scheme throughout
  - Responsive design with collapsible sidebar

  **References**:
  - `frontend/src/App.jsx` - Current implementation
  - Apple.com navigation patterns

  **Acceptance Criteria**:
  - [ ] New sidebar with frosted glass (backdrop-blur)
  - [ ] Smooth hover transitions on nav items
  - [ ] Mobile-responsive with hamburger menu
  - [ ] Sign out button styled consistently

- [ ] 9. **Create shared UI components**

  **What to do**:
  - Create Button component with variants
  - Create Card component with Apple shadows
  - Create Input component with focus states
  - Create Badge component for statuses
  - Create Modal component for dialogs

  **References**:
  - Tailwind component patterns
  - Apple design patterns

  **Acceptance Criteria**:
  - [ ] Button component with primary/secondary/danger variants
  - [ ] Card component with subtle shadow
  - [ ] Input component with proper focus states
  - [ ] Badge component for status indicators

- [ ] 10. **Update api.js with new auth handling**

  **What to do**:
  - Maintain existing auth interceptor
  - Add error handling for 401 responses
  - Ensure token refresh works

  **References**:
  - `frontend/src/api.js` - Current implementation

  **Acceptance Criteria**:
  - [ ] Auth interceptor works with new middleware
  - [ ] 401 responses handled (redirect to login)

### Page Redesign Tasks (Wave 3)

- [ ] 11. **Dashboard page**

  **What to do**:
  - Apple-style stats cards with large numbers
  - Recent listings with image cards
  - Clean typography hierarchy
  - Quick action buttons

  **References**:
  - `frontend/src/pages/Dashboard.jsx` - Current implementation

  **Acceptance Criteria**:
  - [ ] Stats displayed in Apple card style
  - [ ] Recent listings in grid layout
  - [ ] Responsive design works

- [ ] 12. **Listings page**

  **What to do**:
  - Filter bar with Apple-style inputs
  - Grid/list view with image cards
  - Status badges with proper colors
  - Pagination with Apple style

  **References**:
  - `frontend/src/pages/Listings.jsx` - Current implementation

  **Acceptance Criteria**:
  - [ ] Filters styled consistently
  - [ ] Grid/list toggle works
  - [ ] Cards have proper shadows and hover

- [ ] 13. **Criteria page**

  **What to do**:
  - Profile cards with toggle switches
  - Form sections with clear labels
  - Auto-respond configuration

  **References**:
  - `frontend/src/pages/Criteria.jsx` - Current implementation

  **Acceptance Criteria**:
  - [ ] Criteria profiles display as cards
  - [ ] Toggle switches for enable/disable
  - [ ] Form fields properly styled

- [ ] 14. **Sources page**

  **What to do**:
  - Source cards with status indicators
  - Scrape controls with loading states
  - Per-source settings

  **References**:
  - `frontend/src/pages/Sources.jsx` - Current implementation

  **Acceptance Criteria**:
  - [ ] Sources display as cards
  - [ ] Scrape buttons with loading state
  - [ ] Status indicators work

- [ ] 15. **Profile page**

  **What to do**:
  - Form sections with Apple styling
  - Sensitive fields (passwords) hidden
  - Save button with feedback

  **References**:
  - `frontend/src/pages/Profile.jsx` - Current implementation

  **Acceptance Criteria**:
  - [ ] Form sections clearly separated
  - [ ] Passwords shown as dots
  - [ ] Save with loading state

- [ ] 16. **Notifications page**

  **What to do**:
  - Toggle switches for each notification type
  - Channel configuration (email, Telegram)
  - Quiet hours picker

  **References**:
  - `frontend/src/pages/Notifications.jsx` - Current implementation

  **Acceptance Criteria**:
  - [ ] Toggles work correctly
  - [ ] Channel settings display
  - [ ] Quiet hours configured

- [ ] 17. **History page**

  **What to do**:
  - Timeline view for events
  - Export buttons styled
  - Filter by type

  **References**:
  - `frontend/src/pages/History.jsx` - Current implementation

  **Acceptance Criteria**:
  - [ ] Timeline displays chronologically
  - [ ] Export buttons styled
  - [ ] Filters work

### Final Tasks (Wave 4)

- [ ] 18. **Respond page**

  **What to do**:
  - Listing details with image
  - Tone/length selectors (Apple segmented controls)
  - Letter preview with copy button
  - Send options

  **References**:
  - `frontend/src/pages/Respond.jsx` - Current implementation

  **Acceptance Criteria**:
  - [ ] Segmented controls for tone/length
  - [ ] Letter preview styled
  - [ ] Copy/send buttons work

- [ ] 19. **Add dark mode support**

  **What to do**:
  - Add dark mode CSS variables
  - Add dark mode toggle
  - Update all pages for dark mode

  **References**:
  - Apple dark mode guidelines

  **Acceptance Criteria**:
  - [ ] Dark mode toggle works
  - [ ] All pages properly styled in dark mode
  - [ ] System preference respected

- [ ] 20. **Add animations and transitions**

  **What to do**:
  - 300ms ease transitions on hover
  - Fade-in animations on page load
  - Subtle scale on button hover

  **References**:
  - Apple motion guidelines

  **Acceptance Criteria**:
  - [ ] Smooth 300ms transitions
  - [ ] Page load animations work
  - [ ] No janky movements

- [ ] 21. **Final verification**

  **What to do**:
  - Start the app with docker-compose
  - Verify login works
  - Navigate to each page
  - Verify no console errors

  **Acceptance Criteria**:
  - [ ] App starts without errors
  - [ ] Login works
  - [ ] All 8 pages load
  - [ ] No critical console errors

---

## Final Verification Wave

- [ ] F1. **Backend Security Check** — Verify auth middleware working
- [ ] F2. **Scheduler Check** — Verify scheduler starts
- [ ] F3. **UI Consistency** — All pages follow Apple design
- [ ] F4. **Functionality Check** — All features work

---

## Success Criteria

### Security Verification
```bash
curl http://localhost:8000/api/listings  # Should return 403
curl -H "Authorization: Bearer <token>" http://localhost:8000/api/listings  # Should work
```

### UI Verification
- [ ] All pages use design system tokens
- [ ] Sidebar has frosted glass effect
- [ ] Cards have Apple-style shadows
- [ ] Transitions are smooth (300ms)
- [ ] Dark mode works
- [ ] Mobile responsive

---

## Commit Strategy

- **1**: `fix(auth): add middleware and protect routes` — backend/main.py
- **2**: `fix(scheduler): start in lifespan` — backend/main.py
- **3**: `feat(ui): add Apple design system tokens` — frontend/tailwind.config.js, frontend/src/index.css
- **4**: `feat(ui): redesign App.jsx layout` — frontend/src/App.jsx
- **5**: `feat(ui): create shared components` — frontend/src/components/
- **6-12**: Page-specific commits
- **13**: `feat(ui): add dark mode and animations` — frontend/src/
