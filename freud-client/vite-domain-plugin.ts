import type { Plugin } from "vite";
import { siteConfig } from "../freud-server/src/config";

export default function domainTemplatePlugin(): Plugin {
  // It is more accurate to use a map here to keep track of this
  // so as not to override this variable in the case of concurrent
  // requests.
  let host = "";

  return {
    name: "domain-template",

    apply: "serve", // dev server only

    // Capture the incoming request object using middleware
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        host = req.headers.host?.split(".")[0] ?? "";
        next();
      });
    },
    // Transform the html by templating
    transformIndexHtml(html: string) {
      // Use the "playfreud" key as the fallback
      const key = host.startsWith("localhost") ? "playfreud" : host;
      const config = siteConfig[key as keyof typeof siteConfig];

      return html
        .replaceAll("{{TITLE}}", config.title)
        .replaceAll("{{OG_IMAGE}}", config.image)
        .replaceAll("{{FAVICON}}", config.favicon)
        .replaceAll("{{DESCRIPTION}}", config.description)
        .replaceAll("{{APPLE_TOUCH_ICON}}", config["apple-icon"]);
    },
  };
}
