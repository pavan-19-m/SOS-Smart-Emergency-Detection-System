# Emergency workflow status

## Existing mobile workflow

The Flutter app contains manual SOS and sensor-triggered potential-event paths, a configurable verification stage, contact handling, Firebase persistence/dispatch and explicit demo-mode suppression. See the Flutter source and Firebase setup/architecture documents for project configuration and deployment details. Flutter was unavailable during this workstation verification, so these paths were not newly built or exercised here.

## Laptop workflow

The local workspace at `/app` has separate manual and model-triggered exercises. A classifier label from a simulated 128-sample window may open the verification dialog. The user can cancel, confirm, or let the timer expire. Outcomes are stored only in the local server's in-memory simulation list with `isSimulation: true`; a confirmed test shows a local mock notice. This path has no Firebase, FCM, SMS, email, or contact-dispatch client. It cannot send emergency alerts. Browser contacts are labels stored locally and are not recipients.

Automated path and limitations are described in [Emergency Simulation Guide](EMERGENCY_SIMULATION_GUIDE.md). The classifier output is a potential label, not confirmation that an accident occurred.
