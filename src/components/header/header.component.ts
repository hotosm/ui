// Dynamic imports: resolved by bundlers, ignored gracefully for CDN usage
// where webawesome.loader.js registers all wa-* elements globally.
Promise.allSettled([
  import("@awesome.me/webawesome/dist/components/tab-group/tab-group.js"),
  import("@awesome.me/webawesome/dist/components/icon/icon.js"),
  import("@awesome.me/webawesome/dist/components/drawer/drawer.js"),
  import("@awesome.me/webawesome/dist/components/dropdown/dropdown.js"),
  import("@awesome.me/webawesome/dist/components/dropdown-item/dropdown-item.js"),
  import("@awesome.me/webawesome/dist/components/popup/popup.js"),
]);

import { LitElement, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { CSSResultGroup, PropertyValues } from "lit";

import { headerVariants, type sizes, styles } from "./header.styles.js";
import registerBundledIcons from "../icons.js";

registerBundledIcons();

interface MenuItem {
  label: string;
  /** Optional click handler for the tab */
  clickEvent?: () => void;
  /** Optional href used to auto-detect the active tab from the current URL */
  href?: string;
  /** Optional submenu, one level deep. Opens over a tab and is listed in the drawer. */
  items?: SubmenuItem[];
}

type SubmenuItem = Omit<MenuItem, "items">;

/** Long enough to move the mouse from a tab into its submenu. */
const SUBMENU_CLOSE_DELAY_MS = 150;

export class Header extends LitElement {
  static styles: CSSResultGroup = [styles];

  name = "hot-header";

  /** Use a text-based title in the header. */
  @property({ type: String })
  accessor title: string = "";

  /** Optional tagline text shown in the top header bar. */
  @property({ type: String, attribute: "top-tagline" })
  accessor topTagline: string = "Mapping our world together";

  /** Optional label for the website link in the top header bar. */
  @property({ type: String, attribute: "top-link-label" })
  accessor topLinkLabel: string = "Humanitarian OpenStreetMap Team Website";

  /** Optional href for the website link in the top header bar. */
  @property({ type: String, attribute: "top-link-href" })
  accessor topLinkHref: string = "https://www.hotosm.org";

  /** Display a logo on the left of the header. */
  @property({ type: String })
  accessor logo: string | URL = "";

  /** Add a drawer icon with a click event to e.g. open a sidebar. */
  @property({ type: Boolean })
  accessor drawer: boolean = false;

  /** Array of menu items to include as navigation tabs. */
  @property({ type: Array })
  accessor tabs: MenuItem[] = [];

  /** Array of links to include in the drawer. */
  @property({ type: Array })
  accessor drawerLinks: Array<{ label: string; href: string }> = [];

  /** Size of toolbar vertically. Prefer "s" | "m" | "l"; long forms are deprecated. */
  @property({ type: String })
  accessor size: sizes = "s";

  /** Both spellings must behave identically, so resolve to the short form once. */
  private get sizeShort(): "s" | "m" | "l" {
    const long = { small: "s", medium: "m", large: "l" } as const;
    return long[this.size as keyof typeof long] ?? (this.size as "s" | "m" | "l");
  }

  /** Centre-align navigation tabs instead of the default left alignment. */
  @property({ type: Boolean, attribute: "tabs-center-align" })
  accessor tabsCenterAlign: boolean = false;

  /** Index of the selected tab. */
  @property({ type: Number })
  accessor selectedTab: number = 0;
  /** Index of the active tab (0-based). Use this to control which tab is active for any number of tabs. */
  @property({ type: Number })
  accessor activeTabIndex: number = 0;

  /** Index of the tab whose submenu is open, or -1. */
  @state()
  private accessor _openSubmenu: number = -1;

  private _submenuCloseTimer: ReturnType<typeof setTimeout> | undefined;

  /** Focus the submenu once it shows; hidden items cannot take focus. */
  private _focusSubmenu = false;

  /** Click events do not say what pointer caused them in every browser. */
  private _lastPointerType = "";

  /** Bound handler references for cleanup in disconnectedCallback */
  private _boundLocationSync: (() => void) | null = null;
  private _desktopQuery: MediaQueryList | null = null;
  private _boundDesktopChange: ((e: MediaQueryListEvent) => void) | null = null;

  async connectedCallback() {
    super.connectedCallback();

    // Keep the active tab in sync with browser and htmx navigation.
    this._boundLocationSync = () => this.syncActiveTab();
    window.addEventListener("popstate", this._boundLocationSync);
    window.addEventListener("hot-locationchange", this._boundLocationSync);
    window.addEventListener("htmx:pushedIntoHistory", this._boundLocationSync);

    // Close the mobile drawer when switching to the desktop layout.
    if (typeof window.matchMedia === "function") {
      this._desktopQuery = window.matchMedia("(min-width: 769px)");
      this._boundDesktopChange = (e: MediaQueryListEvent) => {
        if (e.matches) this._closeDrawer();
        else this._closeSubmenu();
      };
      this._desktopQuery.addEventListener("change", this._boundDesktopChange);
    }

    document.addEventListener("pointerdown", this._handleDocumentPointerDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._boundLocationSync) {
      window.removeEventListener("popstate", this._boundLocationSync);
      window.removeEventListener("hot-locationchange", this._boundLocationSync);
      window.removeEventListener("htmx:pushedIntoHistory", this._boundLocationSync);
      this._boundLocationSync = null;
    }
    if (this._desktopQuery && this._boundDesktopChange) {
      this._desktopQuery.removeEventListener("change", this._boundDesktopChange);
      this._desktopQuery = null;
      this._boundDesktopChange = null;
    }
    document.removeEventListener("pointerdown", this._handleDocumentPointerDown);
    this._closeSubmenu();
  }

  protected firstUpdated(_changed: PropertyValues) {
    this.syncActiveTab();
  }

  /** Last index both tab properties agreed on, used to spot which one moved. */
  private _syncedTabIndex = 0;

  protected willUpdate(_changed: PropertyValues) {
    // Treat both public tab indexes as aliases, including before first render.
    let next = this._syncedTabIndex;
    if (this.activeTabIndex !== this._syncedTabIndex) {
      next = this.activeTabIndex;
    } else if (this.selectedTab !== this._syncedTabIndex) {
      next = this.selectedTab;
    }

    if (
      next !== this._syncedTabIndex ||
      this.activeTabIndex !== next ||
      this.selectedTab !== next
    ) {
      this._syncedTabIndex = next;
      this.activeTabIndex = next;
      this.selectedTab = next;
    }
  }

  protected updated(changedProps: Map<string | number | symbol, unknown>) {
    super.updated(changedProps);

    if (changedProps.has("tabs")) {
      this._closeSubmenu();
      this.syncActiveTab();
    }
  }

  selectTab(index: number) {
    if (index !== this.selectedTab && index >= 0 && index < this.tabs.length) {
      const previousTab = this.selectedTab;
      this.selectedTab = index;
      this.activeTabIndex = index;

      this.dispatchEvent(
        new CustomEvent("tab-change", {
          detail: {
            selectedIndex: index,
            previousIndex: previousTab,
            tab: this.tabs[index],
          },
          bubbles: true,
        }),
      );

      this.requestUpdate();
    }
  }

  /**
   * Match same-origin href tabs to the URL, through their submenu items too; tabs without
   * href remain host-controlled.
   */
  syncActiveTab() {
    if (typeof window === "undefined" || !this.tabs?.length) return;

    const currentPath = Header._normalisePath(window.location.pathname);

    let bestIndex = -1;
    let bestScore = -1;
    let urlDriven = false;

    const hrefs = this.tabs.flatMap((tab, index) =>
      [tab, ...(tab?.items ?? [])].map((entry) => ({ href: entry?.href, index })),
    );

    hrefs.forEach(({ href, index }) => {
      if (!href) return;
      try {
        const url = new URL(href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        const path = Header._normalisePath(url.pathname);
        urlDriven = true;

        if (currentPath === path) {
          bestIndex = index;
          bestScore = Number.MAX_SAFE_INTEGER;
        } else if (
          bestScore < Number.MAX_SAFE_INTEGER &&
          // Match prefixes only at path boundaries; root is exact-only.
          path !== "/" &&
          currentPath.startsWith(`${path}/`) &&
          path.length > bestScore
        ) {
          bestIndex = index;
          bestScore = path.length;
        }
      } catch {
        // Ignore invalid tab URLs.
      }
    });

    // A same-origin href opts the header into URL-driven highlighting.
    if (!urlDriven) return;

    // Patch history only for URL-driven headers.
    Header._patchHistory();

    // Clear the highlight when the URL matches no tab.
    if (bestIndex !== this.activeTabIndex) {
      this.selectedTab = bestIndex;
      this.activeTabIndex = bestIndex;
      this.requestUpdate();
    }
  }

  // FIXME: WebAwesome expects panels and otherwise selects tab 0, so an unmatched name represents "none" until native nav replaces it.
  private get _activePanel(): string {
    const tab = this.tabs[this.activeTabIndex];
    return tab ? `${tab.label}-${this.activeTabIndex}` : Header._noActivePanel;
  }

  private static readonly _noActivePanel = "hot-header-no-active-tab";

  /** Strip trailing slashes, keeping the root path as `/`. */
  private static _normalisePath(path: string): string {
    return path.replace(/\/+$/, "") || "/";
  }

  /** Dispatch `hot-locationchange` after programmatic history changes. */
  private static _historyPatched = false;
  private static _patchHistory() {
    if (Header._historyPatched || typeof window === "undefined") return;
    Header._historyPatched = true;

    const origPush = history.pushState.bind(history);
    const origReplace = history.replaceState.bind(history);

    history.pushState = function (data: unknown, unused: string, url?: string | URL | null) {
      origPush(data, unused, url);
      window.dispatchEvent(new Event("hot-locationchange"));
    };

    history.replaceState = function (data: unknown, unused: string, url?: string | URL | null) {
      origReplace(data, unused, url);
      window.dispatchEvent(new Event("hot-locationchange"));
    };
  }

  protected render() {
    const logoSrc =
      typeof this.logo === "string" || this.logo instanceof URL
        ? typeof this.logo === "string"
          ? this.logo
          : this.logo.href
        : "";

    return html`
      <div class="header-container">
        ${
          this.sizeShort !== "s"
            ? html`
              <div class="header--top">
                <div class="header--top-left">
                  ${
                    this.topTagline
                      ? html`
                        <span class="header--top-tagline">
                          ${this.topTagline}
                        </span>
                      `
                      : null
                  }
                </div>
                <div class="header--top-right">
                  ${
                    this.topLinkHref && this.topLinkLabel
                      ? html`
                        <a
                          href="${this.topLinkHref}"
                          class="header--top-link"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span class="header--top-link-full">${this.topLinkLabel}</span>
                          <span class="header--top-link-short">HOT Website</span>
                          <svg width="11" height="11" viewBox="0 0 11 11" class="header--external-icon" aria-hidden="true"><path fill="currentColor" d="M9.778 9.778H1.222V1.222H5.5V0H1.222C.544 0 0 .55 0 1.222v8.556C0 10.45.544 11 1.222 11h8.556C10.45 11 11 10.45 11 9.778V5.5H9.778v4.278zM6.722 0v1.222h2.194L2.91 7.23l.862.862 6.007-6.007v2.194H11V0H6.722z"></path></svg>
                        </a>
                      `
                      : null
                  }
                </div>
              </div>
            `
            : null
        }

        <header
          class=${headerVariants({ size: this.sizeShort })}
        >
        <a href="/" class="header--link">
          ${
            logoSrc.length > 0
              ? html`
                <img
                  id="logo"
                  src="${this.logo}"
                  alt="Logo"
                  class="header--logo-img"
                />
              `
              : html`
            <hot-logo
              ?icon-only=${this.title.length > 0}
            >
            </hot-logo>
            `
          }
          ${
            this.title.length > 0
              ? html`
                <h1 class="header--title">
                  ${this.title}
                </h1>
              `
              : null
          }
        </a>

        ${/* Navigation bar for desktop, hide on mobile */ ""}
        <nav class="header--nav ${this.tabsCenterAlign ? "header--nav-center" : ""}">
          ${
            this.tabs.length > 0
              ? html`
                <div class="header--nav-wrapper">

                  <div class="header--nav-scroll">
                    <wa-tab-group
                      class="header--tab-group"
                      active="${this._activePanel}"
                      @wa-tab-show=${(e: CustomEvent) => this._handleTabShow(e)}
                    >
                      ${this.tabs.map((item, index) => {
                        const isActive = this.activeTabIndex === index;
                        return html`
                          <wa-tab
                            panel="${item.label}-${index}"
                            class="header--tab"
                            slot="nav"
                            ?active=${isActive}
                            data-index="${index}"
                            aria-haspopup=${item.items?.length ? "true" : nothing}
                            aria-expanded=${
                              item.items?.length ? String(this._openSubmenu === index) : nothing
                            }
                            @pointerenter=${(e: PointerEvent) => this._handleTabEnter(e, index)}
                            @pointerleave=${this._handleSubmenuLeave}
                            @pointerdown=${this._rememberPointer}
                            @keydown=${(e: KeyboardEvent) => this._handleTabKeydown(e, index)}
                            @click=${(e: MouseEvent) => this._handleTabClick(e, item, index)}
                          >
                            ${item.label}
                          </wa-tab>
                        `;
                      })}
                    </wa-tab-group>
                  </div>

                </div>
                ${this._renderSubmenu()}
              `
              : null
          }
        </nav>

        

        <div id="right-section" class="header--right-section">
          <slot name="lang" class="header--lang-slot"></slot>
          <slot name="auth" class="header--auth-slot"></slot>
          ${
            this._showDrawer
              ? html`
                <wa-drawer label=" " id="drawer-overview">
                  <div class="drawer-content">
                    ${
                      this.tabs.length
                        ? html`
                          <div class="drawer-nav">
                            <ul class="drawer-nav-list">
                              ${this.tabs.map((item, index) => {
                                const isActive = this.activeTabIndex === index;
                                return html`
                                  <li class="drawer-nav-item">
                                    <button
                                      class="drawer-nav-button ${
                                        isActive ? "drawer-nav-button--active" : ""
                                      }"
                                      aria-current=${isActive ? "page" : nothing}
                                      data-index="${index}"
                                      @click=${(e: MouseEvent) =>
                                        this._tabClick(e, item.clickEvent, index)}
                                    >
                                      ${item.label}
                                    </button>
                                    ${
                                      item.items?.length
                                        ? html`
                                          <ul class="drawer-subnav-list" aria-label=${item.label}>
                                            ${item.items.map(
                                              (child) => html`
                                                <li>
                                                  ${this._renderItem(child, index, "drawer-subnav-item")}
                                                </li>
                                              `,
                                            )}
                                          </ul>
                                        `
                                        : null
                                    }
                                  </li>
                                `;
                              })}
                            </ul>
                            <hr class="drawer-separator" />
                          </div>
                        `
                        : null
                    }

                    <ul class="drawer-link-list">
                      ${this.drawerLinks.map(
                        (link) => html`
                          <li class="drawer-link-item">
                            <a
                              href="${link.href}"
                              data-drawer="close"
                              class="drawer-link"
                            >
                              ${link.label}
                            </a>
                          </li>
                        `,
                      )}
                    </ul>

                    <div class="drawer-extras">
                      <slot name="drawer-lang" class="drawer-lang-slot"></slot>
                      <slot name="drawer-auth" class="drawer-auth-slot"></slot>
                    </div>
                  </div>
                </wa-drawer>
                <wa-button
                  appearance="outlined"
                  class="${this.drawer ? "" : "header--drawer-mobile-only"}"
                  @click=${() => this._handleDrawerOpen()}
                  aria-label="Open Sidebar"
                >
                    <wa-icon name="bars"></wa-icon>
                </wa-button>
              `
              : null
          }
        </div>

      </header>
      </div>
    `;
  }

  /** The open submenu sits outside the nav's scroll area, which would clip it. */
  private _renderSubmenu() {
    const tab = this.tabs[this._openSubmenu];
    const anchor = this._tabElement(this._openSubmenu);
    if (!tab?.items?.length || !anchor) return null;

    return html`
      <wa-popup
        active
        flip
        shift
        placement="bottom-start"
        .anchor=${anchor}
        @wa-reposition=${this._handleSubmenuShown}
      >
        <ul
          class="header--submenu"
          aria-label=${tab.label}
          @pointerenter=${this._cancelSubmenuClose}
          @pointerleave=${this._handleSubmenuLeave}
          @mousedown=${this._keepFocus}
          @keydown=${this._handleSubmenuKeydown}
          @focusout=${this._handleSubmenuFocusOut}
        >
          ${tab.items.map(
            (item) => html`
              <li>${this._renderItem(item, this._openSubmenu, "header--submenu-item")}</li>
            `,
          )}
        </ul>
      </wa-popup>
    `;
  }

  private _renderItem(item: SubmenuItem, tabIndex: number, className: string) {
    const onClick = (e: MouseEvent) => this._handleItemClick(e, item, tabIndex);
    return item.href
      ? html`
        <a class=${className} href=${item.href} @click=${onClick}>${item.label}</a>
      `
      : html`
        <button type="button" class=${className} @click=${onClick}>${item.label}</button>
      `;
  }

  private _tabElement(index: number): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>(`wa-tab[data-index="${index}"]`) ?? null;
  }

  private _openSubmenuAt(index: number) {
    this._cancelSubmenuClose();
    this._openSubmenu = index;
  }

  private _closeSubmenu() {
    this._cancelSubmenuClose();
    this._focusSubmenu = false;
    this._openSubmenu = -1;
  }

  private _cancelSubmenuClose() {
    clearTimeout(this._submenuCloseTimer);
  }

  private _handleTabEnter(e: PointerEvent, index: number) {
    // Touch also enters, right before its click; that one opens the submenu itself.
    if (e.pointerType !== "mouse") return;
    if (this.tabs[index]?.items?.length) this._openSubmenuAt(index);
  }

  private _handleSubmenuLeave(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    this._cancelSubmenuClose();
    this._submenuCloseTimer = setTimeout(() => this._closeSubmenu(), SUBMENU_CLOSE_DELAY_MS);
  }

  private _rememberPointer(e: PointerEvent) {
    this._lastPointerType = e.pointerType;
  }

  private _handleTabClick(e: MouseEvent, item: MenuItem, index: number) {
    // Touch has no hover, so the first tap shows the submenu and the second follows the tab.
    if (item.items?.length && this._lastPointerType === "touch" && this._openSubmenu !== index) {
      e.preventDefault();
      e.stopPropagation();
      this._openSubmenuAt(index);
      return;
    }
    this._closeSubmenu();
    this._tabClick(e, item.clickEvent, index);
  }

  private _handleTabKeydown(e: KeyboardEvent, index: number) {
    if (e.key === "Escape") {
      this._closeSubmenu();
      return;
    }
    if (e.key !== "ArrowDown" || !this.tabs[index]?.items?.length) return;

    e.preventDefault();
    e.stopPropagation();
    if (this._openSubmenu === index) {
      this._submenuItems()[0]?.focus();
    } else {
      this._focusSubmenu = true;
      this._openSubmenuAt(index);
    }
  }

  private _handleSubmenuShown() {
    if (!this._focusSubmenu) return;
    this._focusSubmenu = false;
    this._submenuItems()[0]?.focus();
  }

  private _submenuItems(): HTMLElement[] {
    return Array.from(this.renderRoot.querySelectorAll<HTMLElement>(".header--submenu-item"));
  }

  private _handleSubmenuKeydown(e: KeyboardEvent) {
    const items = this._submenuItems();
    const current = items.indexOf(e.target as HTMLElement);

    if (e.key === "Escape") {
      this._tabElement(this._openSubmenu)?.focus();
      this._closeSubmenu();
    } else if (e.key === "ArrowDown") {
      items[(current + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      items[(current - 1 + items.length) % items.length]?.focus();
    } else {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  }

  private _keepFocus(e: MouseEvent) {
    // Safari does not focus a pressed button; losing focus would close the submenu first.
    e.preventDefault();
  }

  private _handleSubmenuFocusOut(e: FocusEvent) {
    const submenu = e.currentTarget as HTMLElement;
    if (!submenu.contains(e.relatedTarget as Node | null)) this._closeSubmenu();
  }

  private _handleDocumentPointerDown = (e: PointerEvent) => {
    if (this._openSubmenu < 0) return;
    const inside = e
      .composedPath()
      .some((el) => el instanceof Element && el.matches(".header--submenu, .header--tab"));
    if (!inside) this._closeSubmenu();
  };

  private async _handleItemClick(e: MouseEvent, item: SubmenuItem, tabIndex: number) {
    // Leave "open in a new tab" and the like to the browser.
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

    // An item stands for its tab, so highlight the tab as a click on it would.
    this.selectTab(tabIndex);
    this._closeSubmenu();
    this._closeDrawer();
    if (!item.clickEvent) return;

    e.preventDefault();
    try {
      await item.clickEvent();
    } catch (error) {
      console.error("Error during navigation:", error);
    }
  }

  private async _tabClick(e: MouseEvent, clickAction: (() => void) | undefined, index: number) {
    e.preventDefault();
    e.stopPropagation();

    try {
      this.selectTab(index);
      // Close the mobile drawer before navigation.
      this._closeDrawer();

      // Let the active state render before navigation.
      setTimeout(async () => {
        try {
          if (typeof clickAction === "function") {
            await clickAction();
          }
        } catch (navigationError) {
          // Do not retry because the action may already have caused side effects.
          console.error("Error during navigation:", navigationError);
        }
      }, 0);
    } catch (error) {
      console.error("Error handling tab click:", error);
      try {
        if (typeof clickAction === "function") {
          clickAction();
        }
      } catch (fallbackError) {
        console.error("Fallback navigation also failed:", fallbackError);
      }
    }
  }

  private _handleTabShow(e: CustomEvent) {
    // WebAwesome reports a panel name, so resolve it back to the tab index.
    try {
      const panel = (e.detail as { name?: string } | undefined)?.name;
      if (!panel) return;

      const tabs = Array.from(this.renderRoot?.querySelectorAll("wa-tab") ?? []);
      const tab = tabs.find((el) => el.getAttribute("panel") === panel);
      if (!tab) return;

      const index = parseInt(tab.getAttribute("data-index") ?? "", 10);
      if (!isNaN(index) && index >= 0 && index < this.tabs.length) {
        this.selectTab(index);
      }
    } catch (error) {
      console.error("Error handling tab show event:", error);
    }
  }

  /** Render the drawer when requested or needed for mobile tab navigation. */
  private get _showDrawer(): boolean {
    return this.drawer || this.tabs.length > 0;
  }

  private _closeDrawer() {
    const drawer = this.renderRoot?.querySelector("#drawer-overview") as { open?: boolean } | null;
    if (drawer?.open) drawer.open = false;
  }

  private _handleDrawerOpen() {
    const drawer = this.renderRoot?.querySelector("#drawer-overview");
    if (drawer) (drawer as any).open = true;
  }
}

export default Header;
