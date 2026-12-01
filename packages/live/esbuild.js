import esbuild from "esbuild";
import { copyFileSync } from "fs";

function copyFile(sourceFile, targetFile) {
  return {
    name: "copy-file",
    setup(build) {
      build.onEnd(() => copyFileSync(sourceFile, targetFile));
    },
  };
}

// One entry: the blocks drawn in React, and the blocks that minidoc's
// editor reads.
esbuild
  .build({
    entryPoints: { index: "src/index.js" },
    bundle: true,
    sourcemap: true,
    minify: false,
    target: ["esnext"],
    ignoreAnnotations: true,
    packages: "external",
    format: "esm",
    outdir: "dist",
    outExtension: { ".js": ".mjs" },
    plugins: [copyFile("./src/index.d.ts", "./dist/index.d.ts")],
  })
  .catch((e) => {
    console.log(e);
    process.exit(1);
  });
