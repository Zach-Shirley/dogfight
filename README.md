# Dogfight.io

A top-down paper-plane dogfight arena for the browser. You against 20–40 bot pilots, no server, no accounts.

**Play:** https://zach-shirley.github.io/dogfight/

- Planes always fly forward. Steer with one thumb (drag anywhere) or the mouse.
- Hard turns bleed speed but tighten your turn; boost is fast but wide and burns energy.
- **Slipstream:** fly inside another plane's contrail to refill boost and gain speed.
- Guns overheat. Homing missiles come from pickups and need a lock; flares pull them away. Clouds hide you from the minimap and break locks.
- **Wingmen:** the 1st, 3rd and 5th kill in one life each bring a small plane to your side (rivals need 2, 4 and 7). They fire when you fire, take bullets meant for you and can be shot away; every second kill after that replaces a lost one.
- Streaks multiply score; the leader is the ace ★ and becomes everyone's target.
- Modes: Free-for-all, Teams, Protect the Blimp. Easy / Normal / Hard bot mixes, Light / Busy / Swarm skies.
- Weather: Clear; Storm (announced wind gusts, lightning flashes reveal cloud hiders); Night (enemies run dark: past a short range you, and the bots, only see planes whose guns or boost are lit).
- Maps: Open sky, or Canyon (sandstone spires that stop bullets and missiles and break locks; clipping one costs hull, and the last pilot to hit you gets the kill). Team canyons are point-mirrored so both sides get the same ground.
- Named aces ✦ in Normal and Hard free-for-alls, each with a style: Hammerhead (head-on passes, never breaks off), Wisp (lurks in clouds), Kingfisher (missiles from range), Vesper (fast diving passes), Magpie (hunts the leader).
- Three airframes, all free: Dart (all-rounder), Glider (tighter turns, slower, tougher), Jet (faster, wider turns, harder-hitting guns). Bots fly all three.
- A 12-mission campaign (each unlocks the next), finishing it earns the Campaign Wings livery.
- A daily challenge (same settings, layout and goal for everyone on a date) with a day streak.
- 28 badges unlock liveries and contrails.

Plain HTML, CSS and ES modules, no build step. Runs from any sub-path (`/play/dogfight/`): relative URLs, storage keys prefixed `dogfight.`, no service worker.

`node tools/sim.mjs [mode] [diff] [sky] [seconds] [seeds]` runs headless all-bot rounds and prints balance numbers. `tools/probe.mjs` checks the difficulty ladder, `tools/frames.mjs` the airframe balance, `tools/canyon.mjs` canyon crash rates and named-ace K/D, `tools/sides.mjs` checks team modes are 50/50, `tools/campaign.mjs` how often a stand-in pilot meets each mission goal, `tools/badges.mjs <url>` stages every badge, `tools/wings.mjs` checks the wingmen.

All rights reserved; source is public to read.
