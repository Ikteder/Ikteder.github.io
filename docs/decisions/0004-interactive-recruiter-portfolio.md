# Recruiter-focused interactive portfolio

Date: 2026-11-29

The user requested a substantial redesign using SVG and Three.js while keeping GitHub Pages as the first destination.
This supersedes the earlier keep-the-design decision. The user clarified that role interests include full-time research,
engineering, and teaching, including assistant professor opportunities; the portfolio is no longer internship-only.
The expected PhD date remains December 2027.

Use an editorial layout and optional 3D rather than requiring an animated experience to reach the work.
Keep content in semantic HTML, use native disclosure/dialog elements, provide an SVG fallback,
and stop automatic graphics for reduced-motion, hidden-tab, and offscreen states.
Serve fonts and Three.js locally. A pinned, committed bundle keeps GitHub Pages buildless.

Feature public work spanning efficient AI, agents, deployment verification, and teaching tools.
The quantization playground uses signed log-space rounding with exponents clipped to [-4, 2], retaining exact zero.
It illustrates arithmetic and does not claim model accuracy, hardware energy, or runtime speedup.
Existing publication statuses remain unchanged pending new evidence.

Use the existing smaller portrait asset, preserve the CV and resume URLs, and preserve legacy section anchors.
Any future custom domain will be a separate follow-up after the user reviews the GitHub Pages result.
