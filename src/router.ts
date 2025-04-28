interface RouteParams {
    [key: string]: string;
}

type RouteCallback = (params?: RouteParams) => void;

interface Route {
    pattern: string;
    callback: RouteCallback;
    regex: RegExp;
}

export class Router {
    private static routes: Route[] = [];
    private static initialized: boolean = false;

    public static addRoute(pattern: string, callback: RouteCallback): void {
        // Convert route pattern with parameters to regex
        // e.g., '#video/:id' -> /^#video\/([^\/]+)$/
        const paramRegex = /:([^\/]+)/g;
        let routeRegex = pattern.replace(paramRegex, '([^/]+)');
        
        // Handle wildcard routes
        if (pattern === '*') {
            routeRegex = '.*';
        }
        
        // Create RegExp object for matching
        const regex = new RegExp(`^${routeRegex}$`);
        
        // Add route to routes array
        this.routes.push({
            pattern,
            callback,
            regex
        });
    }

    public static navigateTo(path: string): void {
        window.location.hash = path;
    }

    public static start(): void {
        if (this.initialized) return;
        
        // Handle hash changes
        window.addEventListener('hashchange', () => this.handleRouteChange());
        
        // Handle initial route
        this.handleRouteChange();
        
        this.initialized = true;
    }

    private static handleRouteChange(): void {
        const currentHash = window.location.hash || '#';
        
        for (const route of this.routes) {
            const match = currentHash.match(route.regex);
            
            if (match) {
                // Extract parameters if there are any
                const params: RouteParams = {};
                
                if (match.length > 1) {
                    const paramNames = route.pattern.match(/:([^\/]+)/g);
                    
                    if (paramNames) {
                        paramNames.forEach((param, index) => {
                            const paramName = param.substring(1); // Remove the : prefix
                            params[paramName] = match[index + 1];
                        });
                    }
                }
                
                // Call the route callback with parameters
                route.callback(params);
                return;
            }
        }
        
        // If no route matches, try to find a wildcard route
        const wildcardRoute = this.routes.find(route => route.pattern === '*');
        if (wildcardRoute) {
            wildcardRoute.callback();
        } else {
            console.warn(`No route found for hash: ${currentHash}`);
        }
    }
} 