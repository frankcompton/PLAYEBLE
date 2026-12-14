import { cp, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildSingle } from "./single.mjs";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");

export async function buildConstructor() {
    await buildSingle({ outputFileName: "scenario-template.html" });

    const buildVersion = Date.now().toString(36);
    const writeVersioned = async (sourceName, targetName = sourceName) => {
        const source = await readFile(path.join(rootDir, sourceName), "utf8");
        await writeFile(path.join(distDir, targetName), source.replaceAll("__BUILD_VERSION__", buildVersion));
    };

    await Promise.all([
        writeVersioned("builder.html", "index.html"),
        writeVersioned("builder.html"),
        cp(path.join(rootDir, "builder.css"), path.join(distDir, "builder.css")),
        writeVersioned("builder.js"),
        cp(path.join(rootDir, "pwa-builder.js"), path.join(distDir, "pwa-builder.js")),
        cp(path.join(rootDir, "phone-scenario.js"), path.join(distDir, "phone-scenario.js")),
        cp(path.join(rootDir, "desktop-scenario.js"), path.join(distDir, "desktop-scenario.js")),
        cp(path.join(rootDir, "dubl-player.html"), path.join(distDir, "dubl-player.html")),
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
