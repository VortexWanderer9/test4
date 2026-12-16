# VIBE DESK

VIBE DESK is a personal reading and relaxation space designed to make it easier to slow down, settle in, and enjoy time offline. It brings a reading tracker, journal, notes, music, and calming visual scenes together in one quiet, customizable workspace.

## The experience

The home screen is a snapshot of your space: the scene you have chosen, the time and date, places you have favorited, what you are reading, and a few recent notes. Enter **Vibe Mode** to turn that scene into a full-screen atmosphere, with subtle animated effects, a clock, reading details, pinned notes, and music controls.

The visual style is intentionally soft and uncluttered. Warm neutrals, gentle transitions, and full-screen imagery keep attention on the activity rather than the interface. Themes range from quiet libraries and winter cabins to anime, city, and adventure-inspired scenes.

## What you can do

- **Make the space yours:** Browse, preview, apply, and favorite background themes. The local wallpaper collection lives in `twme/`; optimized versions are served from `public/twme/`.
- **Keep track of reading:** Organize books, authors, reading status, page progress, and personal notes.
- **Collect passing thoughts:** Create movable, resizable, color-coded sticky notes and pin the ones you want to keep close.
- **Keep a journal:** Write dated entries, record a mood, and search past writing.
- **Set the atmosphere with sound:** The Music Room and Vibe Mode share one player and playlist, so track, playback, seek, mute, and volume stay in sync; only one track can play at a time. Upload supported audio for the current session.
- **Tune Vibe Mode:** Adjust its scene, clock display, motion, blur, and brightness. Clock and scene preferences also update on the home screen.
- **Keep your workspace portable:** Export and import saved workspace data as JSON. Imports are size-limited and validated before replacing local data.

## A personal, local workspace

Books, notes, journal entries, favorite themes, and preferences are saved in the browser's local storage. They stay in that browser until its site data is cleared. Uploaded audio is temporary and needs to be selected again after a page reload.

Workspace data is stored locally without encryption; scripts running on the same origin can access it. Theme images that use Unsplash are requested from Unsplash. The app includes a restrictive Content Security Policy, validates imported data, and checks uploaded media types, signatures, and size. Vercel deployments receive production response security headers from `vercel.json`, including HSTS, content-type and referrer protections, framing restrictions, and a CSP with `frame-ancestors`. Other hosting platforms need equivalent response headers because a meta CSP cannot set all of them.
