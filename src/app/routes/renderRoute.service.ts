import routes from "./routes";

const app = <HTMLElement>document.getElementById("app");

/**
 * Check if the user is authenticated (To-Do List user)
 */
const checkAuthentication = (): boolean => {
  const dataFromLocalStorage = localStorage?.getItem("profile") || "";
  if (dataFromLocalStorage) {
    const profileData: any = JSON.parse(dataFromLocalStorage);
    return !!profileData?.token;
  }
  return false;
};

/**
 * Convert a route path string to a regex for matching dynamic routes
 */
const pathToRegex = (path: string) =>
  new RegExp("^" + path.replace(/:\w+/g, "(.+)") + "$");

/**
 * Extract route parameters from a matched route
 */
const getParams = (match: any) => {
  const values = match.result.slice(1); // skip full match
  const keys = Array.from(match.route.path.matchAll(/:(\w+)/g)).map(
    (result: any) => result[1]
  );
  return Object.fromEntries(keys.map((key, i) => [key, values[i]]));
};

/**
 * Main SPA routing handler
 * Loads the correct page/component and mounts it
 */
export async function checkRouting() {
  const potentialMatches = routes.map((route: any) => ({
    route,
    result: location.pathname.match(pathToRegex(route.path)),
  }));

  let match = potentialMatches.find((m) => m.result !== null);

  // Route not found, fallback to /404
  if (!match) {
    const notFoundRoute = routes.find((r: any) => r.path === "/404");
    match = {
      route: notFoundRoute,
      result: [location.pathname], // always array
    };
  } else {
    // Check route authentication
    const routeInfo = match.route;
    if (routeInfo?.isAuthenticated) {
      const isAuthenticated = checkAuthentication();
      if (!isAuthenticated) {
        const loginRoute = routes.find((r: any) => r.path === "/login");
        match = {
          route: loginRoute,
          result: [location.pathname],
        };
        history.pushState(null, "", loginRoute?.path);
      }
    }
  }

  // Instantiate the component (StatefulWidget)
  const view = new match.route.content(await getParams(match));

  // Mount the component to the app
  app.innerHTML = "";
  await view?.mount(app);
}

/**
 * Navigate programmatically and render a route
 */
export const renderContent = async (route: string) => {
  history.pushState(null, "", route);
  checkRouting();
};

/**
 * Update content and URL in SPA
 */
export const updateContent = async (route: string) => {
  window.history.pushState({ route }, "", route);
  checkRouting();
};

/**
 * Initial page render on app startup
 */
const renderInitialPage = () => {
  const route = window.location.pathname;
  renderContent(route);
};

/**
 * <router-link> custom element for SPA navigation
 */
const initRouterLinks = () => {
  customElements.define(
    "router-link",
    class extends HTMLElement {
      constructor() {
        super();
        this.handleClick = this.handleClick.bind(this);
      }

      connectedCallback() {
        this.addEventListener("click", this.handleClick);
      }

      disconnectedCallback() {
        this.removeEventListener("click", this.handleClick);
      }

      handleClick(event: Event) {
        event.preventDefault();
        const href = this.getAttribute("href");
        if (href) renderContent(href);
      }

      set href(val: string) {
        this.setAttribute("href", val);
      }

      get href(): string | null {
        return this.getAttribute("href");
      }
    }
  );
};

/**
 * Boot up the SPA
 */
export const bootup = () => {
  renderInitialPage();
  initRouterLinks();
  window.addEventListener("popstate", checkRouting);
};
