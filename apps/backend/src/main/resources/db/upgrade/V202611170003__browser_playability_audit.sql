-- Browser interaction audit, not an inference from HTTP 200 / iframe load.
-- Only metadata changes. Game code stays on creator servers.
-- Retain owner text, hidden decisions, newer checks and changed embed targets.
WITH snapshot AS (
 SELECT * FROM jsonb_to_recordset($audit$
[
  {
    "play_url": "https://cruisingbones.com/",
    "previous_embed_url": "https://cruisingbones.com/",
    "embed_url": "https://cruisingbones.com/play/",
    "origins": [
      "https://cruisingbones.com"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Ride entered race; steering produced 45 km/h, score 215 and 0.06 km."
  },
  {
    "play_url": "https://ip-please.github.io/",
    "previous_embed_url": "https://ip-please.github.io/",
    "embed_url": "https://ip-please.github.io/",
    "origins": [
      "https://ip-please.github.io"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Selected language, advanced intro/newspaper and entered interactive inspection desk."
  },
  {
    "play_url": "https://turbo-tails.vercel.app/",
    "previous_embed_url": "https://turbo-tails.vercel.app/",
    "embed_url": "https://turbo-tails.vercel.app/",
    "origins": [
      "https://turbo-tails.vercel.app"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Started Grand Prix and accelerated to 53 km/h; lap clock advanced."
  },
  {
    "play_url": "https://openmmo.to.nexus/",
    "previous_embed_url": "https://openmmo.to.nexus/",
    "embed_url": "https://openmmo.to.nexus/",
    "origins": [
      "https://openmmo.to.nexus"
    ],
    "access": "LOGIN",
    "result": "BLOCKED",
    "reason": "AI_GAME_LOGIN_REQUIRED",
    "note": "Only Google sign-in is offered; no guest gameplay tested."
  },
  {
    "play_url": "https://roadster-rush.ai.studio/",
    "previous_embed_url": "https://roadster-rush.ai.studio/",
    "embed_url": "https://roadster-rush.ai.studio/",
    "origins": [
      "https://roadster-rush.ai.studio"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Space started run; acceleration advanced distance to 209 m and score to 419."
  },
  {
    "play_url": "https://cozy-farm-2d.rork.app/",
    "previous_embed_url": "https://cozy-farm-2d.rork.app/",
    "embed_url": "https://cozy-farm-2d.rork.app/",
    "origins": [
      "https://cozy-farm-2d.rork.app"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PROFILE_REQUIRED",
    "note": "Completed language steps; source asks for unique player profile. No external account/profile created."
  },
  {
    "play_url": "https://littleprince.dev/",
    "previous_embed_url": "https://littleprince.dev/",
    "embed_url": "https://littleprince.dev/",
    "origins": [
      "https://littleprince.dev"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: English On a planet scarcely bigger than a house, there lives a little prince. PREPARING THE SCENE · 21%"
  },
  {
    "play_url": "https://i-would-have-gotten-away-with-it.netlify.app/",
    "previous_embed_url": "https://i-would-have-gotten-away-with-it.netlify.app/",
    "embed_url": "https://i-would-have-gotten-away-with-it.netlify.app/",
    "origins": [
      "https://i-would-have-gotten-away-with-it.netlify.app"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Started haunting, skipped rehearsal, equipped monster mask and moved; BOO/VANISH and $420 trap phase active."
  },
  {
    "play_url": "https://meticulai.com/games/scrapfall/",
    "previous_embed_url": "https://meticulai.com/games/scrapfall/",
    "embed_url": "https://meticulai.com/games/scrapfall/",
    "origins": [
      "https://meticulai.com"
    ],
    "access": "UNKNOWN",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Selected Play Cobalt, entered match, moved; match timer 9:37 and team scores 1:3."
  },
  {
    "play_url": "https://patch.gg/blendi/oil-paint",
    "previous_embed_url": "https://patch.gg/blendi/oil-paint",
    "embed_url": "https://patch.gg/blendi/oil-paint",
    "origins": [
      "https://patch.gg"
    ],
    "access": "UNKNOWN",
    "result": "BLOCKED",
    "reason": "AI_GAME_NESTED_FRAME_DENIED",
    "note": "Nested patchusercontent player restricts frame-ancestors to https://patch.gg."
  },
  {
    "play_url": "https://inkwave-aah.pages.dev/",
    "previous_embed_url": "https://inkwave-aah.pages.dev/",
    "embed_url": "https://inkwave-aah.pages.dev/",
    "origins": [
      "https://inkwave-aah.pages.dev"
    ],
    "access": "UNKNOWN",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Dismissed update modal, selected Classic Turf War and Tidewater Plaza, started match and moved; timer 2:49, health 70%, active game HUD."
  },
  {
    "play_url": "https://almostsurgery.ragim.dev/",
    "previous_embed_url": "https://almostsurgery.ragim.dev/",
    "embed_url": "https://almostsurgery.ragim.dev/",
    "origins": [
      "https://almostsurgery.ragim.dev"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Original canvas/player rendered; controls or gameplay not conclusively verified after retries."
  },
  {
    "play_url": "https://dimension9.space/",
    "previous_embed_url": "https://dimension9.space/",
    "embed_url": "https://dimension9.space/",
    "origins": [
      "https://dimension9.space"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Original canvas/player rendered; controls or gameplay not conclusively verified after retries."
  },
  {
    "play_url": "https://goblin-hunter-game-2.netlify.app/",
    "previous_embed_url": "https://goblin-hunter-game-2.netlify.app/",
    "embed_url": "https://goblin-hunter-game-2.netlify.app/",
    "origins": [
      "https://goblin-hunter-game-2.netlify.app"
    ],
    "access": "UNKNOWN",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "New game, easy difficulty, skip intro, start; active wave 1/5 with 14 enemies and movement controls."
  },
  {
    "play_url": "https://emberfall-arena.netlify.app/",
    "previous_embed_url": "https://emberfall-arena.netlify.app/",
    "embed_url": "https://emberfall-arena.netlify.app/",
    "origins": [
      "https://emberfall-arena.netlify.app"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: DESTRUCTION · SOLO ET MULTIJOUEUR EMBERFALL UNE GRANDE VILLE. SIX POUVOIRS. CHOISIS TON POUVOIR FEU Boule de feu Lance-flammes Météore EAU Bombe d'eau Jet Raz-de-marée FOUDRE Éclair Arc Orage NÉON Disque Laser Prisme GRAVITÉ Singularité Écrasement Trou noir VENT Canon à air Bourr"
  },
  {
    "play_url": "https://splatpunk.com/",
    "previous_embed_url": "https://splatpunk.com/",
    "embed_url": "https://splatpunk.com/",
    "origins": [
      "https://splatpunk.com"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: 0% INKED SCORE 0 HOME INK Spray 1 Bomb 2 Roller 3 Marker 4 Flamer 5 Extinguisher 6 Glitch 7 Stickers 8 Solvent 9 COLOR Q·E SNAP C ♪ GO!"
  },
  {
    "play_url": "https://evensong-phi.vercel.app/",
    "previous_embed_url": "https://evensong-phi.vercel.app/",
    "embed_url": "https://evensong-phi.vercel.app/",
    "origins": [
      "https://evensong-phi.vercel.app"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Held Enter through intro into boss arena; health loss, character and boss HUD observed; follow-up Begin locator was absent because game already started."
  },
  {
    "play_url": "https://meticulai.com/games/show-of-hands/",
    "previous_embed_url": "https://meticulai.com/games/show-of-hands/",
    "embed_url": "https://meticulai.com/games/show-of-hands/",
    "origins": [
      "https://meticulai.com"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: Show of Hands Glide Fling a paper plane off the desk and fly it over a sunlit old town. Open your fist to throw. Tilt a flat hand to bank. Move your hand to look around. Pinch and hold to step in. · Click · Arrows and Enter Glide Glide FOLDING THE PAPER"
  },
  {
    "play_url": "https://noanoa.itch.io/echo-noein-battlefront",
    "previous_embed_url": "https://itch.io/embed-upload/20464250",
    "embed_url": "https://itch.io/embed-upload/20464250",
    "origins": [
      "https://itch.io"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Launched briefing into combat; timer 00:12, level 1, damage 150 and movement input observed."
  },
  {
    "play_url": "https://chronos.chrono-cards.workers.dev/",
    "previous_embed_url": "https://chronos.chrono-cards.workers.dev/",
    "embed_url": "https://chronos.chrono-cards.workers.dev/play/",
    "origins": [
      "https://chronos.chrono-cards.workers.dev"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_WIDE_SCREEN_VERIFIED",
    "note": "Fullscreen setup, deck dealt, hand card selected for placement; requires at least 1280 px."
  },
  {
    "play_url": "https://voxel-musou.vercel.app/",
    "previous_embed_url": "https://voxel-musou.vercel.app/",
    "embed_url": "https://voxel-musou.vercel.app/",
    "origins": [
      "https://voxel-musou.vercel.app"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_UPSTREAM_RUNTIME_ERROR",
    "note": "Audio sample-rate mismatch (48 kHz buffer / 44.1 kHz context) stops loading, also reproduced in original website tab."
  },
  {
    "play_url": "https://structuralvacancy.com/play",
    "previous_embed_url": "https://structuralvacancy.com/play",
    "embed_url": "https://structuralvacancy.com/play",
    "origins": [
      "https://structuralvacancy.com"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_TOUCH_PLAY_VERIFIED",
    "note": "Submitted fictional $100 bid; advanced to bid 2/5 with higher-price feedback on desktop and touch."
  },
  {
    "play_url": "https://capybara-vibejam26.leocoout.dev/",
    "previous_embed_url": "https://capybara-vibejam26.leocoout.dev/",
    "embed_url": "https://capybara-vibejam26.leocoout.dev/",
    "origins": [
      "https://capybara-vibejam26.leocoout.dev"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: A Game About Capybaras Delivering Food Open full game ↗ ✎ Open Editor (`) ⇗ Pop Out ▦ Wire ↺ Reset ⚙ Phys ⛭ Cam ☖ Store ↻ Regen 🚗 Garage + 5 Items ✕ Clear ✔ Mission OK ✘ Mission Fail 💾 Save to Source 📺 DISPLAY ▼ PS1 Warp Intensity 1 Dither Enabled on Dither Levels 7 Bayer Matrix "
  },
  {
    "play_url": "https://furkiozknn.github.io/mehter",
    "previous_embed_url": "https://furkiozknn.github.io/mehter",
    "embed_url": "https://furkiozknn.github.io/mehter",
    "origins": [
      "https://furkiozknn.github.io"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Selected Duyek March and started rhythm round; input processed, round reached grade C/result screen."
  },
  {
    "play_url": "https://simonw.github.io/battledrones/",
    "previous_embed_url": "https://simonw.github.io/battledrones/",
    "embed_url": "https://simonw.github.io/battledrones/",
    "origins": [
      "https://simonw.github.io"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: Deploying to Riverlands…"
  },
  {
    "play_url": "https://ttk1.github.io/docchi-utsunen",
    "previous_embed_url": "https://ttk1.github.io/docchi-utsunen",
    "embed_url": "https://ttk1.github.io/docchi-utsunen",
    "origins": [
      "https://ttk1.github.io"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Started wave 1 and dragged aim; rendered active targets and score 350."
  },
  {
    "play_url": "https://huisky.xyz/cold-smoke/play/",
    "previous_embed_url": "https://huisky.xyz/cold-smoke/play/",
    "embed_url": "https://huisky.xyz/cold-smoke/play/",
    "origins": [
      "https://huisky.xyz"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Started skiing and steered; HUD showed 29 km/h and 3 m descent."
  },
  {
    "play_url": "https://maad-maxxing.vercel.app/",
    "previous_embed_url": "https://maad-maxxing.vercel.app/",
    "embed_url": "https://maad-maxxing.vercel.app/",
    "origins": [
      "https://maad-maxxing.vercel.app"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: REAL-TIME · IN A BROWSER · NO MODELS · NO TEXTURES FLASHING LIGHTS · PRESS ESC FOR CALM MODE"
  },
  {
    "play_url": "https://universe-duel.vercel.app/",
    "previous_embed_url": "https://universe-duel.vercel.app/",
    "embed_url": "https://universe-duel.vercel.app/",
    "origins": [
      "https://universe-duel.vercel.app"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed:   SOUND OFF  ORBITAL MECH COMBAT  LOADING UNITS… ↗ VRM + VRMA SYNCHRONIZATION U/ NEURAL LINK / INITIALIZING UNIT SYNCHRONIZATION U-FANG-RED001 / DECODING MODEL BLACK / DECODING MODEL Preparing your unit for deployment"
  },
  {
    "play_url": "https://patch.gg/blendi/patchwork-quilt",
    "previous_embed_url": "https://patch.gg/blendi/patchwork-quilt",
    "embed_url": "https://patch.gg/blendi/patchwork-quilt",
    "origins": [
      "https://patch.gg"
    ],
    "access": "UNKNOWN",
    "result": "BLOCKED",
    "reason": "AI_GAME_NESTED_FRAME_DENIED",
    "note": "Nested patchusercontent player restricts frame-ancestors to https://patch.gg."
  },
  {
    "play_url": "https://tcpoole.com/graveyard/",
    "previous_embed_url": "https://tcpoole.com/graveyard/",
    "embed_url": "https://tcpoole.com/graveyard/",
    "origins": [
      "https://tcpoole.com"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PROFILE_REQUIRED",
    "note": "Potato mode loads world; Enter the Graveyard asks for a public player name. No profile submitted."
  },
  {
    "play_url": "https://bannerfall.itch.io/siege-wing",
    "previous_embed_url": "https://itch.io/embed-upload/20442416",
    "embed_url": "https://itch.io/embed-upload/20442416",
    "origins": [
      "https://itch.io"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_UPSTREAM_RUNTIME_ERROR",
    "note": "Source displays FAILED TO START: Invalid typed array length: 19821 after asset loading."
  },
  {
    "play_url": "https://goblinsurvivors.com/",
    "previous_embed_url": "https://goblinsurvivors.com/",
    "embed_url": "https://goblinsurvivors.com/",
    "origins": [
      "https://goblinsurvivors.com"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PROFILE_REQUIRED",
    "note": "Solo mode selected; starting requires a player name visible to other players. No external profile submitted."
  },
  {
    "play_url": "https://wildbrush.vercel.app/",
    "previous_embed_url": "https://wildbrush.vercel.app/",
    "embed_url": "https://wildbrush.vercel.app/",
    "origins": [
      "https://wildbrush.vercel.app"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Started world, acquired control and moved; character, trial HUD and distances rendered."
  },
  {
    "play_url": "https://kansogame.com/",
    "previous_embed_url": "https://kansogame.com/",
    "embed_url": "https://kansogame.com/",
    "origins": [
      "https://kansogame.com"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Selected tree, entered garden and selected Water tool; original app logged a non-blocking syntax error."
  },
  {
    "play_url": "https://antiquesfraudshow.vercel.app/",
    "previous_embed_url": "https://antiquesfraudshow.vercel.app/",
    "embed_url": "https://antiquesfraudshow.vercel.app/",
    "origins": [
      "https://antiquesfraudshow.vercel.app"
    ],
    "access": "UNKNOWN",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Started, drove to location, selected item; day 2 inspection screen with a free oil painting and Take/Leave controls."
  },
  {
    "play_url": "https://valsera-game.vercel.app/",
    "previous_embed_url": "https://valsera-game.vercel.app/",
    "embed_url": "https://valsera-game.vercel.app/",
    "origins": [
      "https://valsera-game.vercel.app"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Original canvas/player rendered; controls or gameplay not conclusively verified after retries."
  },
  {
    "play_url": "https://cult-of-communication.itch.io/technical-debt",
    "previous_embed_url": "https://itch.io/embed-upload/18679141",
    "embed_url": "https://itch.io/embed-upload/18679141",
    "origins": [
      "https://itch.io"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_TOUCH_PLAY_VERIFIED",
    "note": "Started story; opened Deborah message; unread counter changed from 2 to 1 on desktop and touch."
  },
  {
    "play_url": "https://fly.pieter.com/",
    "previous_embed_url": "https://fly.pieter.com/",
    "embed_url": "https://fly.pieter.com/",
    "origins": [
      "https://fly.pieter.com"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: ✈️ fly.pieter.com  by @levelsio + Cursor + ThreeJS  A fun free-to-play MMO flight sim, 100% made with AI, without loading screens and GBs of updates every time you wanna play 😊   Join the game  Promote your startup with its own in-game ad and reach 100,000+ people  Live flight ra"
  },
  {
    "play_url": "https://op7418.github.io/guizang-game-skill/",
    "previous_embed_url": "https://op7418.github.io/guizang-game-skill/",
    "embed_url": "https://op7418.github.io/guizang-game-skill/",
    "origins": [
      "https://op7418.github.io"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: 魂玉0 0 B 空 左键 右键 F Q 空格 Shift E 3 这个游戏由 AI 用 guizang-game-skill 做成 · 看它是怎么做的 ↗ 歸藏作品 磨偃月刀 武器挂点32% 设置"
  },
  {
    "play_url": "https://pokeable.app/games/frostfall",
    "previous_embed_url": "https://pokeable.app/games/frostfall",
    "embed_url": "https://pokeable.app/builds/frostfall/game.html?v=30a62d242f",
    "origins": [
      "https://pokeable.app"
    ],
    "access": "UNKNOWN",
    "result": "BLOCKED",
    "reason": "AI_GAME_NESTED_FRAME_DENIED",
    "note": "Official play link redirects to /frostfall/index.html; frame-ancestors self blocks GAVIX."
  },
  {
    "play_url": "https://vheissu.github.io/hit-and-run-web/",
    "previous_embed_url": "https://vheissu.github.io/hit-and-run-web/",
    "embed_url": "https://vheissu.github.io/hit-and-run-web/",
    "origins": [
      "https://vheissu.github.io"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: Building Evergreen Terrace · 26/26"
  },
  {
    "play_url": "https://lofp.metavert.io/",
    "previous_embed_url": "https://lofp.metavert.io/",
    "embed_url": "https://lofp.metavert.io/",
    "origins": [
      "https://lofp.metavert.io"
    ],
    "access": "LOGIN",
    "result": "BLOCKED",
    "reason": "AI_GAME_LOGIN_REQUIRED",
    "note": "Requires email/Google account; no guest gameplay available in inspected screen."
  },
  {
    "play_url": "https://ardennes-dusk.vercel.app/",
    "previous_embed_url": "https://ardennes-dusk.vercel.app/",
    "embed_url": "https://ardennes-dusk.vercel.app/",
    "origins": [
      "https://ardennes-dusk.vercel.app"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Started engine, moved Sherman and fired; active tank HUD and battlefield rendered."
  },
  {
    "play_url": "https://blasin.itch.io/blindside",
    "previous_embed_url": "https://itch.io/embed-upload/17679371",
    "embed_url": "https://itch.io/embed-upload/17679371",
    "origins": [
      "https://itch.io"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_UPSTREAM_RUNTIME_ERROR",
    "note": "Unity loader throws undefined subarray; could not leave loading in iframe."
  },
  {
    "play_url": "https://dead-headway.vercel.app/",
    "previous_embed_url": "https://dead-headway.vercel.app/",
    "embed_url": "https://dead-headway.vercel.app/",
    "origins": [
      "https://dead-headway.vercel.app"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Started raid and moved; objective, health, ammo and distance HUD active."
  },
  {
    "play_url": "https://www.arkenfall.site/",
    "previous_embed_url": "https://www.arkenfall.site/",
    "embed_url": "https://www.arkenfall.site/",
    "origins": [
      "https://www.arkenfall.site"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Entered world and advanced NPC dialogue with E; active mission to find Old Maren and player movement."
  },
  {
    "play_url": "https://patch.gg/blendi/painted-valley",
    "previous_embed_url": "https://patch.gg/blendi/painted-valley",
    "embed_url": "https://patch.gg/blendi/painted-valley",
    "origins": [
      "https://patch.gg"
    ],
    "access": "UNKNOWN",
    "result": "BLOCKED",
    "reason": "AI_GAME_NESTED_FRAME_DENIED",
    "note": "Nested patchusercontent player restricts frame-ancestors to https://patch.gg."
  },
  {
    "play_url": "https://fables.gg/",
    "previous_embed_url": "https://fables.gg/",
    "embed_url": "https://fables.gg/",
    "origins": [
      "https://fables.gg"
    ],
    "access": "LOGIN",
    "result": "BLOCKED",
    "reason": "AI_GAME_LOGIN_REQUIRED",
    "note": "Redirects to play.fables.gg/login; source sends X-Frame-Options DENY."
  },
  {
    "play_url": "https://www.paperroute.lol/",
    "previous_embed_url": "https://www.paperroute.lol/",
    "embed_url": "https://www.paperroute.lol/",
    "origins": [
      "https://www.paperroute.lol"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: Loading your neighbourhood."
  },
  {
    "play_url": "https://gokart-mania.vercel.app/",
    "previous_embed_url": "https://gokart-mania.vercel.app/",
    "embed_url": "https://gokart-mania.vercel.app/",
    "origins": [
      "https://gokart-mania.vercel.app"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Original canvas/player rendered; controls or gameplay not conclusively verified after retries."
  },
  {
    "play_url": "https://labs.google/projectgenie",
    "previous_embed_url": "https://labs.google/projectgenie",
    "embed_url": "https://labs.google/projectgenie",
    "origins": [
      "https://labs.google"
    ],
    "access": "PAID",
    "result": "BLOCKED",
    "reason": "AI_GAME_NO_PUBLIC_PLAYER",
    "note": "Research-product introduction/access page, not a standalone public game; Google AI Ultra access shown."
  },
  {
    "play_url": "https://xikhar.github.io/sumiro/",
    "previous_embed_url": "https://xikhar.github.io/sumiro/",
    "embed_url": "https://xikhar.github.io/sumiro/",
    "origins": [
      "https://xikhar.github.io"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: Sumiro  grinding ink"
  },
  {
    "play_url": "https://befuddlebug.itch.io/impossible-journey-machine",
    "previous_embed_url": "https://itch.io/embed-upload/20244396",
    "embed_url": "https://itch.io/embed-upload/20244396",
    "origins": [
      "https://itch.io"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Created a new local empty save slot; entered rollstead scene and used movement controls; survival HUD active."
  },
  {
    "play_url": "https://www.pokemonsurvivors.com/en/",
    "previous_embed_url": "https://www.pokemonsurvivors.com/en/",
    "embed_url": "https://www.pokemonsurvivors.com/en/",
    "origins": [
      "https://www.pokemonsurvivors.com"
    ],
    "access": "UNKNOWN",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Chose second move, moved in Ruins Field; timer 00:18 and nine defeats observed."
  },
  {
    "play_url": "https://deadwater-port-survival.ma1902056219.chatgpt.site/",
    "previous_embed_url": "https://deadwater-port-survival.ma1902056219.chatgpt.site/",
    "embed_url": "https://deadwater-port-survival.ma1902056219.chatgpt.site/",
    "origins": [
      "https://deadwater-port-survival.ma1902056219.chatgpt.site"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Started defense wave, fired a shot (ammo 29), reached death/retry state."
  },
  {
    "play_url": "https://dgreenheck.github.io/tidewater/",
    "previous_embed_url": "https://dgreenheck.github.io/tidewater/",
    "embed_url": "https://dgreenheck.github.io/tidewater/",
    "origins": [
      "https://dgreenheck.github.io"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Entered island world and dismissed guide; walking HUD, cooler and rod controls present. No full fishing loop verified."
  },
  {
    "play_url": "https://rematch.roxstar.app/",
    "previous_embed_url": "https://rematch.roxstar.app/",
    "embed_url": "https://rematch.roxstar.app/",
    "origins": [
      "https://rematch.roxstar.app"
    ],
    "access": "UNKNOWN",
    "result": "PASS",
    "reason": "AI_GAME_DESKTOP_PLAY_VERIFIED",
    "note": "Selected last-20 challenge, started, held Space and aimed; active wall-ball round with timer and depth controls."
  },
  {
    "play_url": "https://jbang2004.github.io/long-wind/",
    "previous_embed_url": "https://jbang2004.github.io/long-wind/",
    "embed_url": "https://jbang2004.github.io/long-wind/",
    "origins": [
      "https://jbang2004.github.io"
    ],
    "access": "UNKNOWN",
    "result": "UNCONFIRMED",
    "reason": "AI_GAME_PLAY_NOT_CONFIRMED",
    "note": "Inspected original frame and attempted start; not confirmed. Observed: 长风 天苍苍 · 野茫茫 地 · earth 剑"
  },
  {
    "play_url": "https://suikin.tokyoaivisuals.club/",
    "previous_embed_url": "https://suikin.tokyoaivisuals.club/",
    "embed_url": "https://suikin.tokyoaivisuals.club/",
    "origins": [
      "https://suikin.tokyoaivisuals.club"
    ],
    "access": "FREE",
    "result": "PASS",
    "reason": "AI_GAME_TOUCH_PLAY_VERIFIED",
    "note": "Started instrument with keys and taps; start overlay closed and water/instrument scene responded."
  }
]
$audit$::jsonb) AS r(play_url text,previous_embed_url text,embed_url text,origins text[],
 access text,result text,reason text,note text)
), changed AS (
 UPDATE ai_games g SET
 embed_url=r.embed_url,
 embed_status=CASE r.result WHEN 'PASS' THEN 'VERIFIED' WHEN 'BLOCKED' THEN 'BLOCKED' ELSE 'CANDIDATE' END,
 embed_origins=CASE WHEN r.result='BLOCKED' THEN ARRAY[]::text[] ELSE r.origins END,
 access_status=r.access,check_reason=r.reason,checked_at='2026-11-17T05:40:43Z'::timestamptz,
 version=g.version+1,updated_at=now()
 FROM snapshot r WHERE g.play_url=r.play_url AND g.visibility<>'HIDDEN'
 AND (g.checked_at IS NULL OR g.checked_at<'2026-11-17T05:40:43Z'::timestamptz)
 AND (g.embed_url IS NULL OR g.embed_url IN (r.previous_embed_url,r.embed_url))
 RETURNING g.id,r.result,r.note
)
INSERT INTO ai_game_audit(id,game_id,actor_id,action,note)
SELECT gen_random_uuid(),id,NULL,'PLAYABILITY_AUDIT',
 left('Direct Chrome through GAVIX; '||result||'; '||note,1000) FROM changed;

