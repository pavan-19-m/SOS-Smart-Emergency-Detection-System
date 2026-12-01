# Security and privacy review

## Local web workspace

- The Node server binds to `127.0.0.1` by default and serves only files beneath `web/` after path resolution.
- Responses include a restrictive Content Security Policy, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and no-cache behavior for unbundled assets.
- JSON request bodies are limited to 1 MiB and parsed with explicit error responses. Sensor model input is bounded and requires the simulation flag.
- Simulation incident writes require `isSimulation: true`, validate event/outcome and probability range, store in memory, and state that dispatch is suppressed. There is no real contact, Firebase, or notification client in this path.
- Browser profile/contact labels use local storage. The local app is single-user and does not implement authentication. Do not expose the server to a public network or treat browser local storage as a secure vault.
- The landing page contains no third-party scripts, API keys, user telemetry, or real coordinates. Its WebGL globe is conceptual.

## Existing mobile/backend system

Existing Firebase rules, validators, dispatch and Demo Mode tests are retained. This review does not replace a full deployment review. Firebase credentials are not configured here, so deployed authentication/rules/dispatch settings and production secret management were not validated. Flutter and Android tooling were unavailable, so the device permission surface was not tested in a built app.

## Verification evidence

Run `npm run check`, `npm test`, `npm --prefix backend/functions test`, and `npm --prefix backend/functions run lint`. The web API tests cover simulation flag rejection, suppressed mock records, API range/window validation, and static path traversal rejection. See [Testing Report](TESTING_REPORT.md) and [Known Limitations](KNOWN_LIMITATIONS.md).
