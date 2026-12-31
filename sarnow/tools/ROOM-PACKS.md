# Optional Sarnów room packs

The Sarnów rendering checks and assets workflow on master produces a downloadable artifact on relevant changes. It can also be run manually. The workflow has read-only repository access and does not publish or deploy files.

## Local build

Run these commands from the repository root with Node 22.7 or newer.

```sh
node sarnow/_tests/geometry-stream.mjs
npm install --prefix sarnow/tools --ignore-scripts --no-save --package-lock=false --no-audit --no-fund meshoptimizer@1.3.0
node sarnow/tools/build-room-packs.mjs
```

The builder reads the version of the stylesheet in the estate index, creates a corresponding directory in `sarnow/packs/`, then compares every decoded scene with its procedural source. It includes the palace, kitchen, annexe, chapel and each building in the service yard register. Keep the decoder and its licence together. Exclude local node_modules from commits.

## Optional deployment

Extract the artifact from the same commit into the public site's `sarnow/packs/` directory. The resulting path should be `sarnow/packs/<release>/palace-0.bin` through `palace-8.bin` with `decoder.mjs` and `LICENSE.md` beside it. Serve the decoder as JavaScript and the binary files as application/octet-stream. The worker needs same-origin access and permission to compile WebAssembly. Publish the directory with the matching page release. Change the release identifier whenever geometry, floor plans or materials change.

To compare builds, open `/sarnow/?view=court&packs=1` and approach the palace. Check for nine parallel palace chunk requests and decoder import in the palace worker. Compare with `/sarnow/?view=court`, then test a yard building and a direct indoor visit. A direct entry can build locally before a worker runs. A cache-busting retry has a distinct version and will normally use procedural construction. A missing pack, an old plan, a disabled decoder or failed download also falls back to the procedural source. Remove the query parameter to bypass packs altogether.

These packs shorten preparation on suitable connections. They cost network bandwidth and do not reduce final GPU residency. Compare first visits and warm visits separately before considering automatic use.

## Compressed artwork

On Linux x64, install the offline tools alongside meshoptimizer and run the following commands from the repository root.

```sh
npm install --prefix sarnow/tools --ignore-scripts --no-save --package-lock=false --no-audit --no-fund meshoptimizer@1.3.0 sharp@0.34.5 @gpu-tex-enc/astc@4.7.1 ktx-parse@2.0.0
node sarnow/tools/build-textures.mjs
```

The six KTX2 files contain linear ASTC 6×6 mip chains ready for direct GPU upload. Use `?ktx=1` to try them. Browsers without the extension, unavailable atlases and invalid mip chains fall back to the original WebP files. Check the legibility of maps and fine lettering. This path trades a larger initial transfer for smaller resident textures. There is no runtime transcoder.
