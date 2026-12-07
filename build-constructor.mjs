import { cp } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildSingle } from "./single.mjs";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");

export async function buildConstructor() {
    await buildSingle({ outputFileName: "scenario-template.html" });

    await Promise.all([
        cp(path.join(rootDir, "builder.html"), path.join(distDir, "index.html")),
        cp(path.join(rootDir, "builder.html"), path.join(distDir, "builder.html")),
        cp(path.join(rootDir, "builder.css"), path.join(distDir, "builder.css")),
        cp(path.join(rootDir, "builder.js"), path.join(distDir, "builder.js")),
        cp(path.join(rootDir, "pwa-builder.js"), path.join(distDir, "pwa-builder.js")),
        cp(path.join(rootDir, "project-schema.js"), path.join(distDir, "project-schema.js")),
        cp(path.join(rootDir, "assets"), path.join(distDir, "assets"), { recursive: true })
    ]);

    console.log("Created hosted constructor in dist/.");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    buildConstructor().catch((error) => {
        console.error(error);
        process.exit(1);
    });
}
