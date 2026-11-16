-- Public metadata reviewed on 2026-11-16; original game files stay with creators.
-- Existing rows, admin edits, hidden state and source ownership are preserved.
CREATE TEMP TABLE gavix_reviewed_ai_seed (data jsonb) ON COMMIT DROP;
INSERT INTO gavix_reviewed_ai_seed VALUES (
$gavix_reviewed_catalog_20261116$[
  {
    "id": "03047fd2-4c30-4107-92b8-7103c14fac7c",
    "title": "Thoon Run",
    "description": "",
    "creator": "Jacuńa🌴",
    "creator_url": "https://x.com/jgrebski",
    "play_url": "https://idnn.tv/play/thoon-run",
    "thumbnail_url": "https://ai8games.com/shots/thoon-run-1280.webp",
    "genres": [
      "Action",
      "Adventure",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:51:13.518502+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "thoon-run",
        "source_url": "https://ai8games.com/games/thoon-run/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_HTTP_202",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_GAME_HTTP_202"
  },
  {
    "id": "03298901-e182-4f7e-ae46-c58d165fcc08",
    "title": "Cruising Bones",
    "description": "",
    "creator": "Apprehensive-Law77",
    "creator_url": null,
    "play_url": "https://cruisingbones.com/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/cruising-bones.jpg",
    "genres": [],
    "models": [
      "Claude"
    ],
    "languages": [],
    "embed_origins": [
      "https://cruisingbones.com"
    ],
    "checked_at": "2026-11-16T04:34:43.433124+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "cruising-bones",
        "source_url": "https://tryaigame.com/made-with/claude/#cruising-bones"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Chỉ xác nhận trang giới thiệu, chưa vào bản chơi."
  },
  {
    "id": "04cc17da-ab4c-447e-a18a-b2049815496e",
    "title": "Checkers",
    "description": "",
    "creator": "Spinzu",
    "creator_url": "https://x.com/Spinzu",
    "play_url": "https://claude.ai/artifact/FWsMRoBS6tpaZLQPjnN4Ah",
    "thumbnail_url": "https://ai8games.com/shots/spinzu-checkers-1280.webp",
    "genres": [
      "Board",
      "Strategy"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:51:32.648656+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "spinzu-checkers",
        "source_url": "https://ai8games.com/games/spinzu-checkers/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "051505e6-bdb4-46a1-896a-dd5fd6963ba3",
    "title": "The Last Match",
    "description": "",
    "creator": "@gengdaJ",
    "creator_url": null,
    "play_url": "https://huochai.yichen.ai/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/the-last-match.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://huochai.yichen.ai"
    ],
    "checked_at": "2026-11-16T04:25:03.624873+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "the-last-match",
        "source_url": "https://tryaigame.com/made-with/claude/#the-last-match"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Bấm bắt đầu chuyển vào cảnh mở đầu 3D; desktop/mobile."
  },
  {
    "id": "05ac7a73-1eda-4f65-adfe-4703621c4147",
    "title": "IP, PLEASE",
    "description": "",
    "creator": "ctnyanya",
    "creator_url": null,
    "play_url": "https://ip-please.github.io/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/ip-please.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://ip-please.github.io"
    ],
    "checked_at": "2026-11-16T04:35:18.362241+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "ip-please",
        "source_url": "https://tryaigame.com/made-with/claude/#ip-please"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở chọn ngôn ngữ; chưa xác nhận vòng chơi."
  },
  {
    "id": "09764b90-d89f-4529-b611-3476bf558236",
    "title": "Turbo Tails",
    "description": "",
    "creator": "Peter Yang",
    "creator_url": "https://x.com/petergyang",
    "play_url": "https://turbo-tails.vercel.app/",
    "thumbnail_url": "https://ai8games.com/shots/turbo-tails-1280.webp",
    "genres": [
      "Racing",
      "3D",
      "Multiplayer"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://turbo-tails.vercel.app"
    ],
    "checked_at": "2026-11-16T04:51:47.456539+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "turbo-tails",
        "source_url": "https://ai8games.com/games/turbo-tails/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Desktop ở chọn single player, mobile còn loading; chưa xác nhận vòng đua."
  },
  {
    "id": "0ba59136-93b9-4a60-a162-dc60e97ef016",
    "title": "OpenMMO",
    "description": "",
    "creator": "@appledelhi",
    "creator_url": null,
    "play_url": "https://openmmo.to.nexus/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/openmmo.jpg",
    "genres": [],
    "models": [
      "Claude · 6 models"
    ],
    "languages": [],
    "embed_origins": [
      "https://openmmo.to.nexus"
    ],
    "checked_at": "2026-11-16T04:23:51.246652+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "openmmo",
        "source_url": "https://tryaigame.com/made-with/gemini/#openmmo"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Nguồn yêu cầu đăng nhập Google; không dùng tài khoản để kiểm thử."
  },
  {
    "id": "0eb1195c-7e73-4ebf-985b-a5b6514ea7f2",
    "title": "Roadster Rush",
    "description": "",
    "creator": "@ammaar",
    "creator_url": null,
    "play_url": "https://roadster-rush.ai.studio/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/roadster-rush.jpg",
    "genres": [],
    "models": [
      "Gemini 4 Argon"
    ],
    "languages": [],
    "embed_origins": [
      "https://roadster-rush.ai.studio"
    ],
    "checked_at": "2026-11-16T04:35:52.598071+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "roadster-rush",
        "source_url": "https://tryaigame.com/made-with/gemini/#roadster-rush"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Vẫn ở màn bắt đầu sau phím Space; chưa xác nhận vòng chơi."
  },
  {
    "id": "12de151d-d882-48ef-9b9d-4efab4d4ea63",
    "title": "Hardwood Draft",
    "description": "",
    "creator": "Daniel Peake",
    "creator_url": "https://x.com/PeakeDaniel7090",
    "play_url": "https://hardwooddraft.netlify.app/",
    "thumbnail_url": "https://ai8games.com/shots/hardwood-draft-1280.webp",
    "genres": [
      "Sports",
      "Strategy"
    ],
    "models": [
      "Claude"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://hardwooddraft.netlify.app"
    ],
    "checked_at": "2026-11-16T04:48:32.629042+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "hardwood-draft",
        "source_url": "https://ai8games.com/games/hardwood-draft/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Start Draft mở lượt chọn đội hình PICK 1/5; desktop/mobile."
  },
  {
    "id": "18351920-c20f-45e5-aa22-a538d5226bb0",
    "title": "Sasarete Tamaruka!",
    "description": "",
    "creator": "@vyaPudzd1E54661",
    "creator_url": null,
    "play_url": "https://nkworks-games.com/sasarete-tamaruka/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/sasarete-tamaruka.jpg",
    "genres": [],
    "models": [
      "Claude"
    ],
    "languages": [],
    "embed_origins": [
      "https://nkworks-games.com"
    ],
    "checked_at": "2026-11-16T04:34:13.965674+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "sasarete-tamaruka",
        "source_url": "https://tryaigame.com/made-with/claude/#sasarete-tamaruka"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Bắt đầu được vòng chơi với đồng hồ chạy; desktop/mobile."
  },
  {
    "id": "1aca9abe-d1da-4309-acce-169b2a5663d1",
    "title": "万法仙途 · Myriad Dao",
    "description": "",
    "creator": "AI8Games",
    "creator_url": "https://ai8games.com/",
    "play_url": "https://wanfa-xiantu.pages.dev/",
    "thumbnail_url": "https://ai8games.com/shots/wanfa-xiantu-1280.webp",
    "genres": [
      "Action",
      "RPG",
      "Magic"
    ],
    "models": [
      "Claude Opus 5.5"
    ],
    "languages": [
      "zh",
      "en",
      "ja",
      "ko"
    ],
    "embed_origins": [
      "https://wanfa-xiantu.pages.dev"
    ],
    "checked_at": "2026-11-16T04:51:58.869483+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "wanfa-xiantu",
        "source_url": "https://ai8games.com/games/wanfa-xiantu/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Begin Cultivating chuyển sang mở đầu; đã kiểm Start/Next, Stop, retry và fullscreen trong GAVIX."
  },
  {
    "id": "20f93d21-df0b-46ca-89d0-b249645a0e6e",
    "title": "Murim's Last Hope: David",
    "description": "",
    "creator": "EchoPlayroom",
    "creator_url": null,
    "play_url": "https://echoplayroom.itch.io/murims-last-hope",
    "thumbnail_url": "https://tryaigame.com/assets/covers/murims-last-hope.jpg",
    "genres": [],
    "models": [
      "Claude via Claude Code"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:34:50.349121+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "murims-last-hope",
        "source_url": "https://tryaigame.com/made-with/claude/#murims-last-hope"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "220c1523-00b6-4d99-ac7f-56a912ce6d28",
    "title": "3AM Stories",
    "description": "",
    "creator": "@nenin",
    "creator_url": null,
    "play_url": "https://3am.x10.games/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/3am-stories.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:48:48.521708+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "3am-stories",
        "source_url": "https://tryaigame.com/made-with/claude/#3am-stories"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_ROBOTS_UNAVAILABLE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_ROBOTS_UNAVAILABLE"
  },
  {
    "id": "24d3fbc3-6fc2-4750-8db3-6da44fa4faf7",
    "title": "Happy Farm",
    "description": "",
    "creator": "@alexcooldev",
    "creator_url": null,
    "play_url": "https://cozy-farm-2d.rork.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/happy-farm.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://cozy-farm-2d.rork.app"
    ],
    "checked_at": "2026-11-16T04:34:57.255479+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "happy-farm",
        "source_url": "https://tryaigame.com/made-with/claude/#happy-farm"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Play mở thiết lập ngôn ngữ, chưa hoàn tất vào gameplay."
  },
  {
    "id": "250aead2-4784-4050-abe1-2a9f5e027897",
    "title": "The Little Prince: Among the Stars",
    "description": "",
    "creator": "@Saccc_c",
    "creator_url": null,
    "play_url": "https://littleprince.dev/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/little-prince.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://littleprince.dev"
    ],
    "checked_at": "2026-11-16T04:35:01.835681+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "little-prince",
        "source_url": "https://tryaigame.com/made-with/claude/#little-prince"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở màn mở đầu; chưa xác nhận vào gameplay."
  },
  {
    "id": "294c2265-b80d-4d23-82d9-6853c563a04b",
    "title": "I Would Have Gotten Away With It",
    "description": "",
    "creator": "@emollick",
    "creator_url": null,
    "play_url": "https://i-would-have-gotten-away-with-it.netlify.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/i-would-have-gotten-away-with-it.jpg",
    "genres": [],
    "models": [
      "Fable 5.2"
    ],
    "languages": [],
    "embed_origins": [
      "https://i-would-have-gotten-away-with-it.netlify.app"
    ],
    "checked_at": "2026-11-16T04:34:11.86867+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "i-would-have-gotten-away-with-it",
        "source_url": "https://tryaigame.com/made-with/claude/#i-would-have-gotten-away-with-it"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở loading Unlocking the manor trong lượt kiểm tra."
  },
  {
    "id": "34c68c00-021f-4dee-9b19-fb29963937e6",
    "title": "Hogwarts Royale",
    "description": "",
    "creator": "Matt Shumer",
    "creator_url": "https://x.com/mattshumer_",
    "play_url": "https://www.spawn.co/@mattshumer/hogwarts-royale",
    "thumbnail_url": null,
    "genres": [
      "Battle royale",
      "3D",
      "Magic"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:49:54.595014+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "hogwarts-royale",
        "source_url": "https://ai8games.com/games/hogwarts-royale/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "3535b94d-9600-4761-b1fc-26feca07358e",
    "title": "Pelican on a Bike",
    "description": "",
    "creator": "riba2534",
    "creator_url": null,
    "play_url": "https://claude-opus-5-5.riba2534.cn/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/pelican-on-a-bike.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:25:09.819296+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "pelican-on-a-bike",
        "source_url": "https://tryaigame.com/made-with/claude/#pelican-on-a-bike"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_SOURCE_TOO_LARGE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_SOURCE_TOO_LARGE"
  },
  {
    "id": "366d7116-3a15-4ba6-bbe7-6916bc508ead",
    "title": "Three.js Quake",
    "description": "",
    "creator": "mrdoob",
    "creator_url": null,
    "play_url": "https://mrdoob.github.io/three-quake/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/three-js-quake.jpg",
    "genres": [],
    "models": [
      "Claude · 3 models"
    ],
    "languages": [],
    "embed_origins": [
      "https://mrdoob.github.io"
    ],
    "checked_at": "2026-11-16T04:24:17.03762+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "three-js-quake",
        "source_url": "https://tryaigame.com/made-with/claude/#three-js-quake"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Màn FPS và HUD hoạt động; đã thử ArrowUp. Mobile hiển thị nhưng ưu tiên bàn phím."
  },
  {
    "id": "36bf583a-79e9-46a2-8fd9-425d55970cbd",
    "title": "SCRAPFALL",
    "description": "",
    "creator": "@MeticulAi",
    "creator_url": null,
    "play_url": "https://meticulai.com/games/scrapfall/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/scrapfall.jpg",
    "genres": [],
    "models": [
      "Claude"
    ],
    "languages": [],
    "embed_origins": [
      "https://meticulai.com"
    ],
    "checked_at": "2026-11-16T04:24:40.134718+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "scrapfall",
        "source_url": "https://tryaigame.com/made-with/claude/#scrapfall"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Không lấy được màn chơi; ảnh trống/timeout."
  },
  {
    "id": "3743c4e3-031d-4efe-baf1-13d8c8695da9",
    "title": "Oil Paint",
    "description": "",
    "creator": "Blendi",
    "creator_url": "https://x.com/BlendiByl",
    "play_url": "https://patch.gg/blendi/oil-paint",
    "thumbnail_url": "https://ai8games.com/shots/oil-paint-1280.webp",
    "genres": [
      "Art",
      "Exploration",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://patch.gg"
    ],
    "checked_at": "2026-11-16T04:51:30.437139+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "oil-paint",
        "source_url": "https://ai8games.com/games/oil-paint/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Trang Patch có iframe con bị chặn/không tải được."
  },
  {
    "id": "39e637f2-6dfb-40ac-aa25-5a3c9e44fe12",
    "title": "INKWAVE",
    "description": "",
    "creator": "@JaydenDavisNC",
    "creator_url": null,
    "play_url": "https://inkwave-aah.pages.dev/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/inkwave.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://inkwave-aah.pages.dev"
    ],
    "checked_at": "2026-11-16T04:25:01.339144+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "inkwave",
        "source_url": "https://tryaigame.com/made-with/claude/#inkwave"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Chưa tải xong màn chơi trong lượt kiểm tra."
  },
  {
    "id": "3cab825b-2b59-42e3-95d5-8130eb1e2328",
    "title": "Agentic Wars: Conquest",
    "description": "",
    "creator": "NickKnightAI",
    "creator_url": "https://x.com/NickKnightAI",
    "play_url": "https://agenticwarsconquest.com/",
    "thumbnail_url": "https://ai8games.com/shots/agentic-wars-conquest-1280.webp",
    "genres": [
      "Strategy"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:51:04.172834+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "agentic-wars-conquest",
        "source_url": "https://ai8games.com/games/agentic-wars-conquest/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "3d6404d3-fbd6-424e-b38f-2ab6418b62ea",
    "title": "Castle Valley",
    "description": "",
    "creator": "@__morse",
    "creator_url": null,
    "play_url": "https://omw-game.kimaki.dev/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/castle-valley.jpg",
    "genres": [],
    "models": [
      "Fable 5.2"
    ],
    "languages": [],
    "embed_origins": [
      "https://omw-game.kimaki.dev"
    ],
    "checked_at": "2026-11-16T04:34:28.660596+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "castle-valley",
        "source_url": "https://tryaigame.com/made-with/claude/#castle-valley"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Cảnh FPS và HUD hiện trên hai viewport; mobile nhận tap canvas. Desktop có timeout đọc DOM, ảnh vẫn ghi nhận màn chơi."
  },
  {
    "id": "400b2503-1d41-4532-b72b-308dbb783e8a",
    "title": "Almost Surgery",
    "description": "",
    "creator": "@RagimMusakaev",
    "creator_url": null,
    "play_url": "https://almostsurgery.ragim.dev/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/almost-surgery.jpg",
    "genres": [],
    "models": [
      "GPT via Codex"
    ],
    "languages": [],
    "embed_origins": [
      "https://almostsurgery.ragim.dev"
    ],
    "checked_at": "2026-11-16T04:24:00.921879+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "almost-surgery",
        "source_url": "https://tryaigame.com/made-with/gpt/#almost-surgery"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở màn tải, chưa xác nhận gameplay."
  },
  {
    "id": "429cc0e1-e4e0-46e8-82da-676cbc9101fa",
    "title": "Smash Shack",
    "description": "",
    "creator": "Wayne Lowry",
    "creator_url": "https://x.com/wikiwayne",
    "play_url": "https://wikiwayne.com/games/smash-shack",
    "thumbnail_url": "https://ai8games.com/shots/smash-shack-1280.webp",
    "genres": [
      "Casual",
      "3D",
      "Physics"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:53:25.795487+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "smash-shack",
        "source_url": "https://ai8games.com/games/smash-shack/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_SOURCE_UNREACHABLE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE"
  },
  {
    "id": "45611e95-b103-4d8f-9eaa-183db1ab7619",
    "title": "Shigo vs Wakamono Kotoba",
    "description": "",
    "creator": "@vyaPudzd1E54661",
    "creator_url": null,
    "play_url": "https://nkworks-games.com/shigo-vs-wakamono/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/shigo-vs-wakamono-kotoba.jpg",
    "genres": [],
    "models": [
      "Claude"
    ],
    "languages": [],
    "embed_origins": [
      "https://nkworks-games.com"
    ],
    "checked_at": "2026-11-16T04:35:03.359031+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "shigo-vs-wakamono-kotoba",
        "source_url": "https://tryaigame.com/made-with/claude/#shigo-vs-wakamono-kotoba"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Chọn đấu CPU vào trận 1 và các đáp án; desktop/mobile."
  },
  {
    "id": "46919472-c476-45e5-848e-6c019d38a08a",
    "title": "What the Water Keeps",
    "description": "",
    "creator": "@kevin_t_ngo",
    "creator_url": null,
    "play_url": "https://what-the-water-keeps.vercel.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/what-the-water-keeps.jpg",
    "genres": [],
    "models": [
      "Fable 5.2"
    ],
    "languages": [],
    "embed_origins": [
      "https://what-the-water-keeps.vercel.app"
    ],
    "checked_at": "2026-11-16T04:35:45.041052+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "what-the-water-keeps",
        "source_url": "https://tryaigame.com/made-with/claude/#what-the-water-keeps"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Push off vào cảnh chèo thuyền; desktop/mobile."
  },
  {
    "id": "48742bf5-bf0b-41bb-824a-73aab3b4ed56",
    "title": "Backrooms: Dimension 9",
    "description": "",
    "creator": "@apekshik",
    "creator_url": null,
    "play_url": "https://dimension9.space/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/backrooms-dimension-9.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://dimension9.space"
    ],
    "checked_at": "2026-11-16T04:34:52.608161+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "backrooms-dimension-9",
        "source_url": "https://tryaigame.com/made-with/claude/#backrooms-dimension-9"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Màn giới thiệu còn warming up; chưa xác nhận vào thế giới."
  },
  {
    "id": "48838ff1-e4f5-4ef4-ae2b-89004dcdd9b9",
    "title": "Momiji Lake",
    "description": "",
    "creator": "@icreatelife",
    "creator_url": null,
    "play_url": "https://dazzling-frangipane-d3bf3b.netlify.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/momiji-lake.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://dazzling-frangipane-d3bf3b.netlify.app"
    ],
    "checked_at": "2026-11-16T04:34:37.917296+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "momiji-lake",
        "source_url": "https://tryaigame.com/made-with/claude/#momiji-lake"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Start bỏ màn mở đầu, hiện hồ và điều khiển chèo trên mobile."
  },
  {
    "id": "497f5495-f210-4775-b6fb-c5c03f34cba9",
    "title": "Goblin Hunter 2",
    "description": "",
    "creator": "Murat Başeren",
    "creator_url": "https://x.com/muratbaseren",
    "play_url": "https://goblin-hunter-game-2.netlify.app/",
    "thumbnail_url": "https://ai8games.com/shots/goblin-hunter-2-1280.webp",
    "genres": [
      "Action",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "tr"
    ],
    "embed_origins": [
      "https://goblin-hunter-game-2.netlify.app"
    ],
    "checked_at": "2026-11-16T04:49:15.928725+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "goblin-hunter-2",
        "source_url": "https://ai8games.com/games/goblin-hunter-2/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Desktop tới đoạn giới thiệu sau chọn độ khó, mobile còn loading."
  },
  {
    "id": "4a2db411-5f75-43c6-ad5b-05f0e1e4e764",
    "title": "Bubble Fish Battle",
    "description": "",
    "creator": "Jqzi",
    "creator_url": "https://x.com/gwancinzi",
    "play_url": "https://ulpidiia-bubble.pages.dev/",
    "thumbnail_url": "https://ai8games.com/shots/bubble-fish-battle-1280.webp",
    "genres": [
      "RPG",
      "Retro"
    ],
    "models": [
      "Claude"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://ulpidiia-bubble.pages.dev"
    ],
    "checked_at": "2026-11-16T04:52:07.436088+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "bubble-fish-battle",
        "source_url": "https://ai8games.com/games/bubble-fish-battle/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Màn chiến đấu theo lượt hiện Pokémon-style HUD, nhân vật và hộp thoại trên hai viewport."
  },
  {
    "id": "4b796186-5d73-46eb-a2f4-23d22671d4e5",
    "title": "Tick Tock Bonk",
    "description": "",
    "creator": "Kyle Blanchard",
    "creator_url": "https://x.com/KyleBlanchard_",
    "play_url": "https://tick-tock-bonk.blanchardk.workers.dev/",
    "thumbnail_url": "https://ai8games.com/shots/tick-tock-bonk-1280.webp",
    "genres": [
      "Puzzle",
      "Strategy",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://tick-tock-bonk.blanchardk.workers.dev"
    ],
    "checked_at": "2026-11-16T04:49:06.759956+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "tick-tock-bonk",
        "source_url": "https://ai8games.com/games/tick-tock-bonk/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Play và Got it mở bàn puzzle với ô kéo thả và nút GO; desktop/mobile."
  },
  {
    "id": "543ae2ef-864d-4b10-8d2b-562b5df6d717",
    "title": "Emberfall",
    "description": "",
    "creator": "Meru",
    "creator_url": "https://x.com/AveAmoreKeyy",
    "play_url": "https://emberfall-arena.netlify.app/",
    "thumbnail_url": "https://ai8games.com/shots/emberfall-1280.webp",
    "genres": [
      "Action",
      "Multiplayer",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "fr"
    ],
    "embed_origins": [
      "https://emberfall-arena.netlify.app"
    ],
    "checked_at": "2026-11-16T04:52:28.713587+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "emberfall",
        "source_url": "https://ai8games.com/games/emberfall/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Màn chọn năng lực/bắt đầu, chưa xác nhận vào thành phố."
  },
  {
    "id": "56ffb507-f8bc-4f32-851d-c2f98612bfd3",
    "title": "Awa ga Kienai",
    "description": "",
    "creator": "@vyaPudzd1E54661",
    "creator_url": null,
    "play_url": "https://nkworks-games.com/awa-kienai/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/awa-kienai.jpg",
    "genres": [],
    "models": [
      "Claude"
    ],
    "languages": [],
    "embed_origins": [
      "https://nkworks-games.com"
    ],
    "checked_at": "2026-11-16T04:34:20.496133+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "awa-kienai",
        "source_url": "https://tryaigame.com/made-with/claude/#awa-kienai"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Bắt đầu chuyển vào màn chơi, thanh mức bọt và trạng thái gội đầu; desktop/mobile."
  },
  {
    "id": "57a9cb91-7112-4080-9ed5-ce30b55fa405",
    "title": "Teleoperator",
    "description": "",
    "creator": "@mindblown_ai",
    "creator_url": null,
    "play_url": "https://teleoperator.mindblown.ai/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/teleoperator.jpg",
    "genres": [],
    "models": [
      "Claude via Claude Code"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:34:59.605312+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "teleoperator",
        "source_url": "https://tryaigame.com/made-with/claude/#teleoperator"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "580eecff-1de0-466b-8597-a2a78f23dfa9",
    "title": "NightClub: Drift & Speed",
    "description": "",
    "creator": "OBD",
    "creator_url": "https://x.com/Neverendingcode",
    "play_url": "https://nightclub-driftspeed.xyz/",
    "thumbnail_url": "https://ai8games.com/shots/drift-speed-1280.webp",
    "genres": [
      "Racing",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:53:10.637671+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "drift-speed",
        "source_url": "https://ai8games.com/games/drift-speed/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_ROBOTS_UNAVAILABLE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_ROBOTS_UNAVAILABLE"
  },
  {
    "id": "5a623691-8506-468a-8d1a-cb9a5b377dc4",
    "title": "Desk Racer",
    "description": "",
    "creator": "@genevieve__h",
    "creator_url": null,
    "play_url": "https://aistudio.google.com/apps/bundled/desk-racer",
    "thumbnail_url": "https://tryaigame.com/assets/covers/desk-racer.jpg",
    "genres": [],
    "models": [
      "Gemini 4 Argon"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:35:50.192005+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "desk-racer",
        "source_url": "https://tryaigame.com/made-with/gemini/#desk-racer"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_ROBOTS_DENIED",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_ROBOTS_DENIED"
  },
  {
    "id": "5ada3263-4a31-40f1-b9e4-aee275987cf2",
    "title": "Roadster: Launch Night",
    "description": "",
    "creator": "@edwinarbus",
    "creator_url": null,
    "play_url": "https://claude.ai/artifact/U2aPJpwKLNWVgAttFf1vzJ",
    "thumbnail_url": "https://tryaigame.com/assets/covers/roadster-launch-night.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:34:22.594394+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "roadster-launch-night",
        "source_url": "https://tryaigame.com/made-with/claude/#roadster-launch-night"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "5b13a4df-692f-4e66-a494-26835393f5c7",
    "title": "splatpunk",
    "description": "",
    "creator": "@00_fff0",
    "creator_url": null,
    "play_url": "https://splatpunk.com/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/splatpunk.jpg",
    "genres": [],
    "models": [
      "Claude"
    ],
    "languages": [],
    "embed_origins": [
      "https://splatpunk.com"
    ],
    "checked_at": "2026-11-16T04:25:16.312842+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "splatpunk",
        "source_url": "https://tryaigame.com/made-with/claude/#splatpunk"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Chỉ xác nhận trang chọn website; chưa xác nhận vòng chơi."
  },
  {
    "id": "5b2ba1a3-723a-406c-aafb-71d7d4ed562e",
    "title": "Riposte: Frontline",
    "description": "",
    "creator": "Inevitable_Salad_128",
    "creator_url": null,
    "play_url": "https://www.playriposte.com/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/riposte-frontline.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:24:47.697662+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "riposte-frontline",
        "source_url": "https://tryaigame.com/made-with/claude/#riposte-frontline"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "5b9a9216-9bb7-4ed8-aab2-99d97d2f1c55",
    "title": "Run to Mars",
    "description": "",
    "creator": "c4rl",
    "creator_url": "https://x.com/okc4rl",
    "play_url": "https://rocketstomars.io/",
    "thumbnail_url": "https://ai8games.com/shots/run-to-mars-1280.webp",
    "genres": [
      "Arcade",
      "Flying"
    ],
    "models": [
      "Claude"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:52:04.902821+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "run-to-mars",
        "source_url": "https://ai8games.com/games/run-to-mars/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "5c6b7bc7-0afe-4b88-8b52-ea2176a06bed",
    "title": "Evensong",
    "description": "",
    "creator": "Kevin Ngo",
    "creator_url": "https://x.com/kevin_t_ngo",
    "play_url": "https://evensong-phi.vercel.app/",
    "thumbnail_url": "https://ai8games.com/shots/evensong-1280.webp",
    "genres": [
      "Action",
      "RPG",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2",
      "Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://evensong-phi.vercel.app"
    ],
    "checked_at": "2026-11-16T04:49:27.7452+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "evensong",
        "source_url": "https://tryaigame.com/made-with/claude/#evensong"
      },
      {
        "source": "AI8GAMES",
        "source_id": "evensong",
        "source_url": "https://ai8games.com/games/evensong/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Desktop còn tải; mobile yêu cầu xoay màn hình."
  },
  {
    "id": "5e92668b-73fc-48d2-ba52-03606ed98dc9",
    "title": "Reef Dive",
    "description": "",
    "creator": "Ibrahim Boona",
    "creator_url": "https://x.com/boona11",
    "play_url": "https://wavedash.com/games/reef-dive",
    "thumbnail_url": null,
    "genres": [
      "Adventure",
      "3D",
      "Exploration"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:53:13.889848+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "reef-dive",
        "source_url": "https://ai8games.com/games/reef-dive/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_SOURCE_UNREACHABLE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE"
  },
  {
    "id": "6186e4d1-a46f-4a78-a47d-a9241cee96a6",
    "title": "Show of Hands",
    "description": "",
    "creator": "Meticulai",
    "creator_url": "https://x.com/MeticulAi",
    "play_url": "https://meticulai.com/games/show-of-hands/",
    "thumbnail_url": "https://ai8games.com/shots/show-of-hands-1280.webp",
    "genres": [
      "Webcam",
      "Casual"
    ],
    "models": [
      "Claude",
      "Claude Code"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://meticulai.com"
    ],
    "checked_at": "2026-11-16T04:52:31.127767+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "show-of-hands",
        "source_url": "https://tryaigame.com/made-with/claude/#show-of-hands"
      },
      {
        "source": "AI8GAMES",
        "source_id": "show-of-hands",
        "source_url": "https://ai8games.com/games/show-of-hands/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Desktop mở chọn minigame, mobile thông báo chỉ dành máy tính; chưa thử minigame cụ thể."
  },
  {
    "id": "63159a7a-b8e9-4de7-bd18-dfe14496a5b4",
    "title": "ECHO NOEIN: Residual Front",
    "description": "",
    "creator": "@elocat",
    "creator_url": null,
    "play_url": "https://noanoa.itch.io/echo-noein-battlefront",
    "thumbnail_url": "https://tryaigame.com/assets/covers/echo-noein.jpg",
    "genres": [],
    "models": [
      "Fable 5.2"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:24:35.344319+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "echo-noein",
        "source_url": "https://tryaigame.com/made-with/claude/#echo-noein"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "65250213-a667-4775-9962-762b4e1b5392",
    "title": "1 in 8 Billion",
    "description": "",
    "creator": "@jins__earth",
    "creator_url": null,
    "play_url": "https://1in8b.life/en/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/1-in-8-billion.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:25:14.148094+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "1-in-8-billion",
        "source_url": "https://tryaigame.com/made-with/claude/#1-in-8-billion"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "65eba53a-4718-46f0-9adb-834cb1e91887",
    "title": "Órbita",
    "description": "",
    "creator": "e.",
    "creator_url": "https://x.com/esenatori_",
    "play_url": "https://claude.ai/artifact/26jZmcnM8ukBoXyMta1kNu",
    "thumbnail_url": "https://ai8games.com/shots/orbita-1280.webp",
    "genres": [
      "Music",
      "Casual"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "es"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:50:59.154886+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "orbita",
        "source_url": "https://ai8games.com/games/orbita/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "66be34af-9857-429d-9b1f-347ef4790ec0",
    "title": "ChronoCards",
    "description": "",
    "creator": "Vipul Arya",
    "creator_url": "https://x.com/arya_vipul",
    "play_url": "https://chronos.chrono-cards.workers.dev/",
    "thumbnail_url": "https://ai8games.com/shots/chrono-cards-1280.webp",
    "genres": [
      "Board",
      "Quiz"
    ],
    "models": [
      "Claude"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://chronos.chrono-cards.workers.dev"
    ],
    "checked_at": "2026-11-16T04:51:08.686154+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "chrono-cards",
        "source_url": "https://ai8games.com/games/chrono-cards/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Desktop mở giới thiệu; mobile không hỗ trợ, chưa xác nhận ván chơi."
  },
  {
    "id": "6723a763-c03a-4d2d-8717-acedaa455a4e",
    "title": "Voxel Musou",
    "description": "",
    "creator": "@BubuStd",
    "creator_url": null,
    "play_url": "https://voxel-musou.vercel.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/voxel-musou.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://voxel-musou.vercel.app"
    ],
    "checked_at": "2026-11-16T04:34:16.249481+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "voxel-musou",
        "source_url": "https://tryaigame.com/made-with/claude/#voxel-musou"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Vẫn ở menu sau Enter; chưa xác nhận trận chơi."
  },
  {
    "id": "6776a912-513f-4120-82dd-1a6902b1aacb",
    "title": "League of Spawn",
    "description": "",
    "creator": "@Izkimar",
    "creator_url": null,
    "play_url": "https://www.spawn.co/@izkimar/league-of-spawn/play",
    "thumbnail_url": "https://tryaigame.com/assets/covers/league-of-spawn.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:35:08.921991+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "league-of-spawn",
        "source_url": "https://tryaigame.com/made-with/claude/#league-of-spawn"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "6db75043-2612-4a40-98d3-95fff0634e1b",
    "title": "Fanto's Mega-Mart",
    "description": "",
    "creator": "@e_c_t_o",
    "creator_url": null,
    "play_url": "https://wavedash.com/games/fantos-mega-mart",
    "thumbnail_url": "https://tryaigame.com/assets/covers/fantos-mega-mart.jpg",
    "genres": [],
    "models": [
      "GPT via Codex"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:48:34.859066+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "fantos-mega-mart",
        "source_url": "https://tryaigame.com/made-with/gpt/#fantos-mega-mart"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_SOURCE_UNREACHABLE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE"
  },
  {
    "id": "6dffb851-0d40-4c96-908e-eeb3a4152304",
    "title": "Pixel Plays",
    "description": "",
    "creator": "@AmirMushich",
    "creator_url": null,
    "play_url": "https://pixel-plays-ruby.vercel.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/pixel-plays.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://pixel-plays-ruby.vercel.app"
    ],
    "checked_at": "2026-11-16T04:34:40.995312+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "pixel-plays",
        "source_url": "https://tryaigame.com/made-with/claude/#pixel-plays"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Sân chơi, điểm số và hướng dẫn kéo thả hiện trên hai viewport; tap/click canvas đã thực hiện."
  },
  {
    "id": "70e6793f-f9de-4f75-bc95-22eab221cea0",
    "title": "Bay 07 Sentry Breach",
    "description": "",
    "creator": "Suvrakamal Das",
    "creator_url": "https://x.com/SuvrakamalD",
    "play_url": "https://claude.ai/artifact/EZ6VRnifgZKtDWHcvgXHQ1",
    "thumbnail_url": "https://ai8games.com/shots/bay-07-sentry-breach-1280.webp",
    "genres": [
      "Arcade"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:47:55.74063+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "bay-07-sentry-breach",
        "source_url": "https://ai8games.com/games/bay-07-sentry-breach/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "711aeb22-421b-4a1d-9eb0-ab87ea3884c5",
    "title": "Price the Deal",
    "description": "",
    "creator": "StructuralVacancy",
    "creator_url": "https://x.com/StructuralVac",
    "play_url": "https://structuralvacancy.com/play",
    "thumbnail_url": "https://ai8games.com/shots/price-the-deal-1280.webp",
    "genres": [
      "Quiz",
      "Strategy"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://structuralvacancy.com"
    ],
    "checked_at": "2026-11-16T04:52:36.511523+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "price-the-deal",
        "source_url": "https://ai8games.com/games/price-the-deal/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Chỉ xác nhận trang câu đố bất động sản; chưa thử vòng trả lời."
  },
  {
    "id": "71db309b-cb3a-447e-ac66-059519c47d34",
    "title": "A Game About Capybaras Delivering Food",
    "description": "",
    "creator": "@leocooout",
    "creator_url": null,
    "play_url": "https://capybara-vibejam26.leocoout.dev/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/capybaras.jpg",
    "genres": [],
    "models": [
      "Opus 4.7"
    ],
    "languages": [],
    "embed_origins": [
      "https://capybara-vibejam26.leocoout.dev"
    ],
    "checked_at": "2026-11-16T04:34:45.65424+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "capybara-delivery",
        "source_url": "https://tryaigame.com/made-with/claude/#capybara-delivery"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Bắt đầu chưa hoàn tất, game khuyến nghị máy tính."
  },
  {
    "id": "72a62fad-a467-446b-8e18-e3bba1303e6c",
    "title": "Mehter",
    "description": "",
    "creator": "FurkiOzkan",
    "creator_url": "https://x.com/Furkiozkann",
    "play_url": "https://furkiozknn.github.io/mehter",
    "thumbnail_url": "https://ai8games.com/shots/mehter-1280.webp",
    "genres": [
      "Music",
      "Arcade"
    ],
    "models": [
      "Claude Haiku 5.5"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://furkiozknn.github.io"
    ],
    "checked_at": "2026-11-16T04:52:01.28415+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "mehter",
        "source_url": "https://ai8games.com/games/mehter/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Có một lượt mobile vào màn rhythm; desktop chưa xác nhận ổn định."
  },
  {
    "id": "73595d21-5be0-445c-9f90-2f47940408fb",
    "title": "Luke and the Lost Relic of Atlas",
    "description": "",
    "creator": "Sébastien Lempens - PIXILA",
    "creator_url": "https://x.com/s_lempens",
    "play_url": "https://game.pixila.net/",
    "thumbnail_url": "https://ai8games.com/shots/lost-relic-of-atlas-1280.webp",
    "genres": [
      "Arcade"
    ],
    "models": [
      "Claude + Codex"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:51:41.624908+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "lost-relic-of-atlas",
        "source_url": "https://ai8games.com/games/lost-relic-of-atlas/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "76d29a50-5e5b-43ef-98e4-9f5e5ff27b58",
    "title": "Battle Drones",
    "description": "",
    "creator": "@simonw",
    "creator_url": null,
    "play_url": "https://simonw.github.io/battledrones/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/battle-drones.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://simonw.github.io"
    ],
    "checked_at": "2026-11-16T04:24:42.564869+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "battle-drones",
        "source_url": "https://tryaigame.com/made-with/claude/#battle-drones"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Start mở chọn bộ khởi đầu; chưa xác nhận trận sau lựa chọn."
  },
  {
    "id": "7aab4845-e485-48b7-9811-cc6914e987a2",
    "title": "どっち撃つねん",
    "description": "",
    "creator": "tama",
    "creator_url": "https://x.com/mscle11",
    "play_url": "https://ttk1.github.io/docchi-utsunen",
    "thumbnail_url": "https://ai8games.com/shots/docchi-utsunen-1280.webp",
    "genres": [
      "Shooter",
      "Casual",
      "Arcade"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "ja"
    ],
    "embed_origins": [
      "https://ttk1.github.io"
    ],
    "checked_at": "2026-11-16T04:51:51.550057+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "docchi-utsunen",
        "source_url": "https://ai8games.com/games/docchi-utsunen/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Màn giới thiệu/demo có nút play; chưa xác nhận chơi thực tế."
  },
  {
    "id": "7ba7edf8-4747-4b10-bf79-79e659c8a463",
    "title": "雪迹 Cold Smoke",
    "description": "",
    "creator": "Huisky",
    "creator_url": "https://x.com/huiskylabs",
    "play_url": "https://huisky.xyz/cold-smoke/play/",
    "thumbnail_url": "https://ai8games.com/shots/cold-smoke-1280.webp",
    "genres": [
      "Sports",
      "Casual",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "zh"
    ],
    "embed_origins": [
      "https://huisky.xyz"
    ],
    "checked_at": "2026-11-16T04:51:45.113217+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "cold-smoke",
        "source_url": "https://ai8games.com/games/cold-smoke/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở loading setting the light; mobile xoay màn hình."
  },
  {
    "id": "7d92e51a-5b9e-40e6-80e1-eef846d727e4",
    "title": "ER-6 Terrain Explorer",
    "description": "",
    "creator": "Dilum Sanjaya",
    "creator_url": "https://x.com/DilumSanjaya",
    "play_url": "https://fable-rover.vercel.app/",
    "thumbnail_url": "https://ai8games.com/shots/er-6-terrain-explorer-1280.webp",
    "genres": [
      "Simulation",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://fable-rover.vercel.app"
    ],
    "checked_at": "2026-11-16T04:51:21.303465+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "er-6-terrain-explorer",
        "source_url": "https://ai8games.com/games/er-6-terrain-explorer/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Mô phỏng xe 3D chạy, bảng điều khiển và chỉ số xuất hiện; đã thử ArrowUp, mobile hiển thị."
  },
  {
    "id": "7e12342e-9de9-4e4d-ab28-08bc5328198d",
    "title": "MAAD MAXXING",
    "description": "",
    "creator": "Andrew Blumson",
    "creator_url": "https://x.com/Andrew_Blumson",
    "play_url": "https://maad-maxxing.vercel.app/",
    "thumbnail_url": "https://ai8games.com/shots/maad-maxxing-1280.webp",
    "genres": [
      "Racing",
      "Action",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://maad-maxxing.vercel.app"
    ],
    "checked_at": "2026-11-16T04:51:26.350745+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "maad-maxxing",
        "source_url": "https://ai8games.com/games/maad-maxxing/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Desktop còn tải; mobile không hỗ trợ."
  },
  {
    "id": "7e16550e-1f01-41e6-ad89-a0b2c9f00641",
    "title": "Claude of Duty",
    "description": "",
    "creator": "@mattshumer_",
    "creator_url": null,
    "play_url": "https://www.playdrop.ai/@mattshumer_/claude_of_duty",
    "thumbnail_url": "https://tryaigame.com/assets/covers/claude-of-duty.jpg",
    "genres": [],
    "models": [
      "Opus 5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:24:30.542702+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "claude-of-duty",
        "source_url": "https://tryaigame.com/made-with/claude/#claude-of-duty"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "803da051-b55d-49c6-a5d0-1f84896011cb",
    "title": "On My Way Babe",
    "description": "",
    "creator": "egemen⚡️",
    "creator_url": "https://x.com/egmndev",
    "play_url": "https://yoldayimaskim.space.fast/",
    "thumbnail_url": "https://ai8games.com/shots/on-my-way-babe-1280.webp",
    "genres": [
      "Casual",
      "Arcade"
    ],
    "models": [
      "Claude"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:53:27.316171+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "on-my-way-babe",
        "source_url": "https://ai8games.com/games/on-my-way-babe/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_SOURCE_UNREACHABLE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE"
  },
  {
    "id": "8310af68-1bc1-4436-8fc6-c99afd2aee01",
    "title": "u/NIVERSE — Orbital Duel",
    "description": "",
    "creator": "@hayashimon1",
    "creator_url": null,
    "play_url": "https://universe-duel.vercel.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/universe-orbital-duel.jpg",
    "genres": [],
    "models": [
      "GPT-6 Astra"
    ],
    "languages": [],
    "embed_origins": [
      "https://universe-duel.vercel.app"
    ],
    "checked_at": "2026-11-16T04:24:14.842416+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "universe-orbital-duel",
        "source_url": "https://tryaigame.com/made-with/gpt/#universe-orbital-duel"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở unit synchronization, nút bắt đầu disabled."
  },
  {
    "id": "843b5623-5a57-40d8-9d61-4285643b2283",
    "title": "PaletteRider",
    "description": "",
    "creator": "Aashish Tiwari",
    "creator_url": "https://x.com/Aashish_Tiwari_",
    "play_url": "https://aashishgtbit.github.io/PaletteRider",
    "thumbnail_url": "https://ai8games.com/shots/palette-rider-1280.webp",
    "genres": [
      "Art",
      "Casual",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://aashishgtbit.github.io"
    ],
    "checked_at": "2026-11-16T04:52:21.929344+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "palette-rider",
        "source_url": "https://ai8games.com/games/palette-rider/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Ride into the painting chuyển sang cảnh đạp xe; desktop/mobile."
  },
  {
    "id": "86637482-20f4-4ca1-aca0-fae724d47249",
    "title": "Patchwork Quilt",
    "description": "",
    "creator": "Blendi",
    "creator_url": "https://x.com/BlendiByl",
    "play_url": "https://patch.gg/blendi/patchwork-quilt",
    "thumbnail_url": null,
    "genres": [
      "Art",
      "Exploration"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://patch.gg"
    ],
    "checked_at": "2026-11-16T04:50:29.462251+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "patchwork-quilt",
        "source_url": "https://ai8games.com/games/patchwork-quilt/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Trang Patch có iframe con bị chặn/không tải được."
  },
  {
    "id": "86da3bd5-fd5f-4de2-be38-ae0ea6ff5a13",
    "title": "Pelican on a Bike",
    "description": "",
    "creator": "riba2534",
    "creator_url": "https://x.com/riba2534",
    "play_url": "https://lf3-static.bytednsdoc.com/obj/eden-cn/nulojnulwlo/pelican-bike/index.html",
    "thumbnail_url": "https://ai8games.com/shots/pelican-on-a-bike-1280.webp",
    "genres": [
      "Casual",
      "3D"
    ],
    "models": [
      "Claude Opus 5.5"
    ],
    "languages": [
      "zh"
    ],
    "embed_origins": [
      "https://lf3-static.bytednsdoc.com"
    ],
    "checked_at": "2026-11-16T04:48:02.368536+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "pelican-on-a-bike",
        "source_url": "https://ai8games.com/games/pelican-on-a-bike/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Nút vào im lặng mở mô phỏng xe, vận tốc và quãng đường; desktop/mobile."
  },
  {
    "id": "87dc98d4-7d14-4d2d-b909-2438aea15745",
    "title": "Skywake",
    "description": "",
    "creator": "Aniket J",
    "creator_url": "https://x.com/aniketjart",
    "play_url": "https://app.usecrayon.ai/play/992c2130-43da-416b-a577-aed9514d3057",
    "thumbnail_url": null,
    "genres": [
      "Flying",
      "3D",
      "Adventure"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:48:46.925778+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "skywake",
        "source_url": "https://ai8games.com/games/skywake/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "8c9640aa-9d21-4daf-aa48-38e17e7076af",
    "title": "Vreisa Temple Graveyard",
    "description": "",
    "creator": "TC Poole (TCPoole)",
    "creator_url": null,
    "play_url": "https://tcpoole.com/graveyard/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/vreisa-temple-graveyard.jpg",
    "genres": [],
    "models": [
      "Claude"
    ],
    "languages": [],
    "embed_origins": [
      "https://tcpoole.com"
    ],
    "checked_at": "2026-11-16T04:35:36.69169+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "vreisa-temple-graveyard",
        "source_url": "https://tryaigame.com/made-with/claude/#vreisa-temple-graveyard"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Chỉ mở chọn cấu hình; chưa vào màn chơi."
  },
  {
    "id": "966e9669-6fad-446e-99f3-b9f76ccb1b12",
    "title": "Ballpoint Gambit",
    "description": "",
    "creator": "@kevin_t_ngo",
    "creator_url": null,
    "play_url": "https://ballpoint-gambit.vercel.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/ballpoint-gambit.jpg",
    "genres": [],
    "models": [
      "Sonnet 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:48:53.708508+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "ballpoint-gambit",
        "source_url": "https://tryaigame.com/made-with/claude/#ballpoint-gambit"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_SOURCE_RATE_LIMITED",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_SOURCE_RATE_LIMITED"
  },
  {
    "id": "96a444af-4ef8-4ab2-b9b7-bbb114964c1b",
    "title": "Siege Wing",
    "description": "",
    "creator": "JW (jay,dub)",
    "creator_url": "https://x.com/builderjaydub",
    "play_url": "https://bannerfall.itch.io/siege-wing",
    "thumbnail_url": null,
    "genres": [
      "Action",
      "3D",
      "War"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:52:10.85184+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "siege-wing",
        "source_url": "https://ai8games.com/games/siege-wing/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "979e9485-51f5-43e1-bfff-1f92005eb6cc",
    "title": "Goblin Survivors",
    "description": "",
    "creator": "Dash",
    "creator_url": "https://x.com/creativedash",
    "play_url": "https://goblinsurvivors.com/",
    "thumbnail_url": "https://ai8games.com/shots/goblin-survivors-1280.webp",
    "genres": [
      "Action",
      "Arcade"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://goblinsurvivors.com"
    ],
    "checked_at": "2026-11-16T04:49:57.213199+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "goblin-survivors",
        "source_url": "https://ai8games.com/games/goblin-survivors/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Canvas menu đã mở; chưa xác nhận bắt đầu trận."
  },
  {
    "id": "9b9fa89a-d8fa-422b-9675-f6e22f567db3",
    "title": "Wildbrush",
    "description": "",
    "creator": "@dannylimanseta",
    "creator_url": null,
    "play_url": "https://wildbrush.vercel.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/wildbrush.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://wildbrush.vercel.app"
    ],
    "checked_at": "2026-11-16T04:34:07.192504+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "wildbrush",
        "source_url": "https://tryaigame.com/made-with/claude/#wildbrush"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Tải chưa ổn định, có timeout/ảnh trắng; chưa duyệt."
  },
  {
    "id": "9d5de210-6a48-4276-a8f4-14e391a02b4b",
    "title": "Kansō",
    "description": "",
    "creator": "@mrsukeruton",
    "creator_url": null,
    "play_url": "https://kansogame.com/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/kanso.jpg",
    "genres": [],
    "models": [
      "GPT-5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://kansogame.com"
    ],
    "checked_at": "2026-11-16T04:23:53.356039+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "kanso",
        "source_url": "https://tryaigame.com/made-with/claude/#kanso"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Play mở hướng dẫn/chọn cây; chưa xác nhận bắt đầu chăm cây."
  },
  {
    "id": "9d619208-ba01-4351-a36d-0b7074e6c406",
    "title": "Antiques Fraudshow",
    "description": "",
    "creator": "Eric Stevens",
    "creator_url": "https://x.com/Eric_M_Stevens",
    "play_url": "https://antiquesfraudshow.vercel.app/",
    "thumbnail_url": "https://ai8games.com/shots/antiques-fraud-show-1280.webp",
    "genres": [
      "Casual",
      "Simulation"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://antiquesfraudshow.vercel.app"
    ],
    "checked_at": "2026-11-16T04:47:52.882949+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "antiques-fraud-show",
        "source_url": "https://ai8games.com/games/antiques-fraud-show/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Vẫn ở tiêu đề sau Enter; chưa xác nhận vòng chơi."
  },
  {
    "id": "9dbfc685-479c-41fa-a9ae-ca6c6dfb3e4b",
    "title": "Oxy's Life",
    "description": "",
    "creator": "@oga_genkilabo",
    "creator_url": null,
    "play_url": "https://claude.ai/artifact/71RLfDH5Pk2m8yneFAcLH6",
    "thumbnail_url": "https://tryaigame.com/assets/covers/okishi-no-issho.jpg",
    "genres": [],
    "models": [
      "Claude via Claude Artifacts"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:35:15.94366+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "okishi-no-issho",
        "source_url": "https://tryaigame.com/made-with/claude/#okishi-no-issho"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "9f54389a-6a77-4952-87e6-385d146024cf",
    "title": "Lykewake",
    "description": "",
    "creator": "Glenn Sanford",
    "creator_url": "https://x.com/ceoglenn",
    "play_url": "https://claude.ai/artifact/GEG9DXCDBSjTGYBg9884rY",
    "thumbnail_url": "https://ai8games.com/shots/lykewake-1280.webp",
    "genres": [
      "RPG",
      "Adventure"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:51:16.298561+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "lykewake",
        "source_url": "https://ai8games.com/games/lykewake/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "a3e12927-b409-4eec-b474-adf933628287",
    "title": "Hamsi",
    "description": "",
    "creator": "FurkiOzkan",
    "creator_url": "https://x.com/Furkiozkann",
    "play_url": "https://furkiozknn.github.io/hamsi",
    "thumbnail_url": "https://ai8games.com/shots/hamsi-1280.webp",
    "genres": [
      "Simulation",
      "3D"
    ],
    "models": [
      "Claude Sonnet 5.5"
    ],
    "languages": [
      "en",
      "tr"
    ],
    "embed_origins": [
      "https://furkiozknn.github.io"
    ],
    "checked_at": "2026-11-16T04:48:26.545547+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "hamsi",
        "source_url": "https://ai8games.com/games/hamsi/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "New season mở ngày 1, tiền và chợ cảng trong trò chơi; desktop/mobile."
  },
  {
    "id": "a6166e6c-5567-42f8-8377-db4a6c997298",
    "title": "Pixel Shanghai: Lane Radio",
    "description": "",
    "creator": "@ring_hyacinth",
    "creator_url": null,
    "play_url": "https://ringhyacinth.github.io/hyacinth.im-site/pixel-shanghai/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/pixel-shanghai.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://ringhyacinth.github.io"
    ],
    "checked_at": "2026-11-16T04:34:26.54726+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "pixel-shanghai",
        "source_url": "https://tryaigame.com/made-with/claude/#pixel-shanghai"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Start a new day vào sân nhà, nhân vật và hội thoại; desktop/mobile."
  },
  {
    "id": "a619d026-0cff-4871-a7b7-cb46c51a461d",
    "title": "Tidebloom Rally",
    "description": "",
    "creator": "@superalesha",
    "creator_url": null,
    "play_url": "https://bench-portal.pages.dev/games/kart-astra-solo/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/tidebloom-rally.jpg",
    "genres": [],
    "models": [
      "GPT-6 Astra"
    ],
    "languages": [],
    "embed_origins": [
      "https://bench-portal.pages.dev"
    ],
    "checked_at": "2026-11-16T04:23:48.599104+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "tidebloom-rally",
        "source_url": "https://tryaigame.com/made-with/gpt/#tidebloom-rally"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Start vào đường đua, xe và LAP 1/3; desktop/mobile."
  },
  {
    "id": "a681f336-926a-4ef8-ab95-ee51aaf62443",
    "title": "Jade Road",
    "description": "",
    "creator": "Dainer",
    "creator_url": "https://x.com/Dainer_Jun",
    "play_url": "https://dainer-ai.biz/jade",
    "thumbnail_url": "https://ai8games.com/shots/jade-road-1280.webp",
    "genres": [
      "Adventure",
      "Casual"
    ],
    "models": [
      "Claude"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:47:39.155982+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "jade-road",
        "source_url": "https://ai8games.com/games/jade-road/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "a93c9e29-307e-42d7-b783-c56c38214aa7",
    "title": "Zork · The Great Underground Empire",
    "description": "",
    "creator": "@emollick",
    "creator_url": null,
    "play_url": "https://zork-underground-empire.netlify.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/zork-underground-empire.jpg",
    "genres": [],
    "models": [
      "GPT-6 Astra"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:24:22.244696+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "zork-underground-empire",
        "source_url": "https://tryaigame.com/made-with/gpt/#zork-underground-empire"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "ab469889-b2ba-42bb-9980-36197753aeaf",
    "title": "Valsera",
    "description": "",
    "creator": "@kevin_t_ngo",
    "creator_url": null,
    "play_url": "https://valsera-game.vercel.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/valsera.jpg",
    "genres": [],
    "models": [
      "Fable 5.2"
    ],
    "languages": [],
    "embed_origins": [
      "https://valsera-game.vercel.app"
    ],
    "checked_at": "2026-11-16T04:35:23.300799+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "valsera",
        "source_url": "https://tryaigame.com/made-with/claude/#valsera"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở Press any key; mobile yêu cầu xoay ngang."
  },
  {
    "id": "ad002e66-7727-4276-b06e-aba88bdef6a9",
    "title": "Road Rage: Badlands",
    "description": "",
    "creator": "Iryna AI 🇺🇦 👩‍💻",
    "creator_url": "https://x.com/iryna_eth",
    "play_url": "https://claude.ai/artifact/43ZtcmsKqTf5hmoKnmQkWs",
    "thumbnail_url": "https://ai8games.com/shots/road-rage-badlands-1280.webp",
    "genres": [
      "Racing",
      "Action",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:51:37.841392+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "road-rage-badlands",
        "source_url": "https://ai8games.com/games/road-rage-badlands/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "ad5e3ba5-e5af-47b5-9d20-f42ec9480138",
    "title": "Aestra: The Last Wish",
    "description": "",
    "creator": "@M__Houser",
    "creator_url": null,
    "play_url": "https://tesana.com/game/aestra-the-last-wish",
    "thumbnail_url": "https://tryaigame.com/assets/covers/aestra-the-last-wish.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:35:42.791424+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "aestra-the-last-wish",
        "source_url": "https://tryaigame.com/made-with/claude/#aestra-the-last-wish"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "b0ad5402-4a3d-44cf-b3b7-e50a15870750",
    "title": "WenWare",
    "description": "",
    "creator": "@underpaid_mom",
    "creator_url": null,
    "play_url": "https://wen-ware.com/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/wenware.jpg",
    "genres": [],
    "models": [
      "GPT via Codex"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:24:03.15969+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "wenware",
        "source_url": "https://tryaigame.com/made-with/gpt/#wenware"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "b13c7384-46c4-4341-8b84-759ec5591227",
    "title": "TECHNICAL DEBT",
    "description": "",
    "creator": "OblongOolong (Cult Of Communication)",
    "creator_url": null,
    "play_url": "https://cult-of-communication.itch.io/technical-debt",
    "thumbnail_url": "https://tryaigame.com/assets/covers/technical-debt.jpg",
    "genres": [],
    "models": [
      "GPT via Codex"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:24:05.489482+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "technical-debt",
        "source_url": "https://tryaigame.com/made-with/gpt/#technical-debt"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "b50e803b-e6ab-4371-8065-3d7871648d16",
    "title": "Saltline",
    "description": "",
    "creator": "Felix Rieseberg",
    "creator_url": "https://x.com/felixrieseberg",
    "play_url": "https://claude.ai/artifact/BGY1SztrAYcJQHSsnHHGmp",
    "thumbnail_url": null,
    "genres": [
      "Shooter",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2",
      "Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:52:02.686044+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "saltline",
        "source_url": "https://tryaigame.com/made-with/claude/#saltline"
      },
      {
        "source": "AI8GAMES",
        "source_id": "saltline",
        "source_url": "https://ai8games.com/games/saltline/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "bc24759d-6ce2-45a8-a607-1f30ca8609f0",
    "title": "飞车 3D",
    "description": "",
    "creator": "riba2534",
    "creator_url": "https://x.com/riba2534",
    "play_url": "https://claude-opus-5-5-qqfeiche3d.pages.dev/",
    "thumbnail_url": "https://ai8games.com/shots/feiche-3d-1280.webp",
    "genres": [
      "Racing",
      "3D"
    ],
    "models": [
      "Claude Opus 5.5",
      "Opus 5.5"
    ],
    "languages": [
      "zh"
    ],
    "embed_origins": [
      "https://claude-opus-5-5-qqfeiche3d.pages.dev"
    ],
    "checked_at": "2026-11-16T04:51:35.595503+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "qq-speed-3d",
        "source_url": "https://tryaigame.com/made-with/claude/#qq-speed-3d"
      },
      {
        "source": "AI8GAMES",
        "source_id": "feiche-3d",
        "source_url": "https://ai8games.com/games/feiche-3d/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Bắt đầu đua vào track, đồng hồ và các xe; mobile có nút điều khiển."
  },
  {
    "id": "be48b0db-be6c-4daf-8644-90452b3d5288",
    "title": "Palm Coast",
    "description": "",
    "creator": "alxqwrk.",
    "creator_url": "https://x.com/alxqwrk",
    "play_url": "https://claude.ai/artifact/5Kx2WdUyMAbAFLLKiyUh18",
    "thumbnail_url": "https://ai8games.com/shots/palm-coast-1280.webp",
    "genres": [
      "Racing",
      "Action",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:48:56.302386+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "palm-coast",
        "source_url": "https://ai8games.com/games/palm-coast/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "c03aeba6-5a97-4de1-9961-4029b9033f41",
    "title": "fly.pieter.com",
    "description": "",
    "creator": "@levelsio",
    "creator_url": null,
    "play_url": "https://fly.pieter.com/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/fly-pieter.jpg",
    "genres": [],
    "models": [
      "Claude 3.5 Sonnet"
    ],
    "languages": [],
    "embed_origins": [
      "https://fly.pieter.com"
    ],
    "checked_at": "2026-11-16T04:24:45.611211+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "fly-pieter",
        "source_url": "https://tryaigame.com/made-with/claude/#fly-pieter"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Yêu cầu CAPTCHA/tên người chơi; không vượt kiểm soát truy cập."
  },
  {
    "id": "c04d4944-050a-4844-9a80-6e58563dcbd7",
    "title": "DUST FRONT",
    "description": "",
    "creator": "@mustafaakin",
    "creator_url": null,
    "play_url": "https://dust-front.mustafaakin.dev/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/dust-front.jpg",
    "genres": [],
    "models": [
      "GPT-6 Astra"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:23:57.918268+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "dust-front",
        "source_url": "https://tryaigame.com/made-with/gpt/#dust-front"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "c053567b-a7c6-4331-a45b-680a95b5a7da",
    "title": "雾锁山门",
    "description": "",
    "creator": "歸藏(guizang.ai)",
    "creator_url": "https://x.com/op7418",
    "play_url": "https://op7418.github.io/guizang-game-skill/",
    "thumbnail_url": "https://ai8games.com/shots/wusuo-shanmen-1280.webp",
    "genres": [
      "Action",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2",
      "Fable 5.2"
    ],
    "languages": [
      "zh"
    ],
    "embed_origins": [
      "https://op7418.github.io"
    ],
    "checked_at": "2026-11-16T04:48:18.322123+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "wusuo-shanmen",
        "source_url": "https://tryaigame.com/made-with/claude/#wusuo-shanmen"
      },
      {
        "source": "AI8GAMES",
        "source_id": "wusuo-shanmen",
        "source_url": "https://ai8games.com/games/wusuo-shanmen/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở màn mở đầu, đọc DOM timeout."
  },
  {
    "id": "c05f1f05-6d61-421f-96eb-3e8cbf6937a8",
    "title": "Komiya in the Interrogation Room",
    "description": "",
    "creator": "@YujiHorii",
    "creator_url": null,
    "play_url": "https://claude.ai/artifact/HgsUQQywVPG8X87dp1NWHu",
    "thumbnail_url": "https://tryaigame.com/assets/covers/komiya-interrogation.jpg",
    "genres": [],
    "models": [
      "Claude via Claude Artifacts"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:34:53.839715+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "komiya-interrogation",
        "source_url": "https://tryaigame.com/made-with/claude/#komiya-interrogation"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "c1d1125c-67ee-4f99-b37d-da260500b37a",
    "title": "Frostfall",
    "description": "",
    "creator": "Rhino",
    "creator_url": "https://x.com/0xRhinoX",
    "play_url": "https://pokeable.app/games/frostfall",
    "thumbnail_url": "https://ai8games.com/shots/frostfall-1280.webp",
    "genres": [
      "RPG",
      "3D",
      "Adventure"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://pokeable.app"
    ],
    "checked_at": "2026-11-16T04:48:23.011515+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "frostfall",
        "source_url": "https://ai8games.com/games/frostfall/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "URL dẫn trang giới thiệu Pokeable; chưa xác minh URL chơi trực tiếp."
  },
  {
    "id": "c7cb1745-c5c7-4005-8b67-8090ce5c6c4b",
    "title": "The Great Taxi Assignment",
    "description": "",
    "creator": "@TomasBencko",
    "creator_url": null,
    "play_url": "https://great-taxi-assignment.netlify.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/great-taxi-assignment.jpg",
    "genres": [],
    "models": [
      "Claude Sonnet"
    ],
    "languages": [],
    "embed_origins": [
      "https://great-taxi-assignment.netlify.app"
    ],
    "checked_at": "2026-11-16T04:34:33.543078+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "great-taxi-assignment",
        "source_url": "https://tryaigame.com/made-with/claude/#great-taxi-assignment"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Start playing mở xe taxi, bản đồ và nhiệm vụ đón khách; desktop/mobile."
  },
  {
    "id": "c8bf0b5e-f947-4e8f-8947-7800ca7fc900",
    "title": "Hit & Run in the Browser",
    "description": "",
    "creator": "@CtrlAltDwayne",
    "creator_url": null,
    "play_url": "https://vheissu.github.io/hit-and-run-web/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/hit-and-run-web.jpg",
    "genres": [],
    "models": [
      "GPT-6 Astra"
    ],
    "languages": [],
    "embed_origins": [
      "https://vheissu.github.io"
    ],
    "checked_at": "2026-11-16T04:23:55.806842+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "hit-and-run-web",
        "source_url": "https://tryaigame.com/made-with/gpt/#hit-and-run-web"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Chưa hoàn tất xây dựng/tải thế giới trong lượt kiểm tra."
  },
  {
    "id": "c8d02778-b831-4246-ae50-49cbb3344d6f",
    "title": "Legends of Future Past",
    "description": "",
    "creator": "jonradoff",
    "creator_url": null,
    "play_url": "https://lofp.metavert.io/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/legends-of-future-past.jpg",
    "genres": [],
    "models": [
      "Opus 4.6"
    ],
    "languages": [],
    "embed_origins": [
      "https://lofp.metavert.io"
    ],
    "checked_at": "2026-11-16T04:35:39.16509+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "legends-of-future-past",
        "source_url": "https://tryaigame.com/made-with/claude/#legends-of-future-past"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Bắt buộc đăng nhập/tạo tài khoản."
  },
  {
    "id": "c9505848-3e01-478d-b1f2-6f58cd90189b",
    "title": "Ardennes Dusk",
    "description": "",
    "creator": "Dennis Ivy",
    "creator_url": "https://x.com/dennisivy11",
    "play_url": "https://ardennes-dusk.vercel.app/",
    "thumbnail_url": "https://ai8games.com/shots/ardennes-dusk-1280.webp",
    "genres": [
      "Action",
      "3D",
      "War"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://ardennes-dusk.vercel.app"
    ],
    "checked_at": "2026-11-16T04:48:41.567719+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "ardennes-dusk",
        "source_url": "https://ai8games.com/games/ardennes-dusk/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Desktop timeout/ảnh trống; mobile chỉ mở màn giới thiệu."
  },
  {
    "id": "caa4c97c-6f2a-4e9e-aa6a-2788c06d5ab0",
    "title": "BLINDSIDE",
    "description": "",
    "creator": "Blasin (Team Woll)",
    "creator_url": null,
    "play_url": "https://blasin.itch.io/blindside",
    "thumbnail_url": "https://tryaigame.com/assets/covers/blindside.jpg",
    "genres": [],
    "models": [
      "Composer"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:24:10.027196+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "blindside",
        "source_url": "https://tryaigame.com/made-with/gpt/#blindside"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "cae23fe7-8107-4f48-beeb-8fef77c407bc",
    "title": "Dead Headway",
    "description": "",
    "creator": "August",
    "creator_url": "https://x.com/AugustCastilIo",
    "play_url": "https://dead-headway.vercel.app/",
    "thumbnail_url": "https://ai8games.com/shots/dead-headway-1280.webp",
    "genres": [
      "Shooter",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://dead-headway.vercel.app"
    ],
    "checked_at": "2026-11-16T04:47:58.395098+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "dead-headway",
        "source_url": "https://ai8games.com/games/dead-headway/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở thông báo trạm/điều khiển, chưa xác nhận màn chơi."
  },
  {
    "id": "caeb150d-5bf0-4a55-ac48-8cd871120c99",
    "title": "Voltane",
    "description": "",
    "creator": "MacXou",
    "creator_url": null,
    "play_url": "https://playvoltane.com/en",
    "thumbnail_url": "https://tryaigame.com/assets/covers/voltane.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:24:51.152122+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "voltane",
        "source_url": "https://tryaigame.com/made-with/claude/#voltane"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "cf9744cc-8d16-4979-8c02-8d223e5dec0f",
    "title": "Touchdown",
    "description": "",
    "creator": "ryand2d (🚀/acc)",
    "creator_url": "https://x.com/ryand2d",
    "play_url": "https://moondao.com/touchdown",
    "thumbnail_url": "https://ai8games.com/shots/touchdown-1280.webp",
    "genres": [
      "Simulation",
      "Flying",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:53:17.103033+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "touchdown",
        "source_url": "https://ai8games.com/games/touchdown/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_SOURCE_UNREACHABLE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE"
  },
  {
    "id": "cf9ead9b-8963-4105-a36f-2812b997e5b1",
    "title": "Arkenfall",
    "description": "",
    "creator": "@LexnLin",
    "creator_url": null,
    "play_url": "https://www.arkenfall.site/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/arkenfall.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://www.arkenfall.site"
    ],
    "checked_at": "2026-11-16T04:24:26.54794+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "arkenfall",
        "source_url": "https://tryaigame.com/made-with/claude/#arkenfall"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở tải thế giới, chưa xác nhận gameplay."
  },
  {
    "id": "d0b6b231-cd4b-44c1-b44c-54dc80112c32",
    "title": "EYEWALL: Marazul Bay",
    "description": "",
    "creator": "Anton Abyzov",
    "creator_url": "https://x.com/aabyzov",
    "play_url": "https://anton-abyzov.github.io/fortnite-3js/",
    "thumbnail_url": "https://ai8games.com/shots/eyewall-marazul-bay-1280.webp",
    "genres": [
      "Battle royale",
      "Shooter",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://anton-abyzov.github.io"
    ],
    "checked_at": "2026-11-16T04:51:54.855064+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "eyewall-marazul-bay",
        "source_url": "https://ai8games.com/games/eyewall-marazul-bay/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "PLAY vào màn chơi trên máy bay, HUD và E nhảy; mobile có điều khiển."
  },
  {
    "id": "d187bccb-f8fc-4574-86f6-ae19c49f2863",
    "title": "ZUZU · 庭院日和",
    "description": "",
    "creator": "dk021",
    "creator_url": "https://x.com/yygqdkqk",
    "play_url": "https://zuzu.usdts.de/?character=dawn",
    "thumbnail_url": "https://ai8games.com/shots/zuzu-1280.webp",
    "genres": [
      "Casual",
      "3D"
    ],
    "models": [
      "GPT + Codex"
    ],
    "languages": [
      "zh"
    ],
    "embed_origins": [
      "https://zuzu.usdts.de"
    ],
    "checked_at": "2026-11-16T04:51:18.692197+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "zuzu",
        "source_url": "https://ai8games.com/games/zuzu/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Sân 3D hoạt động và chọn bóng rổ; desktop/mobile."
  },
  {
    "id": "d1b88cd0-044e-4e62-972c-02cc644a553d",
    "title": "Painted Valley",
    "description": "",
    "creator": "Blendi",
    "creator_url": "https://x.com/BlendiByl",
    "play_url": "https://patch.gg/blendi/painted-valley",
    "thumbnail_url": null,
    "genres": [
      "Art",
      "3D",
      "Exploration"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://patch.gg"
    ],
    "checked_at": "2026-11-16T04:52:33.703386+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "painted-valley",
        "source_url": "https://ai8games.com/games/painted-valley/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Trang Patch có iframe con bị chặn/không tải được."
  },
  {
    "id": "d33b3215-46e7-4d3d-acd4-ecd98fa9ed6d",
    "title": "WONTFIX",
    "description": "",
    "creator": "@emollick",
    "creator_url": null,
    "play_url": "https://wontfix-game.netlify.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/wontfix.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://wontfix-game.netlify.app"
    ],
    "checked_at": "2026-11-16T04:24:58.689755+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "wontfix",
        "source_url": "https://tryaigame.com/made-with/claude/#wontfix"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Enter the station mở màn FPS airlock, mục tiêu và HUD; desktop/mobile."
  },
  {
    "id": "d55dfc16-7215-4a03-a298-0e45d4e3e164",
    "title": "Friends & Fables",
    "description": "",
    "creator": "Friends & Fables",
    "creator_url": null,
    "play_url": "https://fables.gg/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/friends-and-fables.jpg",
    "genres": [],
    "models": [
      "Powered by Grok 4.5, DeepSeek V4 Flash"
    ],
    "languages": [],
    "embed_origins": [
      "https://fables.gg"
    ],
    "checked_at": "2026-11-16T04:24:24.347064+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "friends-and-fables",
        "source_url": "https://tryaigame.com/made-with/deepseek/#friends-and-fables"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Play Now dẫn tới nội dung bị chặn trong iframe."
  },
  {
    "id": "d6a8320f-b4f6-4dbb-884c-51616ba62151",
    "title": "Pendekar",
    "description": "",
    "creator": "@masterofnone",
    "creator_url": null,
    "play_url": "https://pendekar.io/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/pendekar.jpg",
    "genres": [],
    "models": [
      "Claude"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:23:45.864502+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "pendekar",
        "source_url": "https://tryaigame.com/made-with/claude/#pendekar"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "d765286d-b867-40f5-b51f-ff0d663badad",
    "title": "Wolfcha",
    "description": "",
    "creator": "oil-oil",
    "creator_url": null,
    "play_url": "https://wolf-cha.com/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/wolfcha.jpg",
    "genres": [],
    "models": [
      "Powered by DeepSeek V4.1 Flash, Gemini 3.5 Flash Lite"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:48:20.048394+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "wolfcha",
        "source_url": "https://tryaigame.com/made-with/gemini/#wolfcha"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_ROBOTS_UNAVAILABLE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_ROBOTS_UNAVAILABLE"
  },
  {
    "id": "d7c42604-d669-42cc-b5eb-43b295978454",
    "title": "Peekle",
    "description": "",
    "creator": "johnumbaugh",
    "creator_url": null,
    "play_url": "https://peekle.io/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/peekle.jpg",
    "genres": [],
    "models": [
      "Claude via Claude Code"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:49:01.685+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "peekle",
        "source_url": "https://tryaigame.com/made-with/claude/#peekle"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "ERROR",
    "access_status": "UNKNOWN",
    "check_reason": "AI_ROBOTS_UNAVAILABLE",
    "review_note": "Kiểm tra nguồn chưa đạt: AI_ROBOTS_UNAVAILABLE"
  },
  {
    "id": "d9e3c5eb-95f1-4dbd-b932-8638c01b0830",
    "title": "运输船 · Transport Ship 3D",
    "description": "",
    "creator": "riba2534",
    "creator_url": "https://x.com/riba2534",
    "play_url": "https://claude-opus-5-5-cf-transport-ship.pages.dev/",
    "thumbnail_url": "https://ai8games.com/shots/cf-transport-ship-1280.webp",
    "genres": [
      "Shooter",
      "3D"
    ],
    "models": [
      "Claude Opus 5.5",
      "Opus 5.5"
    ],
    "languages": [
      "zh"
    ],
    "embed_origins": [
      "https://claude-opus-5-5-cf-transport-ship.pages.dev"
    ],
    "checked_at": "2026-11-16T04:48:37.463754+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "crossfire-transport-ship-3d",
        "source_url": "https://tryaigame.com/made-with/claude/#crossfire-transport-ship-3d"
      },
      {
        "source": "AI8GAMES",
        "source_id": "cf-transport-ship",
        "source_url": "https://ai8games.com/games/cf-transport-ship/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Bắt đầu vào trận FPS, đồng hồ chạy, súng và HUD; desktop/mobile. Desktop click timeout nhưng ảnh xác nhận màn chơi."
  },
  {
    "id": "da8bfaaf-7339-4a39-91b2-ae5989c021d1",
    "title": "Peri Golf",
    "description": "",
    "creator": "FurkiOzkan",
    "creator_url": "https://x.com/Furkiozkann",
    "play_url": "https://furkiozknn.github.io/peri-golf",
    "thumbnail_url": "https://ai8games.com/shots/peri-golf-1280.webp",
    "genres": [
      "Sports",
      "Physics",
      "3D"
    ],
    "models": [
      "Claude Fable 5.1"
    ],
    "languages": [
      "en",
      "tr"
    ],
    "embed_origins": [
      "https://furkiozknn.github.io"
    ],
    "checked_at": "2026-11-16T04:47:49.056195+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "peri-golf",
        "source_url": "https://ai8games.com/games/peri-golf/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Play mở lỗ golf 1/12, tap/click canvas bỏ hướng dẫn; desktop/mobile."
  },
  {
    "id": "dc96ea62-b789-426e-8942-e7c304689391",
    "title": "Unmake",
    "description": "",
    "creator": "Christopher J. DiMarco",
    "creator_url": "https://x.com/chrisjdimarco",
    "play_url": "https://app.thinklet.io/t/unmake-1d8603",
    "thumbnail_url": "https://ai8games.com/shots/unmake-1280.webp",
    "genres": [
      "Shooter",
      "Arcade"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:48:51.480055+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "unmake",
        "source_url": "https://ai8games.com/games/unmake/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "dea86cdb-7e7b-4bd7-97e0-fa742799b045",
    "title": "PaperRoute",
    "description": "",
    "creator": "@builtbysketch",
    "creator_url": null,
    "play_url": "https://www.paperroute.lol/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/paperroute.jpg",
    "genres": [],
    "models": [
      "GPT-6 Astra"
    ],
    "languages": [],
    "embed_origins": [
      "https://www.paperroute.lol"
    ],
    "checked_at": "2026-11-16T04:24:19.585046+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "paperroute",
        "source_url": "https://tryaigame.com/made-with/gpt/#paperroute"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Chỉ xác nhận trang mở đầu, chưa vào màn giao báo."
  },
  {
    "id": "dee96fe6-d759-438d-9a72-fc0eba3df8cf",
    "title": "GoKart Mania",
    "description": "",
    "creator": "Rahul Mehta",
    "creator_url": "https://x.com/rahul___mehta",
    "play_url": "https://gokart-mania.vercel.app/",
    "thumbnail_url": "https://ai8games.com/shots/gokart-mania-1280.webp",
    "genres": [
      "Racing",
      "3D"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://gokart-mania.vercel.app"
    ],
    "checked_at": "2026-11-16T04:52:14.095872+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "gokart-mania",
        "source_url": "https://ai8games.com/games/gokart-mania/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Desktop timeout; mobile thông báo cần bàn phím."
  },
  {
    "id": "dff45fbd-b8a9-413d-a526-f1e08282d3cc",
    "title": "クレアの無限人狼バトルロワイヤル",
    "description": "",
    "creator": "クレア｜日常の違和感言語化係",
    "creator_url": "https://x.com/kureakurea01",
    "play_url": "https://claude.ai/artifact/KnDN8tj8PWNe3YRAh1citH",
    "thumbnail_url": "https://ai8games.com/shots/infinite-werewolf-1280.webp",
    "genres": [
      "Strategy",
      "Casual"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "ja"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:48:05.467233+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "infinite-werewolf",
        "source_url": "https://ai8games.com/games/infinite-werewolf/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "e0287812-4dc4-415d-8a09-3e34425177d3",
    "title": "Skyhold",
    "description": "",
    "creator": "@0xbobaaa",
    "creator_url": null,
    "play_url": "https://skyhold.lol/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/skyhold.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:35:32.771482+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "skyhold",
        "source_url": "https://tryaigame.com/made-with/claude/#skyhold"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "e33f5c42-e136-4d6c-81d4-f7fbb36d6330",
    "title": "Starry Nightrider",
    "description": "",
    "creator": "Ebby Amir",
    "creator_url": "https://x.com/ebbyamir",
    "play_url": "https://starrynightrider.com/",
    "thumbnail_url": null,
    "genres": [
      "Art",
      "3D",
      "Casual"
    ],
    "models": [
      "Claude Fable 5.2",
      "Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:51:23.731993+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "starry-nightrider",
        "source_url": "https://tryaigame.com/made-with/claude/#starry-nightrider"
      },
      {
        "source": "AI8GAMES",
        "source_id": "starry-nightrider",
        "source_url": "https://ai8games.com/games/starry-nightrider/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "e5990fc9-dc90-4e09-81f8-df37941e1021",
    "title": "Çay Ocağı",
    "description": "",
    "creator": "FurkiOzkan",
    "creator_url": "https://x.com/Furkiozkann",
    "play_url": "https://furkiozknn.github.io/cay-ocagi",
    "thumbnail_url": "https://ai8games.com/shots/cay-ocagi-1280.webp",
    "genres": [
      "Simulation",
      "Casual",
      "3D"
    ],
    "models": [
      "Claude Sonnet 5.5"
    ],
    "languages": [
      "en",
      "tr"
    ],
    "embed_origins": [
      "https://furkiozknn.github.io"
    ],
    "checked_at": "2026-11-16T04:48:10.662432+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "cay-ocagi",
        "source_url": "https://ai8games.com/games/cay-ocagi/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Start game mở ngày 1, đồng hồ và các trạm pha trà; desktop/mobile trong lượt cơ sở."
  },
  {
    "id": "e8a02779-6afa-4824-836e-f1e94bbb1867",
    "title": "Tennis",
    "description": "",
    "creator": "Richard Davey",
    "creator_url": "https://x.com/photonstorm",
    "play_url": "https://tennis.sixfingerpunch.com/",
    "thumbnail_url": "https://ai8games.com/shots/tennis-1280.webp",
    "genres": [
      "Sports",
      "Arcade",
      "Retro"
    ],
    "models": [
      "Claude Fable 5.2",
      "Fable 5.2"
    ],
    "languages": [],
    "embed_origins": [
      "https://tennis.sixfingerpunch.com"
    ],
    "checked_at": "2026-11-16T04:49:22.429056+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "tennis-sixfingerpunch",
        "source_url": "https://tryaigame.com/made-with/claude/#tennis-sixfingerpunch"
      },
      {
        "source": "AI8GAMES",
        "source_id": "tennis",
        "source_url": "https://ai8games.com/games/tennis/"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Sân Pong, vợt và bảng điểm hiển thị; đã gửi ArrowUp; desktop/mobile."
  },
  {
    "id": "ebde4159-e90c-4fb2-8709-ee43b95ec354",
    "title": "Project Genie",
    "description": "",
    "creator": "@GoogleLabs",
    "creator_url": null,
    "play_url": "https://labs.google/projectgenie",
    "thumbnail_url": "https://tryaigame.com/assets/covers/project-genie.jpg",
    "genres": [],
    "models": [
      "Powered by Genie 3"
    ],
    "languages": [],
    "embed_origins": [
      "https://labs.google"
    ],
    "checked_at": "2026-11-16T04:35:47.604728+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "project-genie",
        "source_url": "https://tryaigame.com/made-with/gemini/#project-genie"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Trang sản phẩm Project Genie, chưa phải game chơi trực tiếp."
  },
  {
    "id": "ee868228-7c21-4e74-b55b-aa0476e4fdee",
    "title": "Sumiro",
    "description": "",
    "creator": "@xikhar",
    "creator_url": null,
    "play_url": "https://xikhar.github.io/sumiro/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/sumiro.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://xikhar.github.io"
    ],
    "checked_at": "2026-11-16T04:34:31.100459+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "sumiro",
        "source_url": "https://tryaigame.com/made-with/claude/#sumiro"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Ảnh gần trống/loading, chưa xác nhận gameplay."
  },
  {
    "id": "ef753f00-da5b-40c1-b099-b5a23d49a733",
    "title": "Impossible Journey",
    "description": "",
    "creator": "BefuddleBug",
    "creator_url": null,
    "play_url": "https://befuddlebug.itch.io/impossible-journey-machine",
    "thumbnail_url": "https://tryaigame.com/assets/covers/impossible-journey.jpg",
    "genres": [],
    "models": [
      "Claude Opus"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:35:05.691952+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "impossible-journey",
        "source_url": "https://tryaigame.com/made-with/claude/#impossible-journey"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "eff2748c-2708-45bf-be6f-2cdd526e868f",
    "title": "Pokémon Survivors",
    "description": "",
    "creator": "@pedrobarretto_",
    "creator_url": null,
    "play_url": "https://www.pokemonsurvivors.com/en/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/pokemon-survivors.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://www.pokemonsurvivors.com"
    ],
    "checked_at": "2026-11-16T04:24:55.999143+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "pokemon-survivors",
        "source_url": "https://tryaigame.com/made-with/claude/#pokemon-survivors"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Vẫn ở Press any key sau thao tác Enter."
  },
  {
    "id": "f361c660-7cdd-4853-b7d3-70e91c088193",
    "title": "尸潮 · 撤离防线",
    "description": "",
    "creator": "喵老弟",
    "creator_url": "https://x.com/MarkMFFF",
    "play_url": "https://deadwater-port-survival.ma1902056219.chatgpt.site/",
    "thumbnail_url": "https://ai8games.com/shots/deadwater-port-survival-1280.webp",
    "genres": [
      "Shooter",
      "3D",
      "Action"
    ],
    "models": [
      "GPT Codex"
    ],
    "languages": [
      "zh"
    ],
    "embed_origins": [
      "https://deadwater-port-survival.ma1902056219.chatgpt.site"
    ],
    "checked_at": "2026-11-16T04:48:16.045218+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "deadwater-port-survival",
        "source_url": "https://ai8games.com/games/deadwater-port-survival/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Desktop timeout; mobile còn tải."
  },
  {
    "id": "f3a476ba-1948-4eff-b978-8b9cabd8fccf",
    "title": "Frontline Zero",
    "description": "",
    "creator": "Hyun Seo (556 Games)",
    "creator_url": null,
    "play_url": "https://www.frontlinezero.com/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/frontline-zero.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:25:08.161028+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "frontline-zero",
        "source_url": "https://tryaigame.com/made-with/claude/#frontline-zero"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "f42cb4c3-ebdc-4f6a-ba7c-4deb10446fef",
    "title": "Tidewater",
    "description": "",
    "creator": "@dangreenheck",
    "creator_url": null,
    "play_url": "https://dgreenheck.github.io/tidewater/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/tidewater.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://dgreenheck.github.io"
    ],
    "checked_at": "2026-11-16T04:24:53.588998+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "tidewater",
        "source_url": "https://tryaigame.com/made-with/claude/#tidewater"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở tải reef/controls, chưa xác nhận gameplay."
  },
  {
    "id": "f5659fd1-eb04-492d-b586-4d8badcf8c53",
    "title": "Anomaly",
    "description": "",
    "creator": "zkMarek ⛛",
    "creator_url": "https://x.com/zkMarek",
    "play_url": "https://claude.ai/artifact/KzcgJiWGf4FTancdwHJ5Da",
    "thumbnail_url": "https://ai8games.com/shots/anomaly-1280.webp",
    "genres": [
      "Puzzle"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [],
    "checked_at": "2026-11-16T04:49:08.627518+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "anomaly",
        "source_url": "https://ai8games.com/games/anomaly/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "BLOCKED",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_FRAME_DENIED",
    "review_note": "Header nguồn chặn iframe: AI_GAME_FRAME_DENIED"
  },
  {
    "id": "f847470a-a0ec-43b1-bb59-c83fd55120fc",
    "title": "REMATCH",
    "description": "",
    "creator": "rallao",
    "creator_url": "https://x.com/rallao_",
    "play_url": "https://rematch.roxstar.app/",
    "thumbnail_url": "https://ai8games.com/shots/rematch-1280.webp",
    "genres": [
      "Sports",
      "Arcade"
    ],
    "models": [
      "Claude Fable 5.2"
    ],
    "languages": [
      "en"
    ],
    "embed_origins": [
      "https://rematch.roxstar.app"
    ],
    "checked_at": "2026-11-16T04:49:11.197194+00:00",
    "sources": [
      {
        "source": "AI8GAMES",
        "source_id": "rematch",
        "source_url": "https://ai8games.com/games/rematch/"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở màn giới thiệu/chọn race; chưa xác nhận gameplay."
  },
  {
    "id": "f87b68df-eac1-4122-8304-ee3f48cf3c81",
    "title": "Long Wind",
    "description": "",
    "creator": "jbang2004",
    "creator_url": null,
    "play_url": "https://jbang2004.github.io/long-wind/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/long-wind.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://jbang2004.github.io"
    ],
    "checked_at": "2026-11-16T04:24:32.979148+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "long-wind",
        "source_url": "https://tryaigame.com/made-with/claude/#long-wind"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở loading trong lượt kiểm tra."
  },
  {
    "id": "fad23072-163f-4dfe-beab-cae688c0ff5b",
    "title": "STORM RACE",
    "description": "",
    "creator": "@BubuStd",
    "creator_url": null,
    "play_url": "https://storm-race.vercel.app/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/storm-race.jpg",
    "genres": [],
    "models": [
      "GPT-6 Astra"
    ],
    "languages": [],
    "embed_origins": [
      "https://storm-race.vercel.app"
    ],
    "checked_at": "2026-11-16T04:24:07.707703+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "storm-race",
        "source_url": "https://tryaigame.com/made-with/gpt/#storm-race"
      }
    ],
    "visibility": "PUBLISHED",
    "embed_status": "VERIFIED",
    "access_status": "FREE",
    "check_reason": null,
    "review_note": "Start mở đường đua, xe và countdown/HUD; mobile đồng hồ chạy. Desktop click timeout sau khi màn chơi đã mở."
  },
  {
    "id": "febb8bd5-21fb-4512-b7e2-a281393417a8",
    "title": "Suikin",
    "description": "",
    "creator": "@KanaWorks_AI",
    "creator_url": null,
    "play_url": "https://suikin.tokyoaivisuals.club/",
    "thumbnail_url": "https://tryaigame.com/assets/covers/suikin.jpg",
    "genres": [],
    "models": [
      "Opus 5.5"
    ],
    "languages": [],
    "embed_origins": [
      "https://suikin.tokyoaivisuals.club"
    ],
    "checked_at": "2026-11-16T04:35:21.211324+00:00",
    "sources": [
      {
        "source": "TRYAIGAME",
        "source_id": "suikin",
        "source_url": "https://tryaigame.com/made-with/claude/#suikin"
      }
    ],
    "visibility": "DRAFT",
    "embed_status": "CANDIDATE",
    "access_status": "UNKNOWN",
    "check_reason": "AI_GAME_MANUAL_PLAY_REQUIRED",
    "review_note": "Dừng ở loading trong lượt kiểm tra."
  }
]$gavix_reviewed_catalog_20261116$::jsonb);
WITH inserted AS (
  INSERT INTO ai_games(id,title,description,creator,creator_url,play_url,thumbnail_url,
    genres,models,languages,access_status,embed_status,embed_origins,checked_at,visibility,check_reason)
  SELECT x.id,x.title,x.description,x.creator,x.creator_url,x.play_url,x.thumbnail_url,
    x.genres,x.models,x.languages,x.access_status,x.embed_status,x.embed_origins,x.checked_at,x.visibility,x.check_reason
  FROM gavix_reviewed_ai_seed s, jsonb_to_recordset(s.data) AS x(
    id uuid,title text,description text,creator text,creator_url text,play_url text,thumbnail_url text,
    genres text[],models text[],languages text[],embed_origins text[],checked_at timestamptz,sources jsonb,
    access_status text,embed_status text,visibility text,check_reason text,review_note text)
  ON CONFLICT DO NOTHING RETURNING id
)
INSERT INTO ai_game_audit(id,game_id,actor_id,action,note)
SELECT gen_random_uuid(),i.id,NULL,'CURATED_IMPORT',item->>'review_note'
FROM inserted i CROSS JOIN gavix_reviewed_ai_seed s CROSS JOIN LATERAL jsonb_array_elements(s.data) item
WHERE i.id=(item->>'id')::uuid;
INSERT INTO ai_game_sources(source,source_id,game_id,source_url)
SELECT src->>'source',src->>'source_id',g.id,src->>'source_url'
FROM gavix_reviewed_ai_seed seed, jsonb_array_elements(seed.data) item
JOIN ai_games g ON g.play_url=item->>'play_url',
LATERAL jsonb_array_elements(item->'sources') src
ON CONFLICT(source,source_id) DO NOTHING;
