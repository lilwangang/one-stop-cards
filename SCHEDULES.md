# Backgrounds and routines

In the visual editor open **Background**. Automatic respects existing style settings. Choose clear, darker, lighter or custom glass to override the surface, or Original for the native card. Active effects depend on the card. Theme authors can share defaults via `one-stop-glass-base` (a CSS colour) and `one-stop-glass-blur` (a CSS length).

On **Room Lights** and **Shade** enable **Show routines clock (admin)** (`show_routines: true`). As an administrator tap the clock → New routine, choose devices, time or sunrise/sunset and days, then choose the action and review. All selects the devices shown now, not future additions. Save creates a real Home Assistant automation. The clock is optional; hiding it does not stop automations. Managed routines can be edited, paused, resumed and deleted. Delayed shutoff is not restart-proof.

Discovery reads automation configurations on demand, with a short in-memory cache. It looks for time, time pattern or sun schedules targeting these devices. Simple direct schedules and matching trigger-ID branches can be edited here. Action changes apply to every trigger sharing that action. Existing conditions still apply. Complex schedules may appear read-only or be omitted, especially templates, blueprints, indirect actions and ambiguous mixed triggers. External modifications may make a managed rule read-only.

Requires current Home Assistant automation validation and storage APIs. Writes check for running automations, compare fresh configuration and verify readback. These checks are not atomic: avoid simultaneous edits. If a change cannot be confirmed, check Home Assistant before retrying.
