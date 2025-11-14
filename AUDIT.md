# Codebase Audit Report

## 1. Project Overview

This project is a portfolio website for Fabrice Rio, an interaction designer from HfG Schwäbisch Gmünd. The application combines a traditional text-based portfolio layout with an interactive 3D scene rendered using React Three Fiber.

**Implemented Features:**
- A split-screen layout with a left sidebar containing portfolio information and a right-side 3D canvas
- An interactive 3D "Litfass" (advertising column) model with 8 poster decals
- Click interactions on 3D posters that trigger modal dialogs
- Hover interactions on 3D posters that scale them up
- Collapsible sections in the sidebar (Projects and Contact)
- Camera animations that zoom in when a poster is clicked
- Auto-rotation of the 3D scene when not interacting
- Modal dialogs displaying project information and images

**Partially Implemented:**
- Modal content: Only two projects (indices 0 and 1) have content defined in `MODAL_CONTENT`. The comment "Add content for all 8 posters" indicates incomplete implementation
- Project listings: The sidebar lists 4 project names (AccessAbility, Tripadvisor Redesign, CareSense, Sonification), but only AccessAbility has modal content defined
- Contact section: Contains placeholder text ("E-Mail", "LinkedIn") without actual links or contact information
- About me section: Title exists but no content is displayed

**Unimplemented or Stubbed:**
- Legal notice section: Title exists but no content
- Project content for indices 2-7: No modal content defined
- Navigation or routing: Single-page application with no routing
- Responsive design: Media queries exist but the canvas container uses fixed positioning that may not adapt well to mobile
- Font asset: `CorporateEPro-Regular.woff` exists in public/fonts but is not referenced or used anywhere

**Inferred Intentions:**
- The codebase suggests an intention to display 8 projects total (8 poster textures, 8 Leva control folders)
- The presence of multiple GLB model files (litfass_old.glb, litfass-plane.glb, litfass.glb, litfass-brick.glb) suggests experimentation with different model versions
- The Leva controls being hidden (`<Leva hidden/>`) suggests they were used for development/debugging but are not intended for production
- The commented-out console.log statements in Litfass.jsx indicate debugging code that was left in place

## 2. Folder & Architecture Audit

**Current Structure:**
```
/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── public/
│   ├── flyers/ (8 PNG images)
│   ├── fonts/ (1 unused WOFF file)
│   ├── models/ (4 GLB files, 1 used)
│   ├── FR-Logo.svg
│   └── vite.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.module.css
    ├── index.css
    ├── assets/
│       └── react.svg (unused)
    └── components/
        ├── Experience.jsx
        └── Litfass.jsx
```

**Component Organization:**
- Flat component structure: All components are in a single `components/` directory
- No subdirectories or feature-based organization
- Components are co-located with their styles (App.module.css alongside App.jsx)

**Unused or Disconnected Files:**
- `src/assets/react.svg`: Not imported or referenced
- `public/fonts/CorporateEPro-Regular.woff`: Not referenced in CSS or code
- `public/models/litfass_old.glb`: Not loaded
- `public/models/litfass-plane.glb`: Not loaded
- `public/models/litfass.glb`: Not loaded
- `public/vite.svg`: Not referenced (standard Vite asset)
- `public/flyers/project01.png`: Not used (textures start from AccessAbility.png and project02.png)

**Architectural Patterns:**
- Component composition: App → Experience → Litfass hierarchy
- Props drilling: Modal state and handlers passed from App through Experience to Litfass
- Local state management: All state managed with React useState hooks
- CSS Modules: Styling uses CSS Modules (App.module.css) alongside global CSS (index.css)
- No state management library: No Redux, Zustand, or Context API usage
- No routing: Single-page application structure

## 3. React Code Audit

**Component Hierarchy:**
```
App (root)
├── Leva (hidden)
├── leftSection (sidebar)
│   ├── introText
│   └── sectionContainer
│       ├── Projects section (collapsible)
│       ├── About me section
│       ├── Contact section (collapsible)
│       └── Legal notice section
├── canvasContainer
│   └── Canvas (R3F)
│       └── Experience
│           ├── AnimatedPerspectiveCamera
│           ├── OrbitControls
│           ├── animated.group
│           │   └── Litfass
│           ├── Grid
│           └── Environment
└── Modal (react-modal)
```

**Prop Flow:**
- `onPosterClick`: App → Experience → Litfass (callback chain)
- `onHoverChange`: Litfass → Experience (sets hover state)
- Modal state: Managed entirely in App component
- No props passed down to Litfass beyond callbacks

**State Handling:**
- **App component:**
  - `modalState`: Object with `isOpen`, `content`, `posterIndex`
  - `collapsedSections`: Object tracking Projects and Contact section collapse state
- **Experience component:**
  - `isHovered`: Boolean from Litfass hover callbacks
  - `isAnimating`: Boolean tracking spring animation state
  - `isZoomedIn`: Boolean tracking camera zoom state
  - `cameraPosition`, `orbitTarget`, `objectRotation`: Spring-animated values
- **Litfass component:**
  - `springs`: Array of 8 spring animations, initialized with useState
  - Leva controls: Reactive state from useControls hook

**Hooks Usage:**
- `useState`: Used in all three main components
- `useRef`: Used in Experience for orbitRef, cameraRef, objectRef
- `useEffect`: One instance in Experience to set up OrbitControls auto-rotate
- `useFrame`: One instance in Experience for camera position lerping and auto-rotate control
- `useSpring`: Used in both Experience and Litfass for animations
- `useGLTF`: Used in Litfass to load the 3D model
- `useTexture`: Used 8 times in Litfass (one per poster)
- `useControls`: Used in both Experience (grid settings) and Litfass (poster positions/rotations)

**Code Style Inconsistencies:**
- Mixed quote styles: Single quotes in some files, double quotes in others
- Inconsistent spacing: Some functions have spaces around arrow functions, others don't
- Comment style: Mix of single-line (`//`) and multi-line comments
- Variable naming: Mix of camelCase (standard) with some abbreviated names (fac, x, y, z)

**Duplicated Logic:**
- `getPosterProperties` function in Litfass.jsx uses a large switch statement with repetitive return objects
- Poster position/rotation controls: 8 nearly identical Leva folder structures
- Spring initialization: Array of 8 identical spring configurations
- Modal content structure: Only 2 entries defined, but pattern suggests 8 should exist

**Incomplete, Commented, or Abandoned Code:**
- Commented console.log statements in Litfass.jsx (lines 21-22)
- Commented `debug` prop on AnimatedDecal (line 165)
- Incomplete MODAL_CONTENT object (only indices 0 and 1 defined)
- Commented code in Experience.jsx spring config (lines 76-78, 128-129) showing alternative animation approaches
- Unused `Edges` import in Litfass.jsx
- Comment in MODAL_CONTENT: "Add content for all 8 posters"

## 4. React Three Fiber / drei Audit

**Scene Structure:**
- Single Canvas with one main scene
- Background color set to `#FAF9F6` (matches CSS background)
- Shadows enabled on Canvas
- Environment preset set to "city"
- Grid component positioned at y: -2

**Camera Usage:**
- `AnimatedPerspectiveCamera` from drei, wrapped with react-spring's animated
- Initial position: `[0, 0, 7]`
- FOV: 45 degrees (default) or 45 degrees (zoomed) - same value
- Near: 0.1, Far: 1000 (set on Canvas, not camera)
- Camera position animated via spring when zooming to posters
- Camera ref used for manual position lerping in useFrame

**Controls Implementation:**
- `OrbitControls` from drei
- Auto-rotate enabled by default (speed: 0.7)
- Auto-rotate disabled when: hovered, animating, or zoomed in
- Damping enabled (factor: 0.05)
- Zoom enabled, pan disabled
- Polar angle constrained: min 1.3, max 1.3 (locked to single angle)
- Distance limits: min 2, max 10
- Target animated via spring for zoom interactions

**Model Loading:**
- Single GLB model loaded: `/models/litfass-brick.glb`
- Loaded via `useGLTF` hook in Litfass component
- Model preloaded at module level (line 186 of Litfass.jsx)
- Model contains: `Cylinder006` geometry and `Cylinder006_1` geometry with material `Litfass_Material.001`
- Three unused GLB files exist: litfass_old.glb, litfass-plane.glb, litfass.glb

**Material/Texture Usage:**
- Base mesh uses `Litfass_Material.001` from GLB
- Second mesh uses `meshBasicMaterial` with transparent opacity 0 (invisible container)
- 8 textures loaded via `useTexture` hook (one per PNG in flyers folder)
- Textures applied as `meshStandardMaterial` maps on Decal components
- `polygonOffset` and `polygonOffsetFactor={-1}` used to prevent z-fighting

**useFrame and Animation Loops:**
- Single `useFrame` hook in Experience component
- Runs every frame to:
  - Lerp camera position when animating
  - Update OrbitControls target
  - Toggle auto-rotate based on interaction state
  - Call `orbitRef.current.update()`
- No useFrame in Litfass component (animations handled by react-spring)

**Interaction Logic:**
- **Click:** `onClick` handlers on each Decal call `handleClickEvent`, which triggers:
  - Camera zoom animation via spring
  - Object rotation animation
  - Modal opening via `onPosterClick` callback
- **Hover:** `onPointerEnter` and `onPointerLeave` handlers:
  - Scale poster up by factor 1.1 on enter
  - Scale back to original on leave
  - Update hover state via `onHoverChange` callback
  - Disable auto-rotate when hovered
- **OrbitControls:** User can manually rotate/zoom the scene when not auto-rotating

**Missing Connections:**
- No connection between sidebar project names and 3D posters (clicking sidebar items does nothing)
- Modal content only defined for 2 of 8 posters
- `onHoverChange` callback updates state but only affects auto-rotate behavior (no visual feedback in UI)

## 5. UI / Layout / Styling Audit

**Tailwind Usage:**
- TailwindCSS is not installed or configured
- No tailwind.config.js file
- No PostCSS configuration
- All styling uses CSS Modules and global CSS

**Responsiveness:**
- Media queries defined in App.module.css for breakpoints: 1024px, 768px, 480px
- Responsive adjustments include:
  - Padding reductions at smaller screens
  - Max-width changes for leftSection
  - Modal width changes (50% → 100% → 95%)
- Canvas container uses fixed positioning with `width: 150%` which may cause overflow issues
- No viewport-based font size adjustments despite CSS variables defined for mobile font sizes (`--font-size-base-mobile`, `--font-size-large-mobile`) - these variables are never used

**Layout Organization:**
- Fixed positioning used throughout (container, canvasContainer)
- Flexbox layout for main container and leftSection
- Z-index layering: leftSection (z-index: 1), modal overlay (z-index: 1000)
- Canvas container positioned absolutely, overlapping the left section
- Modal positioned fixed, full viewport height, 50% width on desktop

**Component/Class Patterns:**
- CSS Modules for App component (App.module.css)
- Global CSS for base styles and CSS variables (index.css)
- BEM-like naming not used (classes like `sectionTitle`, `sectionContent`)
- Animation classes: `.animateText` with staggered delays via nth-child selectors
- Collapsible sections use `.collapsed` class with max-height transitions

**Unused or Placeholder UI:**
- "About me" section title with no content
- "Legal notice" section title with no content
- Contact section items ("E-Mail", "LinkedIn") are plain text, not links
- Modal description text is placeholder: "Detailed information about AccessAbility project..." and "Detailed information about Project 2..."
- Close button in modal uses inline styles via className, not a styled component

## 6. State Management Audit

**State Storage:**
- All state is local component state using React's `useState` hook
- No global state management library (no Redux, Zustand, Context API, Recoil, etc.)
- No state persistence (no localStorage, sessionStorage)

**State Locations:**
- **App.jsx:**
  - `modalState`: Controls modal visibility and content
  - `collapsedSections`: Controls sidebar section collapse
- **Experience.jsx:**
  - `isHovered`: Tracks if any poster is hovered
  - `isAnimating`: Tracks if camera animation is in progress
  - `isZoomedIn`: Tracks if camera is zoomed to a poster
  - Spring API state: `cameraPosition`, `orbitTarget`, `objectRotation`
- **Litfass.jsx:**
  - `springs`: Array of 8 spring animation states
  - Leva controls state: 16 reactive values (8 positions, 8 rotations)

**Global State Effects:**
- No global state exists
- State changes are communicated via callbacks (onPosterClick, onHoverChange)
- Modal state in App affects Experience indirectly (zoom state prevents auto-rotate)

**State Logic Distribution:**
- State logic is distributed across components
- Modal state isolated to App
- 3D interaction state split between Experience and Litfass
- No centralized state management pattern

**Abandoned or Unused State:**
- All defined state appears to be used
- Leva controls state is reactive but controls UI is hidden (state still functional for development)

## 7. 3D Asset / Content Audit

**GLB Files Present:**
- `litfass-brick.glb`: **Used** - Loaded in Litfass component
- `litfass_old.glb`: **Unused** - Not referenced
- `litfass-plane.glb`: **Unused** - Not referenced
- `litfass.glb`: **Unused** - Not referenced

**Texture Files Present:**
- `AccessAbility.png`: **Used** - Applied to poster index 0
- `project02.png`: **Used** - Applied to poster index 1
- `project03.png`: **Used** - Applied to poster index 2
- `project04.png`: **Used** - Applied to poster index 3
- `project05.png`: **Used** - Applied to poster index 4
- `project06.png`: **Used** - Applied to poster index 5
- `project07.png`: **Used** - Applied to poster index 6
- `project08.png`: **Used** - Applied to poster index 7
- `project01.png`: **Unused** - Not referenced in code

**Asset Consumption:**
- GLB loaded via `useGLTF` hook (drei)
- Textures loaded via `useTexture` hook (drei)
- Assets served from `/public` directory (Vite static assets)
- Model preloaded at module level for performance
- Textures loaded synchronously in component (8 useTexture calls)

**Unused Assets:**
- 3 GLB model files (litfass_old, litfass-plane, litfass)
- 1 PNG texture (project01.png)
- 1 font file (CorporateEPro-Regular.woff)
- 1 SVG logo (FR-Logo.svg) - used as favicon only
- 1 SVG (vite.svg) - standard Vite asset, unused

**Content Files:**
- No markdown files
- No JSON data files
- Content hardcoded in components (MODAL_CONTENT object, sidebar text)
- Project information stored as JavaScript objects in App.jsx

## 8. Dependencies Audit

**Dependencies Used:**
- `@react-spring/three`: Used for 3D animations (AnimatedDecal, animated.group, animated camera)
- `@react-spring/web`: Installed but not directly imported (may be peer dependency)
- `@react-three/drei`: Used extensively (Decal, useGLTF, useTexture, Grid, Environment, OrbitControls, PerspectiveCamera)
- `@react-three/fiber`: Core R3F library (Canvas, useFrame)
- `leva`: Used for debug controls (useControls hook in Experience and Litfass)
- `react`: Core library
- `react-dom`: Core library
- `react-modal`: Used for modal dialogs
- `three`: Core Three.js library (Vector3 imported)

**Dev Dependencies:**
- `@types/react`: TypeScript types (project uses JSX, not TypeScript)
- `@types/react-dom`: TypeScript types (project uses JSX, not TypeScript)
- `@vitejs/plugin-react`: Vite React plugin
- `globals`: Likely ESLint-related (no ESLint config visible)
- `vite`: Build tool

**Unused or Legacy Dependencies:**
- `@react-spring/web`: Installed but no direct imports found
- `@types/react` and `@types/react-dom`: TypeScript types installed but project uses .jsx files, not .tsx
- `globals`: No ESLint configuration file found, may be unused

**Tooling Configuration:**
- **Vite:** Configured in vite.config.js
  - React plugin enabled
  - Server configured: host 0.0.0.0, port 3000
  - No build optimizations configured
  - No asset handling configuration
- **No ESLint configuration:** No .eslintrc, eslint.config.js, or ESLint in package.json scripts
- **No Prettier configuration:** No .prettierrc or prettier config
- **No TypeScript configuration:** No tsconfig.json (project uses JSX, not TypeScript)
- **No Tailwind configuration:** No tailwind.config.js (Tailwind not used)
- **No PostCSS configuration:** No postcss.config.js

## 9. Performance-Relevant Observations

**Expensive Operations:**
- 8 texture loads via `useTexture` hook in Litfass component (synchronous, happens on mount)
- GLB model load via `useGLTF` (preloaded but still a network request)
- useFrame hook runs every frame (60fps target) with:
  - Vector3 creation (`new Vector3(...cameraPosition.get())`)
  - Lerp calculation on camera position
  - OrbitControls update call
- 8 separate spring animations initialized on Litfass mount
- Environment preset "city" loads HDR environment map

**useFrame Usage:**
- Single useFrame in Experience component
- Executes conditional logic every frame (checks isAnimating, isHovered, isZoomedIn)
- Creates new Vector3 object every frame when animating
- Calls lerp and set methods every frame during animations

**Potential Re-render Issues:**
- Litfass component re-renders when Leva controls change (16 reactive values)
- App component re-renders on modal state changes (affects entire tree)
- Spring animations trigger re-renders via onChange/onRest callbacks
- No React.memo usage on any components
- No useMemo or useCallback for expensive computations or callbacks

**Large Objects/Textures/Effects:**
- 8 PNG textures loaded simultaneously (sizes unknown)
- GLB model file (size unknown)
- HDR environment map from "city" preset
- Grid component with configurable size (default 10.5x10.5)
- Multiple mesh geometries in scene

**Animation Performance:**
- React Spring animations run on main thread
- Camera lerping happens in useFrame (smooth but CPU-bound)
- 8 decal animations can run simultaneously on hover
- Auto-rotate runs continuously when enabled

## 10. Technical Debt Inventory

**Title:** Incomplete Modal Content Implementation
**Description:** The MODAL_CONTENT object in App.jsx only defines content for indices 0 and 1. A comment indicates "Add content for all 8 posters" but indices 2-7 are missing. Clicking posters 2-7 will attempt to access undefined content.
**Files involved:** src/App.jsx (lines 10-22)
**Why technically problematic:** Accessing MODAL_CONTENT[index] for indices 2-7 returns undefined, which will cause the modal to render with null/undefined values, potentially causing runtime errors or broken UI.

---

**Title:** Unused Import: Edges Component
**Description:** The `Edges` component is imported from @react-three/drei in Litfass.jsx but never used in the component.
**Files involved:** src/components/Litfass.jsx (line 2)
**Why technically problematic:** Unused imports increase bundle size unnecessarily and create confusion about component dependencies. They also indicate incomplete implementation or abandoned features.

---

**Title:** TypeScript Types Without TypeScript
**Description:** The project includes @types/react and @types/react-dom in devDependencies, but the codebase uses .jsx files, not .tsx. No TypeScript configuration exists.
**Files involved:** package.json
**Why technically problematic:** Installing TypeScript type definitions without using TypeScript adds unnecessary dependencies and increases install time. It also creates confusion about the project's type safety approach.

---

**Title:** Unused 3D Model Assets
**Description:** Three GLB model files exist in public/models (litfass_old.glb, litfass-plane.glb, litfass.glb) but are never loaded or referenced in the codebase.
**Files involved:** public/models/ directory
**Why technically problematic:** Unused assets increase repository size and deployment bundle size. They create confusion about which assets are active and may indicate abandoned experimentation or incomplete feature work.

---

**Title:** Unused Font Asset
**Description:** CorporateEPro-Regular.woff exists in public/fonts but is never referenced in CSS or loaded via @font-face or JavaScript.
**Files involved:** public/fonts/CorporateEPro-Regular.woff
**Why technically problematic:** The font file is included in the build but never used, wasting bandwidth and storage. It suggests incomplete implementation or abandoned design decisions.

---

**Title:** Unused Texture Asset
**Description:** project01.png exists in public/flyers but is never used. The code uses AccessAbility.png and project02.png through project08.png, skipping project01.png.
**Files involved:** public/flyers/project01.png
**Why technically problematic:** Similar to unused models, this increases bundle size unnecessarily. The naming inconsistency (AccessAbility.png vs project01.png) also creates confusion about asset organization.

---

**Title:** Commented Debug Code
**Description:** Console.log statements are commented out in Litfass.jsx (lines 21-22) and a debug prop is commented on AnimatedDecal (line 165).
**Files involved:** src/components/Litfass.jsx
**Why technically problematic:** Commented code suggests incomplete cleanup. It adds noise to the codebase and may indicate abandoned debugging attempts or incomplete feature work.

---

**Title:** Hardcoded Animation Configuration
**Description:** Animation settings (ANIMATION_SETTINGS, CAMERA_SETTINGS) are defined as constants in Experience.jsx but contain commented alternative approaches, suggesting uncertainty about the final implementation.
**Files involved:** src/components/Experience.jsx (lines 19-51, 76-78, 128-129)
**Why technically problematic:** Commented code within configuration objects indicates incomplete decision-making. It creates maintenance burden as future developers must understand why certain approaches were abandoned.

---

**Title:** Inconsistent Asset Naming Convention
**Description:** First texture is named "AccessAbility.png" while others are "project02.png" through "project08.png". project01.png exists but is unused.
**Files involved:** public/flyers/ directory, src/components/Litfass.jsx
**Why technically problematic:** Inconsistent naming makes it difficult to understand the relationship between assets and code. It suggests the first asset was added differently than the others, creating an organizational inconsistency.

---

**Title:** Unused CSS Variables for Mobile Typography
**Description:** CSS variables --font-size-base-mobile and --font-size-large-mobile are defined in index.css but never used in any stylesheet. Media queries use fixed values instead.
**Files involved:** src/index.css (lines 12-13)
**Why technically problematic:** Defined but unused variables create dead code. They suggest an intended responsive design approach that was partially implemented and then abandoned in favor of fixed values in media queries.

---

**Title:** Repetitive Switch Statement Logic
**Description:** The getPosterProperties function in Litfass.jsx uses a large switch statement with 8 nearly identical cases, each returning an object with position and rotation from controls.
**Files involved:** src/components/Litfass.jsx (lines 102-150)
**Why technically problematic:** The repetitive structure is error-prone and difficult to maintain. Adding or modifying poster properties requires changes in multiple places. The pattern suggests a need for data-driven approach rather than imperative switch logic.

---

**Title:** Leva Controls Hidden in Production
**Description:** Leva debug panel is rendered but hidden (`<Leva hidden/>`) in App.jsx. Controls are still functional and reactive, consuming resources.
**Files involved:** src/App.jsx (line 61), src/components/Experience.jsx, src/components/Litfass.jsx
**Why technically problematic:** Hidden UI elements still consume render cycles and memory. The controls create 16 reactive state values that update on every change, even though the UI is not visible. This suggests the controls should be conditionally rendered based on environment rather than hidden.

---

**Title:** No Error Boundaries
**Description:** The application has no React error boundaries to catch and handle errors in the component tree, particularly around 3D rendering which can fail due to asset loading issues.
**Files involved:** Entire application
**Why technically problematic:** If any component throws an error (e.g., failed texture load, GLB parse error), the entire application will crash with a white screen. 3D asset loading is particularly prone to network or parsing errors.

---

**Title:** Vector3 Object Creation in useFrame
**Description:** A new Vector3 object is created every frame in the useFrame hook when isAnimating is true: `new Vector3(...cameraPosition.get())`.
**Files involved:** src/components/Experience.jsx (line 149)
**Why technically problematic:** Creating objects in a render loop (60fps) causes unnecessary garbage collection pressure. The Vector3 could be reused or the lerp could be performed directly on the camera position without creating intermediate objects.

---

**Title:** Missing PropTypes or TypeScript
**Description:** Components receive props but have no type checking. No PropTypes, no TypeScript, no JSDoc type annotations.
**Files involved:** All component files
**Why technically problematic:** Without type checking, prop mismatches or incorrect usage will only be discovered at runtime. This is particularly risky with callback props (onPosterClick, onHoverChange) where the expected signature is only implied by usage.

---

**Title:** Incomplete Project Information
**Description:** Sidebar lists 4 project names (AccessAbility, Tripadvisor Redesign, CareSense, Sonification) but only AccessAbility has modal content. The relationship between sidebar items and 3D posters is unclear.
**Files involved:** src/App.jsx (lines 79-82, 10-22)
**Why technically problematic:** Users cannot understand which sidebar project corresponds to which 3D poster. The sidebar items are not clickable, creating a disconnected user experience. The incomplete content suggests the feature is partially implemented.

---

**Title:** No Loading States for 3D Assets
**Description:** The application loads GLB models and 8 textures but provides no loading indicators or error handling for failed asset loads.
**Files involved:** src/components/Litfass.jsx, src/components/Experience.jsx
**Why technically problematic:** On slow networks, users will see a blank or partially loaded 3D scene with no feedback. Failed asset loads will cause runtime errors without graceful degradation.

---

**Title:** Fixed Canvas Container Width
**Description:** The canvas container uses `width: 150%` with absolute positioning, which may cause horizontal overflow on some viewport sizes.
**Files involved:** src/App.module.css (line 101)
**Why technically problematic:** Fixed percentage widths on absolutely positioned elements can cause layout issues across different screen sizes. The 150% width suggests an attempt to overlay the canvas, but may not work correctly on all devices.

---

**Title:** Unused React Spring Web Dependency
**Description:** @react-spring/web is installed but no imports from this package are found in the codebase. Only @react-spring/three is used.
**Files involved:** package.json
**Why technically problematic:** Unused dependencies increase install time, bundle size (if not tree-shaken), and create confusion about project dependencies. They also need to be kept up-to-date for security, even if unused.

