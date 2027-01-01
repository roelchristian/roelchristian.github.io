# Sarnów

## Deployment requires explicit approval

- Group completed changes on `sarnow/staging`. Start new Sarnów work there or on a branch based on it. Coordinate parallel work on staging and preserve other pending changes. Keep fixes and documentation there too.
- Do not push or merge to the production branch (`master` in this repository) or trigger a Pages deployment until the user explicitly asks to deploy to main. Implementation requests, status checks, successful tests and earlier release approvals do not authorise a new deployment. Report staged work separately from live work.
- For each authorised release, reconcile staging with the latest production changes, verify the combined result and publish the approved batch in one update to production. Check the deployment and the live site. Hold subsequent changes for the next explicit instruction.

## Rendering changes

Keep the navigable estate, all floor plans and collisions consistent across tiers. Preserve the English, Polish and German interface. Atlas sources are separate from the walk.

1. Give every change a Basic representation. Add nearby refinements through Detailed and Max using the existing camera flags and the tier ceilings in src/quality.js. Keep silhouettes, doors, views through glazing, stairwells and navigation intact at every distance.
2. Group new static geometry spatially. Measure projected size through the telescope and use conservative bounds for anything animated. Never remove a load-bearing surface or a complete landmark to satisfy a time budget. Check both directions of a gallop.
3. Bound new caches by bytes and entry count. Dispose of buffers and arrays on eviction, calling upload.release for accounted meshes. Limit construction and uploads per frame. Prefer workers for large preparation jobs, with a local fallback. Register draw calls with drawCommands and include additional passes in the meter.
4. Test browser features at runtime. Keep Classic, light, software and map recovery independent. Optional assets must work offline from the same origin, reject stale layouts and fall back on error. A missing experimental API must never prevent entry.
5. Add every source module to the release map. Change the shared stylesheet release key for source, plan or material changes. Rebuild matching packs as described in tools/ROOM-PACKS.md. Never reuse a changed layout under a previous release. Keep unversioned worker imports in mind.
6. Follow the shared test procedure below. Add focused regression tests for new limits, cache behaviour, visibility or controls. Check console errors and actual images in WebGL 2 after shader changes.
7. Compare the same camera, weather, field of view and resolution. Measure the Advanced benchmark before and after significant changes. Record device, browser, p50, p95, p99, draw calls, triangles, memory estimates and any context loss. Test a sustained run on the intended hardware before claiming an iPhone performance improvement. Separate simulated workloads from physical results.

## Shared test procedure

- Each contributor runs only the tests that exercise their change. Report the commit or file versions, cases, renderer, result and any gaps. Reuse results for unchanged code and dependencies. Do not start a full suite, rebuild every pack or launch another estate browser for a status check or a documentation change.
- One release owner checks the combined build. Run the affected integration tests, then check the estate in Detailed and Software 3D in sequence. Share the same browser session for related views. Preserve the court checks below and the live check after deployment. Rerun only affected checks after a correction.
- On a shared Linux host, wrap each heavy command in `flock -n /tmp/sarnow-estate-check.lock` across all worktrees. If busy, continue lighter work and consult the existing run before scheduling another. Never kill another session's jobs. Keep large pack builds, full suites and estate browsers separate.
- Reserve `node --test --test-concurrency=2 sarnow/_tests/*.mjs` for a single coordinated regression run when shared changes warrant it or the user requests it. Use one worker under memory pressure. After an interruption, distinguish unfinished cases from failed assertions. Check resource use and retry only the affected cases in isolation. Report any remaining gaps.

## Missing estate in WebGL (5104c30)

The sky, distant hills and walker can remain visible when the entire estate fails to draw. A working interface, a non-blank canvas and passing geometry tests cannot establish that the scenery rendered.

- Keep court visibility in separate mesh batches with `visibleFromPalace` shared by WebGL and Software 3D. Avoid adding a palace-specific discard to the shared landscape shader. Preserve the estate-only draw check, the light shader retry in the same context and recovery without a reload loop. The focused tests are `sarnow/_tests/graphics.mjs` and `sarnow/_tests/court-walk.mjs`.
- Before publishing changes to shaders, geometry batching, visibility or renderer recovery, inspect the final merged build in a browser. Start at `?view=court&time=12:00&weather=clear&graphics=full` with Detailed selected. Confirm the active renderer in Settings → Advanced. Verify that the ground and palace are visible on first load, after entering and leaving the palace, and after refreshing. Repeat in Software 3D.
- Treat a blank estate, a shader error or an unexpected fallback as a failed check. Record the browser and actual renderer tested. If Safari or the affected device was unavailable, say so. After deployment, repeat the court check on the live release before reporting the issue resolved.
