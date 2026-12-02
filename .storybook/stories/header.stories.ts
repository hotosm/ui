import type { Meta, StoryObj } from "@storybook/web-components";
import { html } from "lit";

import "../../src/hotosm-ui";

const oneTab = [{ label: "ONE TAB ONLY", clickEvent: () => {} }];
const twoTab = [
  {
    label: "Projects",
    clickEvent: async () => {
      alert("Going to projects page");
    },
  },
  {
    label: "Organisations",
    clickEvent: async () => {
      alert("Going to organisations page");
    },
  },
  {
    label: "Test",
    clickEvent: async () => {
      alert("Going to test page");
    },
  },
];
const threeTab = Array.from({ length: 3 }, (_, index) => ({
  label: `TAB Number ${index + 1}`,
  clickEvent: () => {},
}));
const fourTab = Array.from({ length: 4 }, (_, index) => ({
  label: `TAB Number ${index + 1}`,
  clickEvent: () => {},
}));
const fiveTab = Array.from({ length: 5 }, (_, index) => ({
  label: `TAB Number ${index + 1}`,
  clickEvent: () => {},
}));

// Tasking Manager-style nav items (many tabs to test overflow/scroll)
const tmTabs = [
  { label: "Explore projects", clickEvent: () => alert("Explore projects"), href: "/explore" },
  {
    label: "My contributions",
    clickEvent: () => alert("My contributions"),
    href: "/contributions",
  },
  { label: "Manage", clickEvent: () => alert("Manage"), href: "/manage" },
  { label: "Learn", clickEvent: () => alert("Learn"), href: "/learn/map" },
  { label: "About", clickEvent: () => alert("About"), href: "/about" },
  { label: "Support", clickEvent: () => alert("Support"), href: "/support" },
];

const meta: Meta = {
  title: "Header",
  component: "hot-header",
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    title: { control: "text" },
    size: {
      control: { type: "select" },
      options: ["s", "m", "l"],
    },
    drawer: { control: "boolean" },
    tabsCenterAlign: { control: "boolean" },
    selectedTab: {
      options: [0, 1, 2, 3, 4, 5],
      control: {
        type: "select",
      },
    },
    activeTabIndex: {
      description:
        "Index of the tab showing the underline. Set this from the host app when the URL cannot be matched (e.g. hash routing).",
      options: [0, 1, 2, 3, 4, 5],
      control: {
        type: "select",
      },
    },
    tabs: {
      options: ["1 Tab", "2 Tabs", "3 Tabs", "4 Tabs", "5 Tabs", "6 Tabs (TM-style)"],
      mapping: {
        "1 Tab": oneTab,
        "2 Tabs": twoTab,
        "3 Tabs": threeTab,
        "4 Tabs": fourTab,
        "5 Tabs": fiveTab,
        "6 Tabs (TM-style)": tmTabs,
      },
      control: {
        type: "radio",
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/**
 * The header exposes an `auth` slot in the top-right corner.
 * Drop any auth web component (e.g. <hotosm-auth>) into that slot and it
 * will appear alongside the drawer button without any coupling to the header.
 *
 * This story uses a plain button as a stand-in to show placement.
 */
export const WithAuthSlot: Story = {
  args: {
    title: "HOTOSM Tools",
    size: "s",
    drawer: true,
  },
  render: (args) => {
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"
        ?drawer=${args.drawer}
        .drawerLinks=${[
          { label: "Learn", href: "/learn" },
          { label: "About", href: "/about" },
          { label: "Support", href: "/support" },
          { label: "Download Custom ODK Collect", href: "/download" },
        ]}
      >
        <!-- Slot in your auth component here, e.g.: <hotosm-auth slot="auth" api-url="https://dev.login.hotosm.org"></hotosm-auth> -->
        <button slot="auth" style="padding: 6px 14px; border-radius: 4px; background: #d73f3f; color: white; border: none; cursor: pointer; font-size: 0.875rem;">
          Login (placeholder)
        </button>
      </hot-header>

      <div style="padding: 20px;">
        <h2>Header with auth slot</h2>
        <p>
          The header provides an <code>auth</code> slot in the top-right corner.
          Replace the placeholder button with <code>&lt;hotosm-auth slot="auth" ...&gt;</code>
          (or any other auth component) - the header has no opinion on the implementation.
        </p>
      </div>
    `;
  },
};

/**
 * Demonstrates the four right-side slots: `lang` and `auth` for the desktop
 * right rail, and `drawer-lang` / `drawer-auth` for the mobile drawer.
 *
 * Resize below 769 px: the right-rail slots disappear, the hamburger
 * appears, and the drawer surfaces the lang + auth controls.
 */
export const WithLangAndAuth: Story = {
  args: {
    title: "Tasking Manager",
    size: "s",
    drawer: false,
    tabs: "6 Tabs (TM-style)",
    selectedTab: 0,
  },
  render: (args) => {
    const langBtnStyle =
      "display: inline-flex; align-items: center; gap: 6px; padding: 4px 8px; border: none; background: transparent; color: #1f2937; font-size: 0.95rem; font-family: inherit; cursor: pointer;";
    const langCaret = html`
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" style="flex-shrink: 0">
        <path
          d="M1 3l4 4 4-4"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    `;
    const loginBtnStyle =
      "padding: 6px 14px; border-radius: 4px; background: #d73f3f; color: white; border: none; cursor: pointer; font-size: 0.875rem;";
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"
        ?drawer=${args.drawer}
        .tabs=${args.tabs}
        selectedTab=${args.selectedTab}
        .drawerLinks=${[
          { label: "Learn", href: "/learn" },
          { label: "About", href: "/about" },
          { label: "Support", href: "/support" },
        ]}
      >
        <button slot="lang" style="${langBtnStyle}">English ${langCaret}</button>
        <button slot="auth" style="${loginBtnStyle}">Log in</button>

        <button slot="drawer-lang" style="${langBtnStyle}; width: 100%; justify-content: space-between;">
          English ${langCaret}
        </button>
        <button slot="drawer-auth" style="${loginBtnStyle}; width: 100%;">Log in</button>
      </hot-header>

      <div style="padding: 20px;">
        <h2>Header with lang + auth slots</h2>
        <p>
          Wide viewports show the lang picker and login button in the right rail.
          Resize below 769 px and they move into the drawer alongside the nav items.
        </p>
        <p>
          Note: each slot only renders once, so the host app must provide content
          for the desktop slots (<code>lang</code>, <code>auth</code>) and the
          drawer slots (<code>drawer-lang</code>, <code>drawer-auth</code>) separately.
        </p>
      </div>
    `;
  },
};

export const WithoutAuth: Story = {
  args: {
    title: "HOTOSM Tools",
    size: "s",
    drawer: true,
  },
  render: (args) => {
    return html`
      <hot-header
        id="hot-header-component"
        title="${args.title}"
        size="${args.size}"
        ?drawer=${args.drawer}
      ></hot-header>

      <div style="padding: 20px;">
        <h2>Header without auth component</h2>
        <p>When nothing is placed in the <code>auth</code> slot, the top-right corner is empty.</p>
      </div>
    `;
  },
};

export const WithNav: Story = {
  args: {
    title: "OpenAerialMap",
    size: "m",

    drawer: true,
    tabs: "5 Tabs",
    selectedTab: 0,
  },
  render: (args) => {
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"

        ?drawer=${args.drawer}
        style="max-width: 900px; margin-inline: auto; display: block;"
        .tabs=${args.tabs}
        selectedTab=${args.selectedTab}
      ></hot-header>

      <div style="padding: 20px;">
        <h2>Header with navigation tabs</h2>
        <p>Resize the canvas width to see navigation arrows appear when tabs overflow.</p>
      </div>
    `;
  },
};

const submenuTabs = [
  { label: "Home", clickEvent: () => {} },
  { label: "About", clickEvent: () => {} },
  {
    label: "Projects",
    clickEvent: () => {},
    items: [
      { label: "Explore", clickEvent: () => {} },
      { label: "Create", clickEvent: () => {} },
    ],
  },
];

/**
 * A tab with `items` opens a submenu on hover, on the first tap, or with
 * ArrowDown. The mobile drawer lists the items under their tab.
 */
export const WithSubmenu: Story = {
  args: {
    title: "My App",
    size: "s",
    tabsCenterAlign: true,
    selectedTab: 2,
  },
  render: (args) => {
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"
        ?tabs-center-align=${args.tabsCenterAlign}
        .tabs=${submenuTabs}
        selectedTab=${args.selectedTab}
      ></hot-header>
      <div style="padding: 20px;">
        <h2>Header with a submenu</h2>
      </div>
    `;
  },
};

/**
 * Mimics the Tasking Manager header at various sizes.
 * Resize the viewport to test responsive behaviour.
 */
export const SmallWithNav: Story = {
  args: {
    title: "Tasking Manager",
    size: "s",

    drawer: true,
    tabs: "6 Tabs (TM-style)",
    selectedTab: 0,
  },
  render: (args) => {
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"

        ?drawer=${args.drawer}
        .tabs=${args.tabs}
        selectedTab=${args.selectedTab}
        .drawerLinks=${[
          { label: "Learn", href: "/learn" },
          { label: "About", href: "/about" },
          { label: "Support", href: "/support" },
        ]}
      ></hot-header>
      <div style="padding: 20px;">
        <h2>Small header - Tasking Manager style</h2>
      </div>
    `;
  },
};

export const MediumWithNav: Story = {
  args: {
    title: "Tasking Manager",
    size: "m",

    drawer: true,
    tabs: "6 Tabs (TM-style)",
    selectedTab: 0,
  },
  render: (args) => {
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"

        ?drawer=${args.drawer}
        .tabs=${args.tabs}
        selectedTab=${args.selectedTab}
        .drawerLinks=${[
          { label: "Learn", href: "/learn" },
          { label: "About", href: "/about" },
          { label: "Support", href: "/support" },
        ]}
      ></hot-header>
      <div style="padding: 20px;">
        <h2>Medium header</h2>
        <p>Logo should be visibly larger than the small variant.</p>
      </div>
    `;
  },
};

export const LargeWithNav: Story = {
  args: {
    title: "Tasking Manager",
    size: "l",

    drawer: true,
    tabs: "6 Tabs (TM-style)",
    selectedTab: 0,
  },
  render: (args) => {
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"

        ?drawer=${args.drawer}
        .tabs=${args.tabs}
        selectedTab=${args.selectedTab}
        .drawerLinks=${[
          { label: "Learn", href: "/learn" },
          { label: "About", href: "/about" },
          { label: "Support", href: "/support" },
        ]}
      ></hot-header>
      <div style="padding: 20px;">
        <h2>Large header</h2>
        <p>Logo should be the largest of the three size variants.</p>
      </div>
    `;
  },
};

/**
 * Constrained width to force nav overflow and test arrow scrolling.
 */
export const NavOverflowTest: Story = {
  args: {
    title: "Tasking Manager",
    size: "m",

    drawer: true,
    tabs: "6 Tabs (TM-style)",
    selectedTab: 0,
  },
  render: (args) => {
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"

        ?drawer=${args.drawer}
        style="max-width: 700px; margin-inline: auto; display: block;"
        .tabs=${args.tabs}
        selectedTab=${args.selectedTab}
      ></hot-header>
      <div style="max-width: 700px; margin-inline: auto; padding: 20px;">
        <h2>Nav overflow / scroll controls test</h2>
        <p>
          The header is constrained to 700px to force tab overflow. Scrolling is
          handled by <code>wa-tab-group</code>, which shows its own scroll
          buttons at each end only while the tabs overflow - the header styles
          them via <code>::part(scroll-button)</code> rather than running a
          second set of arrows.
        </p>
      </div>
    `;
  },
};

/**
 * Centre-aligned navigation tabs (opt-in via tabs-center-align).
 */
export const CenteredTabs: Story = {
  args: {
    title: "Tasking Manager",
    size: "m",
    drawer: true,
    tabsCenterAlign: true,
    tabs: "3 Tabs",
    selectedTab: 0,
  },
  render: (args) => {
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"
        ?drawer=${args.drawer}
        ?tabs-center-align=${args.tabsCenterAlign}
        .tabs=${args.tabs}
        selectedTab=${args.selectedTab}
      ></hot-header>
      <div style="padding: 20px;">
        <h2>Centre-aligned tabs</h2>
        <p>Toggle <code>tabsCenterAlign</code> to switch between left and centre alignment.</p>
      </div>
    `;
  },
};

/**
 * No explicit drawer prop, but tabs exist - the hamburger auto-appears on mobile.
 * Resize the viewport below 769 px to see the drawer button.
 */
export const AutoMobileDrawer: Story = {
  args: {
    title: "Tasking Manager",
    size: "m",
    drawer: false,
    tabs: "6 Tabs (TM-style)",
    selectedTab: 0,
  },
  render: (args) => {
    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"
        ?drawer=${args.drawer}
        .tabs=${args.tabs}
        selectedTab=${args.selectedTab}
        .drawerLinks=${[
          { label: "Learn", href: "/learn" },
          { label: "About", href: "/about" },
        ]}
      ></hot-header>
      <div style="padding: 20px;">
        <h2>Auto mobile drawer</h2>
        <p>
          <code>drawer</code> is <strong>false</strong>, but tabs are present.
          Resize below 769 px - a hamburger button auto-appears so mobile users
          can still navigate.
        </p>
      </div>
    `;
  },
};

/**
 * Interactive demo of the active-tab URL sync.
 *
 * Click the route buttons below the header to simulate SPA / htmx navigation
 * via history.pushState. The header listens for the resulting
 * "hot-locationchange" event and moves the active tab indicator automatically.
 */
export const ActiveTabUrlSync: Story = {
  args: {
    title: "Tasking Manager",
    size: "m",
    drawer: true,
    tabs: "6 Tabs (TM-style)",
    selectedTab: 0,
  },
  render: (args) => {
    const routes = [
      { path: "/explore", label: "Go to /explore" },
      { path: "/contributions", label: "Go to /contributions" },
      { path: "/manage", label: "Go to /manage" },
      { path: "/learn/map", label: "Go to /learn/map" },
      { path: "/about", label: "Go to /about" },
      { path: "/support", label: "Go to /support" },
      // Nested route: matches the /manage tab on a segment boundary
      { path: "/manage/teams/42", label: "Go to /manage/teams/42" },
      // Near miss: /aboutus matches no tab and clears the highlight.
      { path: "/aboutus", label: "Go to /aboutus" },
    ];

    function navigate(path: string) {
      // Simulate SPA navigation through the header's history listener.
      history.pushState(null, "", path);
    }

    return html`
      <hot-header
        title="${args.title}"
        size="${args.size}"
        ?drawer=${args.drawer}
        .tabs=${args.tabs}
        selectedTab=${args.selectedTab}
        .drawerLinks=${[
          { label: "Learn", href: "/learn" },
          { label: "About", href: "/about" },
        ]}
      ></hot-header>
      <div style="padding: 20px;">
        <h2>Active tab ↔ URL sync</h2>
        <p>
          Click a button to simulate <code>history.pushState</code>.
          The header picks up the <code>hot-locationchange</code> event and
          moves the active tab indicator to the matching route.
        </p>
        <p style="font-size: 0.9rem;">
          Matching is exact first, then longest prefix ending on a path segment
          boundary: <code>/manage/teams/42</code> activates <b>Manage</b>, while
          <code>/aboutus</code> matches nothing and clears the active tab.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;">
          ${routes.map(
            (r) => html`
              <button
                style="padding: 6px 14px; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; background: #f9f9f9;"
                @click=${() => navigate(r.path)}
              >
                ${r.label}
              </button>
            `,
          )}
        </div>
        <p style="margin-top: 12px; font-size: 0.85rem; color: #666;">
          Current path: <code id="current-path">${typeof window !== "undefined" ? window.location.pathname : "/"}</code>
          <br/>
          <em>Note: the path shown above updates on click but the display only reflects
          the last pushState - refresh the page to reset.</em>
        </p>
      </div>

      <script type="module">
        // Keep the "current path" label up to date after each pushState
        window.addEventListener('hot-locationchange', () => {
          const el = document.getElementById('current-path');
          if (el) el.textContent = window.location.pathname;
        });
      </script>
    `;
  },
};

/**
 * Host-controlled active tab, for apps whose routing never changes
 * `window.location.pathname` (hash routers, in-page client routers).
 *
 * The tabs carry no `href`, so the built-in URL sync stays out of the way and
 * `activeTabIndex` is entirely owned by the host app. Use the `activeTabIndex`
 * control in the toolbar, or the buttons below, to move the underline.
 */
export const ActiveTabControlled: Story = {
  args: {
    title: "XLSForm Builder",
    size: "s",
    activeTabIndex: 0,
  },
  render: (args) => {
    // A real app would derive this from its router.
    const routes = ["#/", "#/upload", "#/builder"];

    const setActive = (index: number) => {
      const header = document.querySelector<HTMLElement & { activeTabIndex: number }>(
        "#controlled-header",
      );
      if (header) header.activeTabIndex = index;
    };

    const tabs = routes.map((route, index) => ({
      label: ["Home", "Upload", "Builder"][index],
      // The app navigates, then pushes the new index into the header.
      clickEvent: () => setActive(index),
    }));

    return html`
      <hot-header
        id="controlled-header"
        title="${args.title}"
        size="${args.size}"
        .tabs=${tabs}
        .activeTabIndex=${args.activeTabIndex}
      ></hot-header>

      <div style="padding: 20px;">
        <h2>Host-controlled active tab</h2>
        <p>
          These tabs have no <code>href</code>, so the URL sync ignores them and
          the host app owns <code>activeTabIndex</code>. This is the pattern for
          hash-based routers, where <code>window.location.pathname</code> never
          changes.
        </p>
        <p>
          Use the <code>activeTabIndex</code> control in the toolbar, click a tab,
          or use the buttons below - setting either <code>activeTabIndex</code> or
          <code>selectedTab</code> is enough, the header keeps the two in step.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;">
          ${routes.map(
            (route, index) => html`
              <button
                style="padding: 6px 14px; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; background: #f9f9f9;"
                @click=${() => setActive(index)}
              >
                Go to ${route}
              </button>
            `,
          )}
        </div>
      </div>
    `;
  },
};
