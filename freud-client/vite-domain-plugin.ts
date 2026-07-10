import type { Plugin } from "vite";
import { resolveBrandKey, siteConfig } from "../freud-server/src/config";

export default function domainTemplatePlugin(): Plugin {
  // It is more accurate to use a map here to keep track of this
  // so as not to override these variables in the case of concurrent
  // requests.
  let host = "";
  let pathname = "/";

  return {
    name: "domain-template",

    apply: "serve", // dev server only

    // Capture the incoming request object using middleware
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        host = req.headers.host ?? "";
        pathname = (req.url ?? "/").split("?")[0];
        next();
      });
    },
    // Transform the html by templating. resolveBrandKey handles the localhost
    // (and any unknown host) fallback to playfreud for us.
    transformIndexHtml(html: string) {
      const config = siteConfig[resolveBrandKey(host, pathname)];

      return html
        .replaceAll("{{TITLE}}", config.title)
        .replaceAll("{{OG_IMAGE}}", config.image)
        .replaceAll("{{FAVICON}}", config.favicon)
        .replaceAll("{{DESCRIPTION}}", config.description)
        .replaceAll("{{APPLE_TOUCH_ICON}}", config["apple-icon"]);
    },
  };
}
