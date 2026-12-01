# Testing and Validation Report

Results below are from commands actually run during the December 1, 2026 completion pass.

## Web workspace and sensor inference

- `npm run check` — passed. Node syntax checks covered the local server, application, landing page, sensor engine, and scenarios.
- `npm test` — **13 passed, 0 failed**. Covers served landing/workspace routes, CSP and asset behavior, actual model bundle and benchmark prediction parity, sensor feature validation and physical bounds, anomaly vs normal scenario labels, API input validation, simulation-only incident isolation, journey check-in/missed handling, reset, and path traversal protection.
- Browser verification — landing page rendered and navigated into `/app`; overview and sensor lab rendered; real exported-model inference ran on a simulated 128-sample window; scenario playback advanced; simulation countdown could be cancelled or confirmed; simulated incident output explicitly reported suppressed dispatch/mock-only notification. The page showed the live sample count and inference result.

## Python data and ML pipeline

- `.venv\Scripts\python.exe data_science\scripts\04_feature_engineering.py` — passed; generated 11,499 windows, 8,192 train windows and 3,307 test windows; verified 28 train and 12 test subjects with no overlap.
- `.venv\Scripts\python.exe data_science\scripts\06_train_and_evaluate_ml.py` — passed; retrained and exported model bundle version 1.1.0 and refreshed evaluation outputs. The deployed Random Forest used 30 trees and achieved 100% accuracy on the controlled, subject-disjoint event holdout; this is not real-world fall/accident validation. The separate real UCI HAR activity benchmark achieved 78.79% accuracy and 0.78955 macro F1 on 2,947 everyday-activity windows.
- `.venv\Scripts\python.exe -m pytest tests -q` — **11 passed, 0 failed**. Includes feature extraction/rule classification, model traversal parity, SQL/Power BI export checks, simulation data provenance, and safety guards.
- Impact fixture adjustment — balanced the test fixture's impact pulse so the per-window mean gravity estimate remains representative; the deployed feature implementation was not weakened to satisfy an incompatible fixture.

## Firebase Functions

- `npm test` in `backend/functions` — **10 passed, 0 failed**. Covers validation, demo-mode FCM suppression, primary/secondary escalation and acknowledgement behavior, and safety snapshot APIs.
- `npm run lint` — passed (Node syntax checks over the Functions entry point, safety service, emergency service and validators).
- Live Firebase auth, Firestore and FCM — not tested because this checkout has no Firebase project binding or live credentials. Local simulation never dispatches notifications.

## Mobile and remaining verification

- Flutter analyzer, widget/device tests, and APK build — not run because Flutter/Dart and Android SDK are not installed in this environment. Mobile source and model asset were preserved and the model asset was synchronized to version 1.1.0.
- Official Bengaluru source CSV download — not completed; publisher requests were blocked by an upstream access challenge. Therefore no source rows, geometries, hotspot pins or refresh claims were fabricated.
- Cross-platform integration against a live authenticated backend — not tested. The local web service is intentionally a simulation-only demonstration backend.
