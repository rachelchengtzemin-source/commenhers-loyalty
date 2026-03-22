COMMENHERS LOYALTY WEBSITE — FILE GUIDE
========================================

ENHANCED WEBSITE (the deliverable)
────────────────────────────────────
commenhers-loyalty-enhanced.html
  → The complete, self-contained enhanced loyalty website.
     Open this in any browser — no server, no install needed.
     Contains all HTML, CSS, JavaScript and SVG images in one file.
     New features added: Loyalty Tiers, Monthly Challenges,
     Community Photo Wall, Leaderboard.

ORIGINAL REACT SOURCE FILES (from your uploaded zip)
──────────────────────────────────────────────────────
original-src/
  App.tsx                          → Root React component
  api.ts                           → API call functions (fetch workshops, login, etc.)
  store.ts                         → State management
  main.tsx                         → React entry point
  vite-env.d.ts                    → Vite type declarations

  components/
    Header.tsx                     → Sticky navigation header
    Dashboard.tsx                  → Main dashboard layout
    PointsCard.tsx                 → Points display + progress bar
    RewardsCard.tsx                → Rewards redemption panel
    WorkshopCatalog.tsx            → Workshop listing grid
    WorkshopCard.tsx               → Individual workshop card
    WorkshopModal.tsx              → Workshop detail modal
    ActivityTable.tsx              → Attendance history table
    LoginForm.tsx                  → Login UI
    TestimonialsStrip.tsx          → Scrolling testimonials strip

  types/
    index.ts                       → TypeScript type definitions

  styles/
    index.css                      → (see original-styles.css)

original-styles.css                → Full CSS design system (design tokens, layout)
original-server.js                 → Express.js backend server
original-package.json              → Node.js project dependencies

