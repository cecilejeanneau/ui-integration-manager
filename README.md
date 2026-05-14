# Initialize project
```bash
    git init
```

# Set up Vite + React + TypeScript
```bash
    npm create vite@latest
    ### Choose: React + TypeScript
```
```bash    
    cd task-api-manager
    npm install
```

# Add Electron
```bash
    npm install electron --save-dev
    npm install electron-builder --save-dev
    create your electron/main.ts & electron/preload.ts files
```

# Install & configure TailwindCSS (v4)
- Install the v4 packages:
```bash
    npm install -D tailwindcss @tailwindcss/postcss
```
- Create a PostCSS config in the project root as CommonJS (`postcss.config.cjs`):
```js
    module.exports = {
      plugins: {
        "@tailwindcss/postcss": {},
      },
    };
```
- Import Tailwind and define your theme in CSS.
- Add this to `src/assets/style/index.css`:
```css
    @import "tailwindcss";

    @theme {
      /* put your fonts, color tokens, etc. here */
        /* Montserrat used for body text */
        --font-montserrat: "Montserrat", sans-serif;
        /* Roboto used for headings */
        --font-roboto: "Roboto", sans-serif;

        --color-dark-gray: #4c4c4c;
    }
```
- Install normalize.css dependency
```bash
    npm install normalize.css
```
in main.tsx
```js
    import "normalize.css"; // Normalize CSS for consistent styling across browsers
```

# Add Headless UI (for textarea, dialogs, etc.)
```bash
    npm install @headlessui/react
```

# Add React Split Pane
```bash
    npm install react-split-pane
```

# Add forms with React Hook Form
```bash
    npm install react-hook-form
```

# Install local .woff2 Material Symbols Rounded font (offline)
```css
    @font-face {
    font-family: 'Material Symbols Rounded';
    font-style: normal;
    font-weight: 400;
    src: url('/assets/fonts/MaterialSymbolsRounded-Regular.woff2') format('woff2');
    }

    .material-symbols-rounded {
    font-family: 'Material Symbols Rounded';
    font-weight: normal;
    font-style: normal;
    display: inline-block;
    line-height: 1;
    text-transform: none;
    letter-spacing: normal;
    word-wrap: normal;
    white-space: nowrap;
    direction: ltr;
    -webkit-font-feature-settings: 'liga';
    font-feature-settings: 'liga';
    -webkit-font-smoothing: antialiased;
    }
```
- Import this css in main.tsx
```js
    import "./assets/style/material-symbols-rounded.css"; // Material Symbols Rounded font
```

# Install Roboto + Montserrat locally too
- Local fonts (offline): install `@fontsource` packages:
```bash
    npm install @fontsource/montserrat @fontsource/roboto
```
- Import them in `src/main.tsx` or a global CSS file:
```js
    import "@fontsource/montserrat/400.css";
    import "@fontsource/roboto/400.css";
```

# Launch app
```bash
    npx vite or npm run dev
```

# Add a .gitignore
(node_modules, dist, .env, .vite, build artifacts)


```bash
    npm install ws                   # WebSocket library
    npm install -D tsx @types/ws     # run TS directly + type definitions
```


# Build portable Windows EXE (Electron)
Install dependencies and build a portable executable using `electron-builder`:

```bash
    npm install            # install deps (includes electron & electron-builder)
    npm run build          # build production web assets (tsc + vite build)
    npm run dist:portable  # run electron-builder --win portable
```

# Useful npm scripts (in `task-api-manager/package.json`):
```bash
    npm run dev            # start Vite dev server
    npm run build          # compile TypeScript and build production assets
    npm run preview        # serve the production build locally
    npm run electron       # launch Electron (for local testing)
    npm run dist:portable  # build a portable Windows .exe with electron-builder
    npm run demo           # start demo server (ws://localhost:3000)
    # Override the port:
    # - Windows PowerShell:
    # ```powershell
        # $env:PORT=4000; npm run demo
    # ```

    npm run lint           # run ESLint
```
- Use `npm run preview` to validate the app UI before packaging.

