# HOTOSM UI - Header Component (`hot-header`)

Shared web component providing a branded HOT header with optional navigation
tabs, a drawer, and login modal. It is built with Lit and uses WebAwesome
primitives.

- Tag: `hot-header`
- Module: `@hotosm/ui`
- Depends on: `@awesome.me/webawesome`

## Installation

```bash
pnpm add @hotosm/ui @awesome.me/webawesome@3.11.0
```

> Important: Pin WebAwesome to the version used by this package to avoid
> incompatibilities.

## Global setup (theming + CSS)

1. Add WebAwesome theme classes to your root HTML element:

```html
<html class="hot-theme-light wa-theme-default wa-palette-hotosm"></html>
```

1. Import the HOT UI CSS once in your app (preferred: bundle CSS):

```js
// main.ts / main.js
import "@hotosm/ui/dist/style.css";
```

This CSS bundles:

- WebAwesome base styles
- HOT theme variables (`hot.css`)
- WebAwesome overrides (`hot-wa.css`)

The header automatically injects HOT variables into WebAwesome components
inside its Shadow DOM. No extra setup is required for styling.

## Usage

### Register the component

- All components bundle (recommended):

```js
import "@hotosm/ui/dist/hotosm-ui.js";
```

- Or only the header:

```js
// Logo required as default in header, unless override
import "@hotosm/ui/dist/components/logo/logo.js";
import "@hotosm/ui/dist/components/header/header.js";
```

### Active tab (nav highlighting)

For path-based routing, add an `href` to each tab. The header selects the best
match for the current URL and updates after browser, SPA, and htmx navigation.
Nested paths match their parent tab, but only on path boundaries. External
links and tabs without an `href` are ignored.

Giving any tab a same-origin `href` opts the header into URL-driven mode, where
the URL is authoritative: a URL matching no tab clears the highlight rather than
leaving the previous page's tab lit. It also installs a one-time patch on
`history.pushState` / `replaceState` so client-side routers are picked up. The
patch only forwards to the originals and is never installed for headers whose
tabs have no `href`.

```js
hdr.tabs = [
  { label: "Projects", href: "/projects", clickEvent: openProjects },
  { label: "About", href: "/about", clickEvent: openAbout },
];
```

Call `hdr.syncActiveTab()` after navigation that does not update browser
history.

For hash routing or custom routers, omit `href` and update the tab indexes from
the host app. Nothing in the header overrides that, and `-1` means no tab is
highlighted - useful for a "not found" route:

```js
hdr.activeTabIndex = activeIndex; // selectedTab follows automatically
```

Clicking or using the keyboard also updates the active tab.

### Submenus

Give a tab `items` to open a submenu under it, one level deep:

```js
hdr.tabs = [
  { label: "About", href: "/about", clickEvent: openAbout },
  {
    label: "Projects",
    href: "/projects",
    clickEvent: openProjects,
    items: [
      { label: "Explore", href: "/projects/explore" },
      { label: "Create", href: "/projects/create" },
    ],
  },
];
```

- Mouse: opens on hover; clicking the tab still runs its own `clickEvent`.
- Touch: the first tap opens it and the second runs the tab's `clickEvent`.
- Keyboard: ArrowDown opens it, ArrowUp / ArrowDown move, Escape closes it.
- Mobile drawer: the items are listed under their tab, already open.

An item with an `href` is a link. Add a `clickEvent` to navigate another way,
e.g. with a client-side router. A same-origin `href` also highlights the item's
tab, by the rules above.

### HTML (bundler)

```html
<!-- index.html -->
<html class="hot-theme-light wa-theme-default wa-palette-hotosm">
  <head>
    <script type="module">
      import "@hotosm/ui/dist/style.css";
      import "@hotosm/ui/dist/components/logo/logo.js";
      import "@hotosm/ui/dist/components/header/header.js";
    </script>
  </head>
  <body>
    <hot-header id="hdr" title="My App" size="s" drawer></hot-header>

    <script>
      const hdr = document.getElementById("hdr");

      // Map complex props via JS properties
      hdr.defaultLoginIcon = "user";

      // Logo needs to be provided
      hdr.logo = "{logo_url}";

      // Tabs must be provided as functions from JS
      hdr.tabs = [
        {
          label: "Learn",
          clickEvent: () => (location.href = "https://hotosm.github.io/fmtm"),
        },
        {
          label: "About",
          clickEvent: () => (location.href = "https://docs.fmtm.dev/about/about/"),
        },
        {
          label: "Support",
          clickEvent: () => (location.href = "https://github.com/hotosm/fmtm/issues/"),
        },
      ];
      hdr.activeTabIndex = 0;

      // Drawer links
      hdr.drawerLinks = [
        { label: "Learn", href: "https://hotosm.github.io/fmtm" },
        { label: "About", href: "https://docs.fmtm.dev/about/about/" },
        { label: "Support", href: "https://github.com/hotosm/fmtm/issues/" },
        {
          label: "Download Custom ODK Collect",
          href:
            "https://github.com/hotosm/odkcollect/releases/download/" +
            "v2024.3.5-entity-select/ODK-Collect-v2024.3.5-HOTOSM-FMTM.apk",
        },
      ];

      // Events
      hdr.addEventListener("login", () => {
        console.log("Login event dispatched");
      });

      hdr.addEventListener("tab-change", (e) => {
        console.log("tab-change", e.detail);
      });
    </script>
  </body>
</html>
```

### HTML (CDN-only)

Load the raw dist files, with an import map for the bare
`@awesome.me/webawesome/...` imports in `webawesome-all.js` (not
jsDelivr's `/+esm` URLs - see README "Via CDN / Plain HTML / HTMX").
`wa-cloak` hides the page until all custom elements are defined (2s max):

<!-- markdownlint-disable MD013 -->

```html
<!DOCTYPE html>
<html class="wa-theme-default wa-palette-hotosm wa-cloak">
  <head>
    <meta charset="UTF-8" />
    <title>HOT Header - HTML demo</title>

    <!-- WebAwesome base styles + HOT theme, self-contained.
         Fonts are not bundled - see README "Fonts". -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hotosm/ui@3.0.0/dist/style.css" />

    <script type="importmap">
      {
        "imports": {
          "@awesome.me/webawesome/dist/components/": "https://cdn.jsdelivr.net/npm/@awesome.me/webawesome@3.11.0/dist-cdn/components/"
        }
      }
    </script>

    <!-- Register every wa-* element, then the hot-* components -->
    <script
      type="module"
      src="https://cdn.jsdelivr.net/npm/@hotosm/ui@3.0.0/dist/webawesome-all.js"
    ></script>
    <script
      type="module"
      src="https://cdn.jsdelivr.net/npm/@hotosm/ui@3.0.0/dist/hotosm-ui.js"
    ></script>
  </head>
  <body>
    <hot-header id="hdr" title="Field TM" size="s" drawer show-login></hot-header>

    <script>
      const hdr = document.getElementById("hdr");

      // Boolean props default to false.
      // Include attributes in HTML when true (e.g. drawer, show-login, tabs-center-align).
      hdr.defaultLoginIcon = "user";

      // Logo needs to be provided
      hdr.logo = "{logo_url}";

      // Tabs must be provided as functions from JS
      hdr.tabs = [
        {
          label: "Learn",
          clickEvent: () => (location.href = "https://hotosm.github.io/fmtm"),
        },
        {
          label: "About",
          clickEvent: () => (location.href = "https://docs.fmtm.dev/about/about/"),
        },
        {
          label: "Support",
          clickEvent: () => (location.href = "https://github.com/hotosm/fmtm/issues/"),
        },
      ];
      hdr.activeTabIndex = 0;

      // Drawer links
      hdr.drawerLinks = [
        { label: "Learn", href: "https://hotosm.github.io/fmtm" },
        { label: "About", href: "https://docs.fmtm.dev/about/about/" },
        { label: "Support", href: "https://github.com/hotosm/fmtm/issues/" },
        {
          label: "Download Custom ODK Collect",
          href:
            "https://github.com/hotosm/odkcollect/releases/download/" +
            "v2024.3.5-entity-select/ODK-Collect-v2024.3.5-HOTOSM-FMTM.apk",
        },
      ];

      // Events
      hdr.addEventListener("login", () => {
        console.log("Login event dispatched");
      });

      hdr.addEventListener("tab-change", (e) => {
        console.log("tab-change", e.detail);
      });
    </script>
  </body>
</html>
```

<!-- markdownlint-enable MD013 -->

### React

```jsx
// AppHeader.tsx / AppHeader.jsx
import { useEffect, useRef } from "react";
import "@hotosm/ui/dist/style.css";
import "@hotosm/ui/dist/hotosm-ui.js";

export default function AppHeader() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.tabs = [
      { label: "Home", clickEvent: () => console.log("to /") },
      { label: "Projects", clickEvent: () => console.log("to /projects") },
      { label: "About", clickEvent: () => console.log("to /about") },
    ];
    el.activeTabIndex = 0;
    el.drawerLinks = [
      { label: "Support", href: "https://example.com/support" },
      { label: "Docs", href: "https://example.com/docs" },
    ];
    el.showLogin = true;

    const onTabChange = (e) => console.log("tab-change", e.detail);
    const onLogin = () => console.log("login clicked");
    el.addEventListener("tab-change", onTabChange);
    el.addEventListener("login", onLogin);

    return () => {
      el.removeEventListener("tab-change", onTabChange);
      el.removeEventListener("login", onLogin);
    };
  }, []);

  return <hot-header ref={ref} title="My App" size="s" />;
}
```

TypeScript note: add an intrinsic element type if needed:

<!-- markdownlint-disable MD013 -->

```ts
declare global {
  namespace JSX {
    interface IntrinsicElements {
      "hot-header": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        title?: string;
        size?: "s" | "m" | "l";
        showLogin?: boolean | string;
      };
    }
  }
}
```

<!-- markdownlint-enable MD013 -->

### Svelte

```svelte
<!-- AppHeader.svelte -->
<script lang="ts">
  import '@hotosm/ui/dist/style.css';
  import '@hotosm/ui/dist/hotosm-ui.js';
  import { onMount } from 'svelte';

  let headerEl: HTMLElement | null = null;

  onMount(() => {
    if (!headerEl) return;
    (headerEl as any).tabs = [
      { label: 'Home', clickEvent: () => console.log('to /') },
      { label: 'Projects', clickEvent: () => console.log('to /projects') },
      { label: 'About', clickEvent: () => console.log('to /about') }
    ];
    (headerEl as any).activeTabIndex = 0;
    (headerEl as any).drawerLinks = [
      { label: 'Support', href: 'https://example.com/support' },
      { label: 'Docs', href: 'https://example.com/docs' }
    ];
  });

  function onLogin() {
    console.log('login clicked');
  }

  function onTabChange(e: CustomEvent) {
    console.log('tab-change', e.detail);
  }
</script>

<hot-header
  bind:this={headerEl}
  title="My App"
  size="s"
  show-login
  on:login={onLogin}
  on:tab-change={onTabChange}
/>
```

## API

### Properties

- title: string - Text title shown next to the logo
- logo: string | URL - Image URL for the logo (optional)
- size: 's' | 'm' | 'l' - Header height variant (long forms still accepted, deprecated)
- drawer: boolean (default false) - Show the drawer button
- drawerLinks: Array<{ label: string; href: string }>
- tabs: Array<{ label: string; clickEvent?: () => void; href?: string;
  items?: Array<...> }> -
  `href` enables active-tab detection from the URL; `items` adds a submenu of
  entries with the same `label`, `clickEvent` and `href`
- activeTabIndex: number - Index of the active tab (0-based, `-1` for none)
- selectedTab: number - Alias of `activeTabIndex`. The two are one piece of
  state: set either, before or after the element is connected, and the other
  follows
- tabsCenterAlign: boolean (default false) - Centre-align navigation tabs
- showLogin: boolean - Shows a "Login" button and modal

Notes:

- In plain HTML, booleans are presence-based. Omit the attribute for false,
  include it for true (e.g., `show-login`, `drawer`, `tabs-center-align`).
- Arrays and functions must be assigned as properties from JS (attributes are
  strings).

### Methods

- syncActiveTab() - Re-match the active tab against the current URL. Called
  automatically on first render and on history changes; call it manually after
  navigating without touching `history`.

### Slots

- `lang` - language picker shown in the right rail on desktop. Hidden on
  mobile (≤ 768 px); use `drawer-lang` to surface the same control inside
  the sidebar.
- `auth` - login / profile component shown in the right rail on desktop.
  Hidden on mobile; use `drawer-auth` for the sidebar copy.
- `drawer-lang` - language picker rendered inside the drawer on mobile.
  Hidden on desktop.
- `drawer-auth` - login / profile rendered inside the drawer on mobile.
  Hidden on desktop.

Each named slot only renders once in the Shadow DOM, so to have a control
appear both in the right rail (desktop) and in the drawer (mobile) the host
app must supply the content twice - once with the desktop slot name and
once with the matching `drawer-*` name.

```html
<hot-header>
  <my-lang-picker slot="lang"></my-lang-picker>
  <my-login-btn slot="auth"></my-login-btn>
  <my-lang-picker slot="drawer-lang"></my-lang-picker>
  <my-login-btn slot="drawer-auth"></my-login-btn>
</hot-header>
```

### Events

- tab-change - Fired when a tab is selected
  - detail: `{ selectedIndex: number, previousIndex: number,
tab: { label, clickEvent } }`
- login - Fired when the "Login" button is clicked

## Styling

The header is styled with Shadow DOM CSS using the HOT design variables.
Override styles primarily via CSS variables.

### Per-instance overrides

```css
/* Scope overrides to a specific header */
hot-header {
  /* Colors */
  --hot-color-red-500: #e11d48;
  --hot-color-neutral-950: #0f172a;

  /* Typography & spacing */
  --hot-font-size-medium: 0.95rem;
  --hot-spacing-4x-large: 4rem; /* affects header size variants */
}
```

### Global theme tweaks

```css
:root {
  --hot-color-primary-500: #ef4444;
  --hot-font-sans: Inter, system-ui, sans-serif;
}
```

### Targeting specific affordances

- Active tab underline color (via tokens used by internal rules):

```css
hot-header {
  --hot-color-red-500: #dc2626;
}
```

- Login modal look (the dialog reads CSS variables):

```css
hot-header {
  --width: 32rem;
  --border-radius: 12px;
  --background-color: white;
}
```

Notes:

- Internal classes (e.g., `.header--tab::part(tab)`) are inside Shadow DOM;
  prefer variable overrides.
- WebAwesome parts are styled inside the component; use tokens/variables
  instead of trying to pierce Shadow DOM from outside.

## How styling works (behind the scenes)

- `@hotosm/ui/dist/style.css` defines HOT tokens/variables and maps them to
  WebAwesome variables.
- The header imports WebAwesome elements (tabs, button, drawer, dialog) and
  automatically injects HOT variables into their Shadow DOM, so variants like
  `variant="brand"` use HOT colors.

## Troubleshooting

- Booleans not applying from HTML: use kebab-case presence attributes
  (`show-login`, `drawer`, `tabs-center-align`) and avoid `="true"`/`="false"`.
- Tabs don't navigate: `tabs` need `clickEvent` functions. Ensure you assign
  the array as a property, not as an attribute string.
- Styles not taking effect: confirm you imported `@hotosm/ui/dist/style.css`
  and have the required WebAwesome classes on `<html>`.
