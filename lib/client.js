window.__ModuleLoader__.load({
	id: "dsh-mobile-adapt",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

		// ---- mobile stylesheet (phone tier only) ----
		const css = `
/* Controls are desktop-hidden by default; only phone tier shows them. */
[data-mobile-menu],
[data-mobile-scrim] { display: none; }

@media (max-width: 767px) {
  /* Force the AppFrame to a single column: conversation full width. */
  [data-mobile-adapt] {
    grid-template-columns: 0px minmax(0, 1fr) 0px !important;
  }
  /* The drawer sidebar is position:fixed (out of grid flow), so pin the
     center/details columns to their tracks explicitly — otherwise grid
     auto-placement re-flows the center into the 0px track and the details
     column over the full screen. */
  [data-mobile-adapt] > [data-mobile-center] {
    grid-column: 2;
    grid-row: 1;
    min-width: 0;
    --dsh-composer-side-clearance: 8px !important;
    --dsh-composer-dock-inset: 4px !important;
  }
  [data-mobile-adapt] > [class*="detailsCol"] {
    grid-column: 3;
    grid-row: 1;
  }
  /* Keep the conversation header clear of the floating menu button.
     Match ONLY the element whose class ENDS in "header" — a loose
     [class*="header"] also hits headerActions/headerUtilities and the extra
     padding squeezes the title to zero width. */
  [data-mobile-adapt] [data-mobile-center] [class$="header"] {
    padding: 12px 12px 0 56px !important;
  }
  [data-mobile-adapt] [data-mobile-center] [class$="headerUtilities"] {
    margin-left: 8px !important;
  }
  /* The AionUI right-panel (Explorer/Preview) is a desktop feature: hide its
     columns and drag handles on phones — its resize handle otherwise floats as
     a stray vertical line mid-screen. */
  [data-mobile-adapt] [class*="aionui"] {
    display: none !important;
  }
  /* Sidebar column becomes an off-canvas drawer. */
  [data-mobile-adapt] [class*="sidebarCol"] {
    position: fixed !important;
    top: 0;
    bottom: 0;
    left: 0;
    width: min(78vw, 300px) !important;
    transform: translateX(-105%);
    transition: transform 0.25s ease;
    z-index: 60;
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.3);
    border-right: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.35));
    /* The shell hides overflow; the drawer (nav + tall settings panel) must scroll. */
    overflow-y: auto !important;
    overflow-x: hidden !important;
  }
  [data-mobile-adapt][data-mobile-open] [class*="sidebarCol"] {
    /* Use "none" (not translateX(0)): any transform would re-anchor
       fixed-position popups (settings dropdowns) to the drawer. */
    transform: none;
  }
  /* Settings panel inside the drawer: tall forms must be fully viewable. */
  [data-mobile-adapt] [class*="sidebarCol"] [class*="panel"] {
    overflow-y: auto !important;
  }
  /* The settings sheet is a two-column desktop layout (nav + form) squeezed
     into ~342px. On phones let it span the full screen and stack the columns
     vertically so form rows get full width. */
  [data-mobile-adapt] [class*="sidebarCol"] [class*="panel"] {
    width: 100% !important;
    max-width: 100% !important;
    flex-direction: column !important;
  }
  [data-mobile-adapt] [class*="sidebarCol"] [class*="content"],
  [data-mobile-adapt] [class*="sidebarCol"] [class*="options"] {
    width: 100% !important;
    flex: none !important;
  }
  [data-mobile-adapt] [class*="detailsCol"] {
    border-left: none;
  }
  /* Column drag handles are useless on touch. */
  [data-mobile-adapt] [data-side] {
    display: none !important;
  }
  /* Floating hamburger menu button. */
  [data-mobile-menu] {
    display: flex;
    position: fixed !important;
    top: calc(env(safe-area-inset-top, 0px) + 10px);
    left: 10px;
    z-index: 70 !important;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    border: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.4));
    background: var(--dsw-alias-bg-layer-1, rgba(255, 255, 255, 0.88));
    color: var(--dsw-alias-label-primary, #222);
    font-size: 20px;
    line-height: 1;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
    padding: 0;
  }
  /* Drawer scrim. */
  [data-mobile-scrim] {
    display: block;
    position: fixed !important;
    inset: 0;
    background: rgba(0, 0, 0, 0.35);
    z-index: 55;
    border: none;
    padding: 0;
    -webkit-tap-highlight-color: transparent;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.25s ease;
  }
  [data-mobile-scrim][data-open] {
    opacity: 1;
    pointer-events: auto;
  }
}
`;

		const tagId = "dsh-mobile-adapt/mobile.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-mobile-adapt";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}

		/** Required services: layout (rc.2 face) to flip the sidebar between rail and full content. */
		const inject = ["layout"];

		/** Stable class-suffix selectors (CSS-module hashes change per build, suffixes do not). */
		const SIDEBAR = '[class*="sidebarCol"]';
		const CENTER = '[class*="centerCol"]';

		/**
		 * Phone-tier drawer nav: on <=767px the AppFrame becomes a single column,
		 * the sidebar turns into an off-canvas drawer opened by a floating menu
		 * button (scrim tap / ESC / sidebar navigation close). Desktop and tablet
		 * widths are left untouched.
		 */
		function apply(ctx) {
			ctx.effect(() => {
				let wired = null;

				const wire = () => {
					if (wired !== null) return;
					const sidebar = document.querySelector(SIDEBAR);
					const frame = sidebar === null ? null : sidebar.parentElement;
					if (frame === null) return;
					frame.dataset.mobileAdapt = "";

					const center = document.querySelector(CENTER);
					if (center !== null) center.dataset.mobileCenter = "";

					const button = document.createElement("button");
					button.type = "button";
					button.dataset.mobileMenu = "";
					button.setAttribute("aria-label", "打开侧边栏");
					button.innerHTML = "&#9776;";

					const scrim = document.createElement("button");
					scrim.type = "button";
					scrim.dataset.mobileScrim = "";
					scrim.setAttribute("aria-label", "关闭侧边栏");

					// In narrow mode the shell renders the sidebar as an icon-only rail.
					// Flip it to the full labeled content while the drawer is open.
					let expandedByMe = false;
					const open = () => {
						if (frame.dataset.sidebarCollapsed !== undefined && !expandedByMe) {
							try {
								ctx.layout.toggleSidebar();
								expandedByMe = true;
							} catch {}
						}
						frame.dataset.mobileOpen = "";
						scrim.setAttribute("data-open", "");
						document.body.style.overflow = "hidden";
					};
					const close = () => {
						if (expandedByMe) {
							try {
								ctx.layout.toggleSidebar();
							} catch {}
							expandedByMe = false;
						}
						delete frame.dataset.mobileOpen;
						scrim.removeAttribute("data-open");
						document.body.style.overflow = "";
					};

					button.addEventListener("click", (e) => {
						e.stopPropagation();
						if (frame.dataset.mobileOpen === undefined) open();
						else close();
					});
					scrim.addEventListener("click", close);
					// Auto-close the drawer when navigating (session rows, nav entries),
					// but keep it open while the user is inside the settings panel
					// (the settings UI lives in the sidebar's foot area).
					sidebar.addEventListener("click", (e) => {
						const t = e.target;
						if (t instanceof Element && t.closest('[class*="settingsArea"], [class*="footArea"]') !== null) return;
						setTimeout(close, 50);
					});
					const onKey = (e) => {
						if (e.key === "Escape") close();
					};
					document.addEventListener("keydown", onKey);
					// If the window grows past phone tier while the drawer is open, restore.
					const mql = typeof window.matchMedia === "function" ? window.matchMedia("(max-width: 767px)") : null;
					const onMql = () => {
						if (mql !== null && !mql.matches) close();
					};
					mql !== null && typeof mql.addEventListener === "function" && mql.addEventListener("change", onMql);

					document.body.appendChild(button);
					document.body.appendChild(scrim);

					wired = () => {
						button.remove();
						scrim.remove();
						document.removeEventListener("keydown", onKey);
						if (mql !== null && typeof mql.removeEventListener === "function") mql.removeEventListener("change", onMql);
						document.body.style.overflow = "";
					};
				};

				wire();
				const observer = new MutationObserver(wire);
				observer.observe(document.body, { childList: true, subtree: true });
				return () => {
					observer.disconnect();
					if (wired !== null) wired();
				};
			}, "dsh-mobile-adapt: mobile nav");
		}

		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
