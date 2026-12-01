# SOSense 3D introduction page

The root URL (`/`) serves an accessible product introduction. The dashboard remains available at `/app`. `web/src/landing.js` draws an animated globe directly with a low-power WebGL fragment shader: a sphere is ray-projected into the canvas, rotated over time, and responds slightly to pointer position. It visualizes a generic network and does not depict real incident locations or real Earth GIS data. The page uses only local scripts and styles; no 3D framework or remote model downloads are required.

The visualization scales its canvas for device pixel ratio, pauses its animation while the document is hidden, and uses a static frame when reduced motion is requested. If WebGL is unavailable, the script attempts a lightweight 2D sphere drawing; when JavaScript is disabled, the page still exposes its content and call to action. Core app assets are separate from the landing page and load only after opening `/app`.

Sections cover the problem, motion-to-verification flow, personal safety functions, safety-data precision, model limits, and permission/user control. All statements avoid claiming guaranteed detection. The visual is a conceptual UI visualization, not an operational map or a depiction of actual user data.
