---
sidebar_position: 13
---

# Changelog

This page tracks user-facing changes to js-recon, mirroring the `dev`-branch `CHANGELOG.md` in the tool's own repository.

## 2.1.0-alpha.11 - 2026-12-21

### Security

- Update the locked `semver` to 7.8.6 to address `GHSA-rfgr-cjwv-66j6` (ReDoS in range parsing), and the development-only `vite` to 8.4.5 to address `GHSA-p4f5-76q4-ffq7`.
- Override `parse5` to 8.1.1 (with `parse5-htmlparser2-tree-adapter` 8.0.2 and `parse5-parser-stream` 8.1.1) to address `GHSA-wp8c-jm64-5g84` (denial of service through incorrect low-surrogate pairing) in the `cheerio` dependency tree.

### Added

- `run --retire-js-format <format>` picks the Retire.js report format: `json` (default), `jsonsimple`, `text`, `cyclonedx` (XML), `cyclonedxJSON`, `cyclonedxJSON1_6`, `cyclonedxJSON1_6_VEX`, `cyclonedxJSON1_7` or `cyclonedxJSON1_7_VEX`. (`run`)

### Changed

- The Retire.js report is now JSON by default. Without `--retire-js-output`, the report is written to `retire.json`, `retire.txt` or `retire.xml` to match the format. Use `--retire-js-format text` for the previous text report. (`run`)
- Use taintwire 0.2.0-alpha.10: a function that returns one of its parameters unchanged or a falsy value records `returnsParamOrFalsy`, so queries can follow values through such helpers. (`analyze`, `run`, `taintwire`)

## 2.1.0-alpha.10 - 2026-12-13

### Security

- Override `css-what` to 8.1.0 to address `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942` and `GHSA-9j36-46c5-8qff` (stack overflow on deeply nested selectors) in the `cheerio` dependency tree.

### Added

- `taintwire analyze --show-explained-fp` prints findings that the query pack explains as safe. By default, a finding with an interceptor or confinement row that the pack declares a `barrier` is hidden from the console, and a count line says how many were hidden. (`taintwire`)
- Every taintwire finding in `taintwire.json`, `analyze.json` and SARIF has `suppressed` and, when suppressed, `suppressReason`. SARIF results also carry native `suppressions`. Findings from `analyze`/`run --analyze-taintwire` (YAML rules) are never suppressed. (`analyze`, `run`, `taintwire`)

### Changed

- Removed `taintwire analyze --suppress-confined`. The query pack now decides which interceptor and confinement rows are a barrier (taintwire-queries `lib/barriers.pgq`, v0.2.2 or later), in place of the confinement table built into js-recon. Interceptors can now be barriers too, and the `explanation` reports `barrier` for both sides. (`taintwire`)
- In a `.tw`, a finding reported without a barrier by a later unit replaces a suppressed copy at the same place. (`taintwire`)
- Use taintwire 0.2.0-alpha.9: annotation rows may return a `barrier`, query results are cached within a run, and flow searches stop at the rule's `maxHops`. (`analyze`, `run`, `taintwire`)

## 2.1.0-alpha.9 - 2026-12-04

### Fixed

- Include native binaries for all supported platforms in the npm package, restoring Homebrew installation on macOS.

### Changed

- Update the JS Recon tagline to “Reverse-engineer the modern web”.

## 2.1.0-alpha.8 - 2026-12-04

### Fixed

- Include the browser plugin's `fs-extra` dependency in the npm package so browser-based scans work in global and container installations.

## 2.1.0-alpha.7 - 2026-12-03

### Security

- Updated `tar`, `ws`, and transitive `glob`, `minimatch`, and `cross-spawn` dependencies to address npm audit vulnerabilities. Archive creation uses the updated `tar` streaming API. (`lazyload`, `run`)
- The npm package now includes only distribution files, preventing local scan output and cache files from being packaged accidentally.

### Added

- `run --retire-js` scans downloaded JavaScript for libraries with known vulnerabilities using Retire.js. It writes a text report to `retire.txt` by default, or to the path given by `--retire-js-output`. Batch runs write a separate report per target. The scan runs after discovery and before compression; findings do not make the run fail. Retire.js may download its vulnerability database and cannot be combined with `--cache-only`. (`run`)

## 2.1.0-alpha.6 - 2026-11-29

### Added

- Two Next.js lazyload methods check the response of a route that redirects an unauthenticated request. If the redirect comes from a layout's `redirect()`, Next.js still renders the page under it and includes the page's output in the redirect response. `next_rsfRedirectBodyLeak` checks the 3xx HTML. `next_rsfRscHeaderLeak` requests the route with `RSC: 1`, following the one redirect Next.js 16 adds to the same path with a `_rsc` parameter. A response is reported when it holds both the `NEXT_REDIRECT` record and a rendered page. A page that calls `redirect()` itself, or a middleware or proxy redirect, is not reported. This also covers statically rendered routes, where a `Next-Router-State-Tree` claim can't help. (`lazyload`, `run`)
- Every route revealed by a router-state method (`next_rsf*` and `next_interceptRouteNextUrl`) prints in red, and so does every JS file that only a router-state response referenced. Each revealing response body is saved to `<output>/<host>/___rsf_revealed/<method>/`, with an `index.json` listing the method, URL, request headers and chunk URLs for each one. (`lazyload`, `run`)

### Changed

- Updated taintwire to 0.2.0-alpha.8, adding path-aware interceptors and sink exclusions and improving local variable flow precision. (`analyze`, `map`, `run`, `taintwire`)
- `next_interceptRouteNextUrl` also reports a response that carries an intercepting segment (such as `(..)photo`) missing from the plain response. Intercepting routes built only from Server Components load no new chunks, so they were missed before. (`lazyload`, `run`)

## 2.1.0-alpha.5 - 2026-11-26

### Added

- `--compress-js-files <compression-type>` archives the JS output directory once everything that reads it has finished, then deletes the directory. Types: `tar` (`.tar`), `gzip` (`.tar.gz`), `brotli` (`.tar.br`), `zstd` (`.tar.zst`, Node.js 22.15 or later) and `zip` (`.zip`, up to 65,535 files and 4 GiB). `run` archives `output` in single-target mode and each target's directory in batch mode after it is merged into the global `js-recon.db`. `lazyload` archives its output directory when it finishes. Only regular files and directories are stored: symlinks are left out, hard links are stored as copies, member names stay under the archived directory, modes are reset to 0644/0755 with no owner, and the archive is created owner-only (0600). An existing file or symlink at the archive path is never overwritten. If the type is invalid or the archive can't be written, the command exits with `42` and the directory is kept. If the archive is written but the directory can't be removed afterwards, the archive is kept and the command also exits with `42`. In batch mode `42` takes precedence over the exit code for failed targets. (`lazyload`, `run`)
- `taintwire analyze` prints a finding's confinements under it: where the tainted value lands in the sink (a same-origin path, the query or fragment, a fixed origin, a jQuery selector that doesn't start with `<`, or a sink API that confines it, such as same-origin `history.pushState` or a `postMessage` with a pinned target origin). They come from the taintwire-queries pack and are kept in `taintwire.json` (`confinements`) and SARIF (related locations and `properties.confinements`). `--analyze-taintwire` writes them to `analyze.json` too. (`analyze`, `run`, `taintwire`)
- `taintwire analyze --suppress-confined` leaves out findings whose confinement is a barrier for their rule. Navigation and link rules accept a path, query, fragment or origin; client-side path traversal rules accept only the query or fragment, since `../` still traverses after a fixed path; jQuery selector rules accept a selector; `dom_data_manipulation` and `web_message_manipulation` accept a confining sink API. Other rules, including custom rules not in that list, are never suppressed. A suppressed finding doesn't hide the same location when another graph reports it unconfined. (`taintwire`)
- Each finding with interceptors or confinements gets an `explanation`, in the JSON output and in SARIF `properties.explanation`, that keeps the two apart: the confinements side says whether they are a barrier for the rule (the `--suppress-confined` policy), which kinds were found and why; the interceptors side always has `barrier: null`, since there is no interceptor policy yet. SARIF related locations are labelled `interceptor:` or `confinement:`. (`analyze`, `run`, `taintwire`)

### Changed

- taintwire is updated to 0.2.0-alpha.7, which runs the confinement queries of a sink selector. `taintwire analyze` without `-q` now downloads taintwire-queries v0.2.0, which adds interceptors, confinements and the `dom_clobbering_sanitizer`, `innerhtml_detached_decode` and `jquery_selector_url` rules. (`analyze`, `map`, `run`, `taintwire`)

## 2.1.0-alpha.4 - 2026-11-23

### Added

- `taintwire analyze` uses the taintwire-queries pack when `-q` is not given. It is downloaded to `~/.js-recon/taintwire-queries` and checked against the latest GitHub release, like the rules pack (`--disable-rules-version-check` skips the check). The `-w-rules` Docker images ship it. (`taintwire`)
- `taintwire analyze` prints the conditions a value passes before it reaches the sink (from the pack's interceptors) under each finding, and keeps them in the output. It always writes `--output-json` (default `taintwire.json`, the `analyze.json` finding shape), and writes SARIF 2.1.0 with `--output-sarif <file>`, where the conditions are related locations, branch steps of the code flow and properties. `-o` is removed. (`taintwire`)
- `taintwire build` and `taintwire analyze` show progress bars. (`taintwire`)
- `--map-taintwire` loads every file into one linked graph (no prefilter), so calls are resolved across webpack, Turbopack and ES-module chunks and classic scripts. For Next.js it loads the chunk files and maps results back to modules. Its value resolver follows destructuring, object and array literals, and React hooks (`useState` with its setter and `slicedToArray`, `useRef`, `useMemo`, `useReducer`, `useContext`). (`map`, `run`)
- The generic lazyload saves the JavaScript in event-handler attributes (`on*`) as `<attr>-N.js` and in `javascript:` attribute URLs as `javascript-N.js`, next to the page's inline scripts, with a `File Source` header. Identical bodies on a page are saved once. (`lazyload`, `run`)

### Changed

- The refactor step of `run` is now opt-in with `--enable-refactor`, which replaces `--disable-refactor`. A `run.disableRefactor` key left in an existing config file is ignored. (`run`)
- The Next.js lazyload method `next_routerStateForge` is split into two methods, so each technique can be turned on or off on its own. `next_rsfAncestorClaim` claims the route's parent path segments as ordinary segments (the full parent chain, then only the first segment). `next_rsfParamBruteforce` claims the last parent segment as a dynamic route segment, guessing its parameter name from the wordlist and then from names found in responses already received (`--rsc-param-bruteforce-limit`). With both on, the requests are the same, in the same order, as before. `next_routerStateForge` is no longer a valid name for `--include-methods` or `--exclude-methods`. The research-output keys `next_routerStateForge`, `next_routerStateForge_metadataOnly` and `next_routerStateForge_legacyKeyAccepted` are replaced by `next_rsfAncestorClaim`, `next_rsfParamBruteforce` (each with a `_metadataOnly` variant) and `next_rsf_legacyKeyAccepted`. (`lazyload`, `run`)

### Fixed

- `--analyze-taintwire` runs the rules on one linked graph of every chunk, with the prefilter applied per linked unit, so flows across classic scripts and chunks are found. (`analyze`, `run`)
- `--analyze-taintwire` skips known vendor library builds (by `File Source` name or banner) unless `--taintwire-include-vendor` is set. On sites without a bundler, unminified UMD React, ReactDOM or AngularJS builds made it run for over 15 minutes with no output. It now prints progress per graph and rule, and rewrites `analyze.json` after every rule so an interrupted run keeps its findings. (`analyze`, `run`)
- `--map-taintwire` only takes a config call whose method or type is an HTTP verb, rejects client-call URLs that contain whitespace or markup, only treats `{url}` objects with request keys as config calls, and caches resolver lookups (each point query on a whole-app graph cost 5-20 ms). (`map`, `run`)
- A site that loads React or Vue as a global script build with no bundler is now crawled with the generic lazyload. (`lazyload`, `run`)
- Pages that differ only by query string (`/post?id=1`, `/post?id=2`) share an output directory, and each one's inline and attribute scripts overwrote the previous page's. A taken file name is now skipped if the body is the same, and otherwise the next free number is used. (`lazyload`, `run`)
- taintwire is updated to 0.2.0-alpha.6. Classic scripts are linked through their shared global scope, ES-module chunks (Vite, Rollup, esbuild) through their imports and exports, a sink can list the conditions before it, and a sloppy-mode global assigned without a declaration (`x = v`, common in inline event handlers) now carries its value to later reads of `x`. (`analyze`, `map`, `run`, `taintwire`)

### Security

- `hono` is overridden to 4.13.19 (`GHSA-4m76-xfj5-7975` and others), a dependency of `@modelcontextprotocol/sdk`. (`mcp`)

## 2.1.0-alpha.3 - 2026-11-09

### Added

- `taintwire build -o <file>.tw` writes one PookieGraph per unit instead of one graph of every file: each file plus the files that define the modules it loads through the webpack or Turbopack registry, transitively. The unit graphs and a `manifest.json` are packed into one `.tw` file (a tar archive), and `taintwire analyze -g <file>.tw` runs the rules on each unit's graph in turn, reporting a finding once even if several units contain it. A `.tw` saves memory only when every unit is much smaller than the app; in most framework builds the shared framework and vendor chunks are loaded into every unit, so it is larger and slower than a `.pg`. The default output stays `graph.pg`. A `.tw` whose `manifest.json` is missing, malformed or empty, or names a file outside the archive, exits with `39`. (`taintwire`)
- `--buffer-pool <MB>` and `--threads <n>` on `taintwire build` and `taintwire analyze` set the memory taintwire's database may use per graph and its query threads. (`taintwire`)

### Changed

- taintwire is updated to 0.2.0-alpha.3. Its database now takes at most half of the memory the process may use, which is the container's limit inside Docker or Kubernetes. Before, the limit was sized from the host's RAM even inside a container, so a large app could grow past the container's limit until the container killed the process; past the new limit, a load or query fails with `The buffer pool is full`. Queries run on 2 threads instead of one per core of the host, which lowered the peak CPU of `taintwire analyze` by about a third with the same run time. Query results are freed as soon as they are read, which lowers memory when graphs are built one after another. (`analyze`, `map`, `run`, `taintwire`)

## 2.1.0-alpha.2 - 2026-11-06

### Security

- `npm audit` is clean again; it had reported 51 vulnerabilities (32 high). `zod` moves to 4.6.7: no 3.x release fixes the memory-exhaustion advisory, and `jimp`, which `cli-print-img` uses, is overridden to the same version. `undici` moves to 7.30.2. Transitive `@hono/node-server`, `body-parser`, `fast-uri`, `glob`, `ip-address`, `minimatch` and `qs` are updated, and `deepmerge` is pinned to 4.1.2, which predates the prototype-poisoning advisory. (all)

### Added

- New `taintwire` command builds a PookieGraph (a `.pg` file) once and queries it with `.pgq` files. `taintwire build -d <dir> -o graph.pg` loads every JS file of a directory (for example lazyload's `output/<host>`) into one [taintwire](https://taintwire.js-recon.io) graph. The files are linked through the webpack or Turbopack module registry, so a value can flow from one chunk into another. `taintwire analyze -g graph.pg -q <file/dir>` runs the rules in `.pgq` query files against it and writes the findings to `taintwire.json` (the `analyze.json` shape). `taintwire validate -q <file/dir>` checks query files without a graph. A `.pgq` file is a TypeScript module of Cypher selectors and rules, evaluated in a separate, locked-down Node.js process that can read only its query pack (Node.js 22.15 or newer); the [taintwire-queries](https://github.com/js-recon/taintwire-queries) repository is the public pack. Each finding's `message` is the rule's own message. A rule that fails while running is reported and the other rules still run; the command then exits with `41`. New exit codes `37` to `41`. (`taintwire`)
- New rule type `taintwire` and the `--analyze-taintwire` flag on `analyze` and `run`. A taintwire rule's steps are Cypher queries over a [taintwire](https://taintwire.js-recon.io) graph of each `mapped.json` chunk: a step's row ids are passed to later steps as `$<step name>`, and a step with `taintFrom` keeps only the rows that a value from that step flows into (strict, lenient or deep, with an optional `maxHops`), following variables, function arguments and return values. An optional rule-level `prefilter` regex skips chunks before they are loaded. The rules run through taintwire's pgq runner (`runPgq`). They are opt-in because loading the graphs is slow: without the flag, `analyze` prints `Skipped N taintwire rule(s)`. A `taintFrom` must name an earlier step and `maxHops` can be `0`; a step whose `requires` names no earlier step gives no findings. Chunks over 8 MB are skipped with a warning, like `map --map-taintwire` files. When a taintwire rule fails, the other rules' findings are still written and the command exits with `41` (`run` still writes the report). js-recon-rules 2.0.0 ships 31 of them. (`analyze`, `run`)
- New Next.js lazyload method `next_interceptRouteNextUrl` covers intercepting routes defined under a path that middleware guards, such as `app/admin/@modal/(..)pub/[id]`. Next.js serves such a route through its public source route when the request sends a `Next-Url` header naming the guarded path, and the middleware matcher only sees the public URL. The method reads the intercepting-route rules from `_buildManifest.js` (`__rewrites.beforeFiles`, the `next-url` condition). When the crawl hasn't found that file, it builds the URL from the buildId in the landing page. Each rule's parent path and every crawled, `strings`-extracted or `--wordlist` path gets a plain request. A path that redirects then gets the same path and its `/_next/data/<buildId>/<path>.json` route with `x-nextjs-data: 1`. The path counts as middleware-guarded if a response carries a header only middleware sets (any `x-middleware-*`, `x-nextjs-redirect` or `x-nextjs-rewrite`). For each rule whose condition matches a guarded path, the public route is requested with `Next-Url: <parent>`, and chunk paths that are missing from the plain response are downloaded. Without a manifest, the method tries every pair of guarded path and public page, up to 200 pairs. Manifest strings that Next.js hoisted into the manifest function's parameters are resolved, only `header` conditions count, and a manifest that doesn't parse falls back to the pairs mode. Each matching guarded path is also tried as `Next-Url`, next to the rule's parent path. Data routes keep the `basePath`, new chunks resolve against the asset prefix or `basePath` of the known chunk URLs, and the crawl target is always a candidate. The rule's `next-url` regex comes from the target, so each match runs with a 100 ms time limit. It runs after `next_routerStateForge` on every Next.js lazyload pass, and `--include-methods`/`--exclude-methods` control it. (`lazyload`, `run`)

### Changed

- taintwire is updated to 0.2.0-alpha.2. (`analyze`, `map`, `run`, `taintwire`)
- `--wordlist` entries now also feed `next_interceptRouteNextUrl`, as well as `next_routerStateForge`. (`lazyload`, `run`)

### Fixed

- `mcp --server` no longer prints the banner. The banner is an image written to stdout, which is the server's JSON-RPC channel, so MCP clients got a corrupted stream. (`mcp`)

## 2.1.0-alpha.1 - 2026-10-21

### Added

- `js-recon.db` now has a `raw_files` table holding the JavaScript files `lazyload` downloaded, so the database is a self-contained export of a session. Each row stores the file's path (relative to the database's directory), the URL it was downloaded from, and its contents. `run` fills it automatically; the `report` module fills it when given the new `-d/--js-dir <dir>` option (the MCP `report` tool takes `jsDir`). In a batch run the combined database gets the same table with a `domain` column. (`report`, `run`)
- New `--map-taintwire` flag on `map` and `run` resolves API calls with [taintwire](https://taintwire.js-recon.io) instead of the Babel resolvers, for every tech (`next`, `react`, `vue`/Nuxt, `svelte`, `angular`). taintwire loads the JavaScript files (for Next.js, each webpack/Turbopack module) into a graph of their syntax tree and value flow, and Cypher queries find the calls and trace where their URL, method, headers and body come from: `fetch` and `$fetch`, a `fetch` passed in by destructuring (SvelteKit `load`), Nuxt's compiled `useFetch`, `XMLHttpRequest`, HTTP clients (`.get`/`.post`/..., prefixed with the `baseURL` of the `create()` call the client comes from), `({ url, method })` config-object calls such as `axios({...})` and `new X({...})`, and Next.js Server Actions. It follows local wrappers to each caller, so a wrapper called with two paths yields both URLs. The Babel resolvers moved to `src/map/babel-legacy/` with no change in behavior, and are still the default. (`map`, `run`)
- OpenAPI output keeps `{param}` placeholders of absolute URLs as path parameters instead of percent-encoding them to `%7Bparam%7D`. (`map`)

### Changed

- `report` now creates any missing tables in an existing `js-recon.db`, so a database from an older version gains new tables such as `raw_files` instead of failing on insert. (`report`)
- A batch run (`-u <file>`) in which some targets fail now exits with code `36` instead of `1`, after printing `[!] Batch completed: <failed> of <total> targets failed`. The targets that succeeded have already written their output and been merged into the batch's `js-recon.db`, so a caller can keep them instead of discarding the whole run. A batch in which every target fails, or one stopped by an error outside the per-target loop, still exits with `1`. (`run`)

### Fixed

- An Angular target whose script URLs all answered with an HTML fallback page made `map` fail with `ENOENT ... scandir` on the host directory lazyload never created, which failed the target and, in a batch, the whole run's exit code. In a batch run the same target instead went through `map`, `analyze` and `report` with no files. The target now ends after lazyload with a notice in both modes, as a generic target without JavaScript does. (`run`)

## 2.0.1 - 2026-10-20

### Security

- Bumped `hono` to 4.13.13 (`GHSA-5r4p-p66f-jhc7`, via `@modelcontextprotocol/sdk`) and the dev dependency `vite` to 8.3.4 (`GHSA-698v-4r3x-3vcv`, `GHSA-r825-w8mm-5pxw`, `GHSA-587h-7wmj-h5pm`, via `vitest`).

### Changed

- 2.0.1 promotes 2.0.1-beta.8 to stable with no code changes apart from the dependency updates above. See the 2.0.1-alpha.* and 2.0.1-beta.* entries below for what changed since 1.4.4.

## 2.0.1-beta.8 - 2026-10-17

### Fixed

- `lazyload` and `run` no longer treat ordinary pages from sites with Cloudflare JavaScript Detections (Bot Fight Mode / Bot Management) as challenges. Cloudflare injects its `/cdn-cgi/challenge-platform/scripts/jsd/main.js` beacon into every page it serves successfully, and that path matched the challenge-platform marker, so every crawled page started a headless-browser retry that could never "clear" it. A 200-page generic crawl spent about 20 minutes per target this way. Real interstitials are still detected by their `.../orchestrate/chl_page/...` script, challenge title, `_cf_chl_opt` or `cf-mitigated: challenge` header. (`proxy`, `utility`)
- The CDN/WAF headless-browser fallback reuses one browser, with a fresh browser context per request, instead of launching Chrome for every blocked request. After 3 consecutive challenges the browser cannot clear on a host, it stops retrying that host for the rest of the run. In the Docker image every launch left Chrome's helper processes behind as zombies; one long Kubernetes crawl launched about 5,300 browsers and leaked about 55,000 zombie processes until the node ran out of PIDs and evicted the pod. (`utility`)
- The lazyload hard timeout (`--lazyload-timeout`) now stops `next_routerStateForge` and every other batch built on `runWithConcurrency` or the raw request helper. They ignored the timeout and kept probing every remaining candidate route: on a large Next.js app the step logged "waiting for in-flight work" for about 2.5 hours after a 30-minute timeout. (`lazyload`, `utility`)
- In a multi-target run, a target whose redirects end on a page another target already crawled with the generic crawler (wildcard-DNS subdomains, `http`/`https` pairs of one host) now skips the duplicate crawl instead of crawling the same site again. (`lazyload`)
- A framework detection that times out or is cancelled no longer hands the previous target's intercepted URLs to the generic crawl, which downloaded the earlier target's JavaScript into the current target's output. (`lazyload`)
- `lazyload` resolves a page's relative script, module-preload and link paths against the URL its redirects ended on, as a browser does: in the generic crawler, framework detection, and the React, Vue and Svelte page parsers. They resolved against the requested URL, so on a target that redirects elsewhere (`http` to `https`, an apex domain to `www`, a vanity host) relative scripts were requested from the wrong host, and a redirect that dropped the path returned the landing page in place of the script. Responses from `makeRequest` now carry the final URL in `response.url`, including those served from the response cache (a new `final_url` column, added to existing cache files) and from the headless-browser fallback. Only a target's own redirect decides where it lives: a crawled page that redirects elsewhere, such as to an SSO provider, contributes no scripts or links, so following a redirect never widens a crawl. (`lazyload`, `utility`)
- The generic crawler no longer saves challenge pages, error pages or HTML fallbacks as `.js` files. Each download is checked first: a non-2xx response, a CDN/WAF challenge or block, or an HTML document body is skipped and reported as an invalid response. Any content type is still accepted, because some servers send real JavaScript as `text/html`. A crawled page that is still a CDN/WAF challenge after the fallbacks contributes no scripts, since they belong to the challenge rather than the site. (`lazyload`)

### Changed

- The Docker images now run js-recon under `tini` (`tini -s`), which reaps the helper processes Chrome leaves behind when a browser closes. Previously js-recon ran as PID 1 and never reaped them, so zombies piled up for as long as the container ran.

## 2.0.1-beta.7 - 2026-10-11

### Changed

- Updated runtime dependencies: `marked` 16.1.2 to 18.1.0, `puppeteer` 25.9.0 to 25.13.0, `openai` 7.8.0 to 7.30.1, `@anthropic-ai/sdk` 0.122.0 to 0.132.1, `@aws-sdk/client-api-gateway` 3.1121.0 to 3.1147.0, `@babel/*` to 8.0.6/8.0.7, and patch updates to `chalk`, `inquirer`, `ollama`, `prettier`, `ws` and `yaml`. The Docker image now builds on `puppeteer/puppeteer` 25.12.0.

## 2.0.1-beta.6 - 2026-10-09

### Changed

- Log messages on the normal recon path use neutral wording instead of `exploit`, `forged`, `bypass` and `bruteforcing` (for example `Raw exploit request failed` is now `Raw request failed`, and `Forged next-router-state-tree bypass` is now `Router-state request (content)`). AI coding and analysis agents were refusing to continue when this output was pasted into them. Only the wording changed; behavior, method names and `--include-methods`/`--exclude-methods` values are the same. (`lazyload`, `map`, `run`, `proxy`, `utility`)

## 2.0.1-beta.5 - 2026-10-07

### Security

- Bumped `undici` to 7.30.0 (`GHSA-3wwx-pv8p-q78v`, `GHSA-pmjh-fq2x-6v4x`, `GHSA-r53p-7pc4-xj5r`, `GHSA-rfgv-xxqx-mfg5`, `GHSA-3xpg-4rpp-hhhm`, `GHSA-2jfj-6hjv-fm6j`, `GHSA-2gqq-gqf2-x968`, `GHSA-w293-vg96-wgc3`, `GHSA-8436-99hf-9mmv`, `GHSA-rx4f-c7p8-82vq`), `shell-quote` to 1.12.0 (`GHSA-pqg4-j6r4-53mv`) and `@modelcontextprotocol/sdk` to 1.32.1, and refreshed transitive dependencies (`proxy-addr`, `source-map-js`, `brace-expansion`, `fast-uri`, `ip-address`) to their patched versions.
- Replaced `patch-package` with a small postinstall script (`scripts/postinstall-patch.mjs`) that applies the same `puppeteer-extra-plugin-user-data-dir` fix for `rimraf@6`. This removes the `patch-package` → `find-yarn-workspace-root` → `micromatch` → `braces` chain, which has no patched `braces` release (`GHSA-vfj7-8cjw-p6xm`).

### Fixed

- Puppeteer now routes the `oxylabs` proxy method through the same datacenter entry endpoint as every other request, `dc.oxylabs.io:8000`. When the method moved to the datacenter proxy scheme, only the request path changed. Browser launches still pointed `--proxy-server` at the residential entry endpoint `pr.oxylabs.io:7777` while authenticating with the datacenter username. (`proxy`, `lazyload`, `run`)

### Added

- The Oxylabs entry endpoint is configurable as `host:port`, and still defaults to the datacenter endpoint `dc.oxylabs.io:8000`. Set it with `oxylabs.endpoint` in the YAML config (used by `--oxylabs-waf-fallback`), with `endpoint` in the `oxylabs` block of a proxy config file, with `proxy -i --oxylabs-endpoint`, or with `JS_RECON_OXYLABS_ENDPOINT`, which overrides both files unless `--ignore-proxy-env` is set. Requests and Puppeteer launches both use it. A value with a scheme, credentials, a path or no port is rejected before any request is sent, as is a numeric host that is not a plain IPv4 address (an octet over 255, or an octal or hex form such as `010.0.0.1` that the URL parser would turn into another address). Because the endpoint receives the Oxylabs password, an endpoint in a proxy config file or the YAML config only receives a password from that same file, never one from the command line, the environment or the `proxy -i` prompt. (`proxy`, `lazyload`, `run`)

## 2.0.1-beta.4 - 2026-09-28

### Fixed

- `lazyload` no longer exits `33` with `TypeError: Response constructor: Invalid response status code 204` when a request returns HTTP `204`. The request helper rebuilds every buffered, cached or API Gateway response with a body, and the Fetch `Response` constructor rejects any body (even an empty one) for null-body statuses (`204`, `205`, `304`). These statuses are now rebuilt with a `null` body. (`lazyload`, `utility`)
- `lazyload` no longer exits `34` with an unhandled `TypeError: Cannot read properties of undefined (reading 'e')` rejection when a Next.js page has `async` chunk URL builders. Every matched builder was run synchronously in the sandbox. An `async` builder depends on outer webpack runtime state, so it returned a Promise that rejected, and nothing awaited or caught it. The sandbox now catches a Promise returned by any builder and skips that builder's output. This applies to the Next.js, Nuxt.js, Vue.js and shared webpack chunk parsers. (`lazyload`)
- `lazyload` no longer exits `33` with `TypeError: Cannot read properties of undefined (reading 'split')` when the Nuxt.js chunk URL builder is a map literal (for example, `function(t){return ({...})[t]+".js"}`). The AST parser assumed every builder reads a public-path member such as `f.p` and indexed the first one without checking it existed. Builders with no such member are self-contained, so they now run as-is (with a warning) and their chunks are still collected. (`lazyload`)
- `run` and `lazyload` no longer exit `34` with an unhandled `Protocol error (Network.setUserAgentOverride): Target closed` rejection when framework detection times out while the browser page is still being set up. The stealth plugin sends that user-agent override without awaiting it, so closing the browser on cancellation left a rejection nothing could catch, and detection also started a second close that raced the first. Cancellation now owns a single awaited close, and `Target closed` errors are treated as expected only while that close is running (plus a 1-second grace window). Any other unhandled rejection still exits `34`. (`lazyload`, `run`)
- `run` and `lazyload` no longer die with Node's exit `13` ("unsettled top-level await") after the lazyload hard timeout or framework-detection timeout fires. Framework detection waited without limit for every response body the browser captured, and a body read can stay pending forever once cancellation closes the browser (or for a streaming response that never ends). Detection now waits at most 10 seconds for captured bodies after page load, and at most 1 second once cancelled, then abandons the rest, so the run moves on with what was already downloaded. (`lazyload`, `run`)
- `map` no longer runs out of heap memory (exit `134`) while resolving `fetch` calls in a single large React, Vue.js, Svelte/Astro or Angular bundle that is still under the 8 MB file-size limit. Each pass of the `fetch` resolver kept its parsed file's Babel AST alive after the pass finished. Two things held it: the parse was an inline local of the async resolver, which stays reachable until the resolver returns, and each saved call site's outer-function chain still pointed at AST nodes. A Babel AST plus its path/scope caches can be around 200 times its source size, so a few-MB bundle had two copies pinned before the caller-resolution pass parsed a third. Per-file parsing now runs in its own function, and saved call sites drop every AST node reference in the chain (the `XMLHttpRequest` resolver too). Only one file's AST is alive at a time. (`map`)
- `map` no longer runs out of heap memory (exit `134`) in the Vue.js HTTP client cross-file resolution pass on sites with many JavaScript chunks. The resolver parsed every downloaded chunk and kept all of their Babel ASTs alive in its module index. The index now stores only module IDs and file paths, and parsed chunks are held in an LRU cache capped by retained AST size (1,000,000 Babel nodes, not a file count, so a few very large chunks can't blow the heap either). Evicted chunks are re-parsed when needed. (`map`)
- `map` no longer runs out of heap memory (exit `134`) while resolving Vue.js `XMLHttpRequest` (and `fetch`/HTTP client) callers, before the cross-file pass above even starts. The caller lookup parsed every candidate file on its first search, including files that could not contain the caller, and kept every Babel AST for the rest of the pass. The existing 50 MB cap only limited raw source size, and a Babel AST is many times larger than its source. The lookup now parses a file only when it contains a candidate call, and it keeps parsed files in an LRU cache capped at 4 MB of source. Evicted files are re-parsed when needed, so caller coverage stays the same. (`map`)
- `run` no longer exits `1` after a completed analysis when the optional post-report refactor fails. A React webpack chunk with a duplicate lexical declaration (for example, two `const` bindings of the same name in one scope) made Babel's traverse throw `TypeError: Duplicate declaration`, which aborted the whole refactor and the run. The `react-webpack` refactor now logs and skips only the offending chunk, and `run` treats any refactor failure as a warning for every framework branch, since lazyload, map, analyze and report have already finished. (`refactor`, `run`)
- A corrupt or stale cached banner logo (`~/.js-recon/logo.png`) no longer aborts the CLI at startup, before any command runs. The logo render error (for example, `Could not find MIME for Buffer`) escaped the banner and crashed the process with exit `255`. The banner image is now best-effort: a render failure is ignored, the bad cache file is deleted so the next run downloads it again, and the text banner and command still run. A write error while downloading the logo is also caught instead of crashing. (`utility`)
- Upgraded `better-sqlite3` from `12.5.0` to `13.0.3`. 12.x only shipped per-ABI prebuilt binaries and had none for Node.js 26 (`NODE_MODULE_VERSION 147`), where building from source also failed, so the response cache database (`.resp_cache.db`) couldn't open and every module logged `Could not open response cache database`. 13.x is built on N-API and bundles its prebuilt binaries in the package, so one binary works across Node.js versions without a rebuild. This also drops the deprecated `prebuild-install` dependency tree. (`utility`, `report`)

### Security

- Pinned every dependency to an exact version: all `^` ranges in `package.json` (`dependencies`, `devDependencies`, `overrides`) are replaced with the exact versions already resolved in the lockfile, and a new `.npmrc` sets `save-exact=true` so future installs stay pinned.
- `package-lock.json` is replaced by `npm-shrinkwrap.json`. A `package-lock.json` is ignored when the package is installed from npm (`npm install -g @js-recon/js-recon`), so users' transitive dependencies could still float to newer, unreviewed versions. `npm-shrinkwrap.json` is published with the package and pins the whole dependency tree, with each tarball checked against its sha512 `integrity` hash. The `Dockerfile` and the release CI's `depx audit` step now use `npm-shrinkwrap.json`.
- Bumped the transitive `hono` dependency (via `@modelcontextprotocol/sdk`) from `4.13.0` to `4.13.9`, clearing moderate advisories `GHSA-gqvv-2mrq-wpjv`, `GHSA-g6gw-c38x-mqfc` and `GHSA-crvj-82cr-hjcx` that failed CI's `npm audit` gate.

## 2.0.1-beta.3 - 2026-09-03

### Changed

- Bumped dependencies via Dependabot: `puppeteer`/`puppeteer-core` (Docker images, #179), the `actions/*` GitHub Actions group (#181), the npm minor/patch group covering 10 packages (#182), and `inquirer` to 14.0.2 (#176).
- Removed the `@types/chalk` dev dependency — it's a deprecated stub package superseded by `chalk`'s own bundled type definitions (unused since the `chalk` v6 bump); nothing in `src/` referenced it (#177, closed instead of merged).

### Fixed

- Reverted `datatables.net-dt` back to `^2.3.8` after #175 bumped it to `3.0.1` — DataTables' styling package must match the core `datatables.net` library's major version, and `datatables.net` itself stayed on `^2.3.6`. `report`'s local asset path (`genHtml.ts`) resolves both from `node_modules`, so the mismatch would have shipped 2.x DataTables JS paired with 3.x CSS in generated HTML reports.

### Security

- Removed `safePath()` from `src/lazyLoad/sourcemap.ts`, an unused path-sanitization function whose single-pass `../` regex strip could leave a traversal sequence behind (CodeQL `js/incomplete-multi-character-sanitization`). The function had no callers anywhere in the codebase; the actual source-map output write path is already bounded correctly by `resolveSourceMapOutputPath()` in `src/sourcemaps/index.ts`. (`lazyload`)

## 2.0.1-beta.2 - 2026-09-03

### Added

- New `--header-file <path>` option on `run`: a private-header alternative to `-H/--header` for credential-bearing headers. Unlike `-H`, which is sent with every request, a header from `--header-file` is only ever attached to a request whose destination origin exactly matches one of the URLs explicitly supplied via `-u` — never a cross-origin subresource, a redirect off that origin, or any AI/MCP/proxy call. The file must be owner-only (`chmod 600`), not a symlink, and contain 1-16 `Name: value` lines; any violation, or a collision with `-H`/`--header`, or combination with `--oxylabs-waf-fallback`/`--proxy-waf-fallback`, fails before any network activity (exit code `35`). (`run`)

### Security

- `--header-file` private headers are now withheld from plain-HTTP destinations, even when the origin exactly matches an explicitly supplied `-u` target. `getPrivateHeadersForUrl` (`src/utility/globals.ts`) — the single choke point every private-header call site routes through — now requires `https:` in addition to the existing origin-allowlist check, so a credential-bearing header can never be sent in cleartext. (`run`, `utility`)

## 2.0.1-beta.1 - 2026-08-17

### Added

- New `nuxt-dev` tech: detects a Nuxt.js dev server (`nuxi dev` / `npm run dev`) as a distinct tech from a production `nuxt` build, mirroring `next-dev`/`vue-dev`/`svelte-dev`/`react-dev`/`angular-dev` (#194). Nuxt 3/4 (Vite) and Nuxt 2 (webpack) dev-server markers were **both** confirmed live this round — unlike several sibling `*-dev` webpack branches. `checkNuxtDevServer.ts` looks for Nuxt's own `/_nuxt/`-prefixed Vite client path (`/_nuxt/@vite/client`, distinct from vanilla Vite's root `/@vite/client`) plus a weak `__NUXT_DEVTOOLS_TIME_METRIC__` inline-script signal for Nuxt 3/4, and an unhashed `_nuxt/app.js` entry filename plus a `/__webpack_hmr` intercepted-request pathname for Nuxt 2. The gate is checked only after `checkNuxtJS` matches, at both the HTML-level check and the intercepted-URL fallback. No dedicated crawler was needed — the existing `nuxt_js/*` pipeline already handles dev mode once two shared (not dev-specific) bugs were fixed: `nuxt_stringAnalysisJSFiles.ts`'s literal-path scanner previously matched only a bare `.js` suffix, missing every cache-busted (`?v=<hash>`) Vite import and every raw `.mjs`/`.ts`/`.vue` dev-mode source reference; and a malformed/oversized literal (for example, an entire module's source embedded in a webpack `eval`-devtool string) could throw inside the per-file resolver and permanently block that file from ever being marked analyzed, spinning the discovery loop forever. A third, general bug (affecting every `*-dev` webpack branch, not just Nuxt's) was also fixed: `techDetect/index.ts` no longer reads the full response body of an intercepted `text/event-stream` connection (for example, a webpack-hot-middleware HMR socket), which previously hung tech detection indefinitely against any webpack dev server with an open HMR connection. `run`'s tech allow-list and pipeline condition were extended accordingly (Nuxt's map/analyze calls already hardcode `"vue"` regardless of dev/prod, so no new remap arm was needed). Benchmarked at effectively complete recovery for both Nuxt generations against an independent `katana` crawl (Nuxt 3: 176/177 URLs, the one miss being a Vite-internal-only file never fetched as app content; Nuxt 2: 0 missed, full overlap) and cross-checked with a `jsr-network-bench` dual-capture pass showing zero real discovery gaps. (`lazyload`, `run`)

### Fixed

- `run`'s generated OpenAPI spec and Postman collection now use the actual target URL instead of a placeholder: `openapiGenerator.ts`'s `servers[].url` and `postmanGenerator.ts`'s `baseUrl` variable read a new `targetUrl` global (`src/utility/globals.ts`), set from the `-u` value at the start of `processUrl`, falling back to the previous `{{baseUrl}}`/`https://example.com` placeholder if unset. `setTargetUrl` strips `username`/`password`/`search`/`hash` before storing, so a `-u` value carrying basic-auth credentials or a signed query token doesn't leak into the generated artifacts. (`run`, `openapi`, `postman`)
- Nuxt 2 dev-server detection (`checkNuxtDevServer.ts`) no longer misclassifies a production build as `nuxt-dev`: the unhashed-entry marker now requires the full `/_nuxt/app.js` suffix (was matching any `app.js` basename, for example, `/assets/app.js`), and the webpack-HMR marker requires a complete `__webpack_hmr` path segment instead of a bare substring match.
- `techDetect/index.ts`'s event-stream content-type check is now case-insensitive, so a server returning `Text/Event-Stream; charset=utf-8` (mixed case, with parameters) still gets skipped instead of hanging tech detection on that persistent HMR connection.
- `refactor -t react-webpack`'s webpack-async-chunk-loading rewrite (`requireParam.e(N).then(requireParam.bind(requireParam, N))` → dynamic import) now emits a real `ImportExpression` node (`t.importExpression`) instead of a `CallExpression` with an `Import`-type callee — the latter is Babel 7's legacy shape and is no longer a valid expression under the `@babel/types` v8 migrated in this same release, which silently broke `renameRouteComponents`' route-component renaming for any React-Router lazy route using this webpack pattern.
- AI SDK clients (`src/utility/ai.ts`) are now constructed lazily on first use instead of at module load. The `openai` dependency's v7 line changed its `OpenAI` client constructor to throw immediately when no `apiKey` is configured, which crashed **every** js-recon invocation on import — not just runs that actually use an AI feature (`mcp`'s AI chat, `analyze`'s AI-assisted rule helpers) — for any user who hadn't set an AI API key. The OpenAI, Ollama, and Anthropic clients are now held behind `??=`-memoized getters and only instantiated the first time `ai()` resolves a provider, so an unconfigured AI provider is inert until actually selected. (`ai`)
- Migrated `@babel/types`, `@babel/parser`, and `@babel/traverse` from v7 to v8 (`^8.0.4`), dropping the now-stale `@types/babel__traverse` pin that was shipping a duplicate nested v7 type copy. Beyond the mechanical fallout of v8 dropping default exports (namespace imports) and no longer CJS-interop-wrapping `traverse`/`generator` (removing the `(_x.default ?? _x)` unwrap pattern) across roughly 120 call sites, the upgrade carried one real functional risk that was caught and fixed in the same change: v8's parser now emits a dynamic `import(...)` call as an `ImportExpression` node directly, rather than the v7 shape (a `CallExpression` with an `Import`-type callee). Four dynamic-import detection call sites still checked for the old shape — `angular_recursiveChunkImports.ts`, `vue_jsImports.ts`, `react-vite`'s and `refactor/react/transform.ts`'s import-rewriting — and would have silently stopped matching any dynamic import in every affected pipeline had they not been updated to also recognize `ImportExpression`. Verified with a clean `tsc` build, the full unit suite, an end-to-end `run` against local targets, and a `refactor -t react-webpack` pass against a real code-split React bundle. (`lazyload`, `map`, `analyze`, `refactor`, `endpoints`, `strings`)

### Security

- CI workflow checkouts that don't perform an authenticated git operation (`codeql.yml`, `plumber.yml`, `pr_checker.yml`, the smoke-test workflows, most jobs in `build-and-prettify.yaml`/`promote-js-recon.yml`) now set `persist-credentials: false`, so the ambient `GITHUB_TOKEN` isn't left in `.git/config` for later steps or third-party actions in that job to read.

### Fixed

- `@babel/generator` (imported directly by `map`'s `esquery` interactive command) is now declared as a direct `dependencies` entry instead of only being present transitively via `@babel/traverse`/`@babel/core`.

## 2.0.1-alpha.3 - 2026-08-14

### Added

- New `vue-dev`, `react-dev`, `svelte-dev`, and `angular-dev` techs: each detects a dev server (Vite/webpack-dev-server for Vue and React, always-Vite for SvelteKit, and either the esbuild/Vite or legacy webpack builder for Angular) as a distinct tech from its production build counterpart, mirroring the existing `next-dev` tech. `lazyload` and `run` reuse each framework's existing crawler pipeline, with small additive fixes (import-following, filename sanitization, and chunk-map parsing) closing the gaps between dev-server output and production-build output. `map`/`analyze` remap each `*-dev` tech to its production equivalent so existing rules keep working unchanged.

### Fixed

- `lazyload`'s Svelte/SvelteKit inline-`<script type="module">` boot-pattern scan now also matches a static ES `import ... from "...js"` declaration, in addition to the dynamic `import("...")` call form it already handled. Some SvelteKit builds bootstrap the client via a static import instead of a dynamic one; since the entry chunk seeds the entire downstream chunk-discovery graph, missing it caused the whole crawl to collapse to a single JS file even though framework detection succeeded.

### Security

- Removed the `extract-zip` dependency, which carried a high-severity, unfixed advisory (`GHSA-jmr9-qjv8-65gv`, unvalidated symlink path traversal on archive extraction) with no patched release available upstream. `analyze`'s rules downloader now fetches the `js-recon-rules` release as a tarball and extracts it with the already-depended-on, actively maintained `tar` package instead.

## 2.0.1-alpha.2 - 2026-08-12

### Fixed

- The response cache is now backed by a single SQLite file (`.resp_cache.db`) instead of the previous JSON-based formats. `--cache-file`'s default changed from `.resp_cache.json` to `.resp_cache.db` across `lazyload`, `run`, and `load`. This is a clean break, not an in-place migration — an existing `.resp_cache.json`/`.entries/` directory from a prior version is left untouched but never read again; the first run after upgrading simply starts with an empty cache.
- `load` (Caido/Burp import) now writes each imported entry directly into the SQLite cache instead of building one large in-memory JSON object and serializing it in a single write at the end. This also removes the previous "cache too large to serialize as one JSON string" failure mode entirely.
- `lazyload`'s cache pre-creation step now opens the SQLite cache database up front instead of writing an empty JSON stub; a failure to open it is now a fatal error with a dedicated exit code (`32`) — see [Exit Codes](./exit_codes.md).

### Security

- Removed the `fs` npm package from dependencies. It was never referenced by the codebase and sat unused in `package-lock.json` as an extraneous entry; the `fs` package on npm (distinct from Node's builtin module) is flagged as malicious by OSV (`MAL-2025-21003`).
- Enabled Dependabot version updates for the npm, Docker, and GitHub Actions ecosystems, opening weekly pull requests against `dev` so outdated dependencies surface automatically instead of only being caught at release time.

### Added

- `lazyload`/`run` now decode inline (base64 or percent-encoded) `data:` URI sourcemaps found in `//# sourceMappingURL=...` comments — for example, Vite's `build.sourcemap: 'inline'` or webpack's `devtool: 'inline-source-map'`/`eval-source-map` — instead of treating the reference as a fetchable URL and losing the sourcemap entirely. Handled for every framework the crawler supports: React, Vue, and Svelte gained a `data:` branch; Next.js, Angular, and Nuxt gained sourcemap scanning entirely, where they previously had none.
- Release CI now runs a dependency-audit job before publishing to npm, blocking the release if any dependency is a known malicious package.
- `report.html` has a fancier, dark-mode-aware UI: a light/dark theme toggle (defaults to the OS color scheme, persisted via `localStorage`) restyles the navbar, collapsible sections, and the findings/mapped views; severity values render as colored badges. `report.html` no longer depends on any CDN to render correctly, including when opened directly via `file://`.
- New `-H/--header <name: value>` flag for authenticated scanning: repeatable, parses each value as `Name: Value` and applies it to every outbound request path (direct, SOCKS, HTTP, Oxylabs, AWS, and Puppeteer page loads). Available on `lazyload`, `run`, and `exploit`.
