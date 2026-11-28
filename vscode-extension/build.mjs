import * as esbuild from "esbuild";

async function main() {
  await esbuild.build({
    entryPoints: ["src/extension.ts"],
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node18",
    outfile: "dist/extension.js",
    external: ["vscode"],
    sourcemap: true,
  });

  await esbuild.build({
    entryPoints: ["src/mcpServer.ts"],
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node18",
    outfile: "dist/mcp-server.js",
    banner: { js: "#!/usr/bin/env node" },
    sourcemap: true,
  });

  console.log("Built dist/extension.js and dist/mcp-server.js");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
