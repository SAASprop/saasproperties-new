/**
 * Mounts Sanity Studio on studio/index.html.
 *
 * The same as @sanity/astro's studio route on saasproperties.com: the config
 * from sanity.config.ts, browser history, and a full-height wrapper. Like that
 * integration, the base path is set here rather than in sanity.config.ts; it
 * follows the site's own base, so a copy served from a sub-path still works.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Studio } from "sanity";
import config from "../../sanity.config";

const basePath = `${import.meta.env.BASE_URL}studio`;

createRoot(document.getElementById("sanity")!).render(
  <StrictMode>
    <div
      data-ui="StudioRoot"
      style={{
        height: "100vh",
        maxHeight: "100dvh",
        overscrollBehavior: "none",
        WebkitFontSmoothing: "antialiased",
        overflow: "hidden",
      }}
    >
      <Studio config={{ ...config, basePath }} />
    </div>
  </StrictMode>,
);
