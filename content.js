/* =====================================================================
   DINA'S PLACE — ALL YOUR TEXT AND LINKS LIVE HERE
   ---------------------------------------------------------------------
   You only need to edit this file to change what people read.
   • Change the text between the quotes "like this".
   • Keep the commas and the { } [ ] brackets exactly where they are.
   • Add a new item by copying one whole { ... }, block and pasting it
     right below it.
   • To write a link inside a sentence use:
       <a href="https://example.com" target="_blank" rel="noopener">words</a>
   • A link set to "#" shows up as "Coming soon" until you put a real one.

   MAP OF THIS FILE (search for the word in capitals to jump there)
     SETTINGS ......... your site address (siteUrl), seasonal editions (seasons), button messages (labels)
     CONTACT .......... form, socials, the note above the form
     LOFI / SHY ....... Lo-Fi app link, Shy Painting card
     XMAS ............. Christmas surprise (December 2026)
     NOW .............. chalkboard "what I'm up to"
     WELCOME .......... pop-up of the girl in the shop
     ABOUT ............ About me page
     PROJECTS ......... all your projects (links, covers, galleries)
     IDEAS ............ Ideas & notes
     FREEBIES ......... the goodies on the counter
     FAVORITES ........ shelves in the shop
     SHOP CORNER ...... text of the shop corner
     SKETCHBOOK ....... pictures on the easel
     CHEST ............ treasure chest
     BUCKET ........... bucket list + "next little goal"
   There is also a step-by-step guide in GUIDE.md.
   ===================================================================== */

window.SITE = {

  name: "Dina's Place",

  /* ---------- SETTINGS: your website address (project card "Dina's Place" and "Grab my button") ---------- */
  siteUrl: "",   // >>> AFTER VERCEL: put your address here, e.g. "https://dinasplace.vercel.app" — leave empty to use the address the visitor is on

  /* ---------- SETTINGS: seasonal editions (they switch on and off by themselves, by the visitor's date) ---------- */
  seasons: [
    // Dates: "MM-DD" = every year, "YYYY-MM-DD" = only that year. Both the first and the last day are included.
    { id: "xmas", name: "Christmas", from: "12-01", to: "12-31" }                 // >>> change the dates to start earlier or end later
  ],

  /* ---------- SETTINGS: button messages (change the words here, nowhere else) ---------- */
  labels: {
    visit:       "Visit",              // button on every project card
    soon:        "soon",               // added after a button whose link is still "#"  ->  "Visit · soon"
    peekInside:  "Peek inside",        // project with a video
    screenshots: "Screenshots",        // project with only pictures
    open:        "Open",               // small button under each picture in the sketchbook
    download:    "Download",           // button on every freebie
    openIt:      "Open it (new tab)",  // The Shy Painting card
    mailbox:     "Open the mailbox"    // shop corner -> opens the contact form
  },

  /* ---------- CONTACT (mailbox in the yard) ---------- */
  email: "",                                         // optional: leave empty to keep your address hidden (the form below does the job)
  contactForm: "https://formspree.io/f/myejwbaa",    // Formspree form: messages arrive in your inbox
  socials: [
    { id: "facebook",  label: "Facebook",  url: "https://www.facebook.com/profile.php?id=61597766061377" },
    { id: "instagram", label: "Instagram", url: "https://www.instagram.com/dinasplaceandwork/" },
    { id: "tiktok",    label: "TikTok",    url: "https://www.tiktok.com/@dinasplaceandwork" },
    { id: "youtube",   label: "YouTube",   url: "https://www.youtube.com/channel/UCDEa8QF3Y_PoSD5KlcKSZEw" },
    { id: "tumblr",    label: "Tumblr",    url: "https://www.tumblr.com/blog/dinasplaceandwork" },
    { id: "pinterest", label: "Pinterest", url: "https://gr.pinterest.com/dinasplaceandwork/" },
    { id: "kofi",      label: "Ko-fi",     url: "https://ko-fi.com/dinasplaceandwork" }
  ],
  contactNote: "Say hi, ask a question, or tell me about a collaboration idea. I read every letter!",

  /* ---------- LOFI app (the girl in the yard) ---------- */
  lofiApp: "https://lofi-bonsai.vercel.app/",      // <- link to your Lo-Fi app

  /* ---------- SHY painting card on the easel in the attic ---------- */
  shyPainting: {
    title: "The Shy Painting",
    subtitle: "Interactive generative art",
    desc: "A poetic artwork that paints itself stroke by stroke, but only while you stay completely still. Move your mouse or touch the screen and it hides behind a veil. 20+ scenes, weather moods, soundscapes, and you can even paint your own photos.",
    url: "https://shy-painting.vercel.app/"
  },

  /* ---------- XMAS: Christmas surprise (shows on the chalkboard and in the intro, all December 2026) ---------- */
  xmas: {
    title: "Merry Little Christmas",
    text: "A tiny Christmas corner I made for you: an advent calendar with a door a day, a card maker, little games, phone wallpapers and a cozy snowy screensaver. Stay a while!",
    button: "Open the surprise 🎁",
    url: "https://merry-little-christmas-sage.vercel.app/"
  },

  /* ---------- NOW: chalkboard in the yard ---------- */
  now: {
    updated: "December 2026",
    items: [
      "Decorating the cottage for Christmas 🎄",
      "Building my cozy cottage portfolio",
      "Listening to lo-fi while I code",
      "Learning something new every week"
    ]
  },

  /* ---------- WELCOME (girl in the shop, pop-up) ---------- */
  welcome: "Welcome to my little shop! Have a look around, grab a free goodie from the counter, or climb the stairs to see what I'm working on.",

  /* ---------- ABOUT Me page ---------- */
  about: {
    greeting: "Hi, I'm Dina!",
    paragraphs: [
      "I'm a self-taught web developer, digital creator, and storyteller with a love for creativity in all its forms. I enjoy blending technology, art, and imagination to create unique digital experiences, playful visuals, and cozy little corners of the internet.",
      "My journey combines web development, graphic design, illustration, animation, and audio production. I'm always exploring new tools, experimenting with creative coding, and finding fun ways to bring ideas and stories to life — one little project at a time."
    ],
    sections: [
      {
        title: "My approach to the web",
        paragraphs: [
          "I love building lightweight, accessible, browser-based tools that are simple to use and easy to share. I enjoy exploring the possibilities of HTML, CSS, and JavaScript, creating projects that can run locally or be accessed online without unnecessary installations.",
          "From small everyday utilities to progressive web apps, I believe technology should feel approachable, practical, and accessible."
        ],
        quote: "I love creating both useful little tools and playful digital experiences — because the web can be practical and magical at the same time."
      }
    ],
    tour: {
      title: "A little tour of Dina's Place",
      text: "A short video with some lo-fi music, to show you around the cottage and my work. Press play and turn the sound on!",
      video: "media/dinas-place-tour.mp4",
      poster: "images/dinas-place-tour.webp"
    },
    toolsTitle: "Things I love & tools I use",
    tools: [
      "HTML & CSS", "JavaScript", "WordPress & Blogger", "Creative coding", "UI/UX & web design",
      "Digital illustration", "Animation & GIFs", "AI-assisted creativity", "Audio & video editing",
      "Storytelling & voice acting", "Lo-fi music", "Cozy aesthetics", "Sunflowers & little details"
    ],
    findTitle: "Find me around the web"          // the buttons come from "socials" above
  },

  /* ---------- PROJECTS (computer in the attic + Projects page) ---------- */
  projects: [
    {
      title: "Dina's Place",
      desc: "This interactive 2D cottage portfolio, with a day/night attic, hand-drawn scenes and a few cozy surprises.",
      image: "images/yard-default.webp",
      gallery: { images: ["images/dinas-place-tour.webp"], videos: [{ src: "media/dinas-place-tour.mp4", sound: true }] },   // sound: true = keeps its lo-fi music
      live: "https://dinasplace.vercel.app/"                               // "self" = this website's own address, opens in a new tab. >>> AFTER VERCEL: nothing to change here, just fill in siteUrl (it works even without)
    },
    {
      title: "Merry Little Christmas",
      desc: "A cozy Christmas site with a daily advent calendar, a card maker, tiny games, phone wallpapers and a gingerbread-house screensaver. Everything installs on your phone and plays offline.",
      image: "images/projects/merry-christmas-1.webp",
      gallery: { images: ["images/projects/merry-christmas-1.webp", "images/projects/merry-christmas-2.webp"], videos: [] },
      live: "https://merry-little-christmas-sage.vercel.app/"
    },
    {
      title: "Cozy Lo-Fi Music App",
      kind: "App",
      desc: "A cozy, offline lofi companion: a looping room video, your own music, a soft day/night tint and a few kind words now and then. Runs as a Progressive Web App — install it on your phone, tablet or desktop and it works with no internet.",
      image: "images/projects/lofi-bonsai-1.webp",
      gallery: { images: ["images/projects/lofi-bonsai-1.webp", "images/projects/lofi-bonsai-2.webp", "images/projects/lofi-bonsai-3.webp"], videos: [] },
      live: "https://lofi-bonsai.vercel.app/"
    },
    {
      title: "The Shy Painting",
      kind: "Art",
      desc: "A painting that paints itself, stroke by stroke, but only while you stay still. Move the mouse or touch the screen and it hides behind a soft veil until you hold still again.",
      image: "images/projects/shy-painting-7.webp",           // cover: the finished beach
      gallery: { images: ["images/projects/shy-painting-1.webp", "images/projects/shy-painting-2.webp", "images/projects/shy-painting-3.webp", "images/projects/shy-painting-4.webp", "images/projects/shy-painting-5.webp", "images/projects/shy-painting-6.webp", "images/projects/shy-painting-7.webp"], videos: [] },   // in the order they were painted
      live: "https://shy-painting.vercel.app/"
    },
    {
      title: "Croax",
      kind: "Tool",
      desc: "75+ everyday tools for PDFs, images, text and code, plus little calculators and relaxing toys, all running 100% in your browser. No uploads, no tracking, and most of them work offline.",
      image: "images/projects/croax-1.webp",
      gallery: { images: ["images/projects/croax-1.webp", "images/projects/croax-2.webp", "images/projects/croax-3.webp"], videos: ["media/croax.mp4"] },
      live: "https://croax.vercel.app/"
    },
    {
      title: "Memoself",
      kind: "Planner",
      desc: "A gentle planner for tasks, notes, alarms and a calendar, with a little companion named Foni whose mood reflects how busy your day is.",
      image: "images/projects/memoself-1.webp",
      gallery: { images: ["images/projects/memoself-1.webp", "images/projects/memoself-2.webp", "images/projects/memoself-3.webp"], videos: [] },
      live: "https://memoself-plum.vercel.app/"
    },
    {
      title: "Funiqnumb",
      kind: "Game",
      desc: "A Sudoku-style puzzle game with jigsaw grids, letters and emoji. Installable and playable offline.",
      image: "images/projects/funiqnumb-1.webp",
      gallery: { images: ["images/projects/funiqnumb-1.webp", "images/projects/funiqnumb-2.webp", "images/projects/funiqnumb-3.webp"], videos: [] },
      live: "https://funiqnumb.vercel.app/"
    },
    {
      title: "Cozy Den Cards",
      kind: "Game",
      desc: "A relaxing Klondike solitaire with a daily challenge, hints and a cozy look. Free to play and works offline.",
      image: "images/projects/cozy-den-cards-1.webp",
      gallery: { images: ["images/projects/cozy-den-cards-1.webp", "images/projects/cozy-den-cards-2.webp"], videos: ["media/cozy-den-cards.mp4"] },
      live: "https://cozy-den-cards.vercel.app/"
    },
    {
      title: "Horizon Pop",
      kind: "Game",
      desc: "A bubble shooter with 60 levels, a fresh puzzle every day and a free-play mode where you pick the rules, set against gently moving sceneries.",
      image: "images/projects/horizon-pop-1.webp",
      gallery: { images: ["images/projects/horizon-pop-1.webp", "images/projects/horizon-pop-2.webp", "images/projects/horizon-pop-3.webp", "images/projects/horizon-pop-4.webp"], videos: ["media/horizon-pop.mp4"] },
      live: "https://horizon-pop.vercel.app/"
    },
    {
      title: "Trixelock",
      kind: "Game",
      desc: "A color slide puzzle: swipe each brick toward the exit gate of its color. Ice, keys and a new layout in every level.",
      image: "images/projects/trixelock-1.webp",
      gallery: { images: ["images/projects/trixelock-1.webp", "images/projects/trixelock-2.webp"], videos: ["media/trixelock.mp4"] },
      live: "https://trixelock.vercel.app/"
    },
    {
      title: "Cafe Match",
      kind: "Game",
      desc: "A cozy match-3 and merge game set in a café. Match three or more, or make a 2×2 square to win a gift.",
      image: "images/projects/cafe-match-1.webp",
      gallery: { images: ["images/projects/cafe-match-1.webp", "images/projects/cafe-match-2.webp"], videos: ["media/cafe-match.mp4"] },
      live: "https://cafe-match-three.vercel.app/"
    },
    {
      title: "Hushreef",
      kind: "Game",
      desc: "A cozy idle aquarium: feed your fish, watch them grow, open booster packs and collect new species for your reef.",
      image: "images/projects/hushreef-1.webp",
      gallery: { images: ["images/projects/hushreef-1.webp", "images/projects/hushreef-2.webp", "images/projects/hushreef-3.webp"], videos: ["media/hushreef.mp4"] },
      live: "https://hushreef.vercel.app/"
    },
    {
      title: "Pourfect",
      kind: "Game",
      desc: "A water sort puzzle: pour the colors from tube to tube until each tube holds just one. Levels, undo and extra tubes included.",
      image: "images/projects/pourfect-1.webp",
      gallery: { images: ["images/projects/pourfect-1.webp", "images/projects/pourfect-2.webp", "images/projects/pourfect-3.webp", "images/projects/pourfect-4.webp"], videos: ["media/pourfect.mp4"] },
      live: "https://pourfect-murex.vercel.app/"
    },
    {
      title: "BoardyPost",
      kind: "Tool",
      desc: "A soft, whiteboard-style canvas for your ideas: cards, boxes, lists, shapes, images and freehand drawing, with a notes history and a day/night mode.",
      image: "images/projects/boardypost-1.webp",
      gallery: { images: ["images/projects/boardypost-1.webp", "images/projects/boardypost-2.webp"], videos: ["media/boardypost.mp4"] },
      live: "https://boardypost.vercel.app/"
    },
    {
      title: "Hanami",
      kind: "Game",
      desc: "A calm tile-matching puzzle with flower tiles and dreamy themed levels, starting in a Spring Meadow.",
      image: "images/projects/hanami-1.webp",
      gallery: { images: ["images/projects/hanami-1.webp", "images/projects/hanami-2.webp"], videos: ["media/hanami.mp4"] },
      live: "https://hanami-puce.vercel.app/"
    },
    {
      title: "Daily Focus & Hydration Planner",
      kind: "Planner",
      desc: "A personal planner that brings together a Pomodoro timer, a monthly calendar, hydration tracking, daily tasks and handwritten notes.",
      image: "images/projects/daily-focus-1.webp",
      gallery: { images: ["images/projects/daily-focus-1.webp", "images/projects/daily-focus-2.webp", "images/projects/daily-focus-3.webp", "images/projects/daily-focus-4.webp", "images/projects/daily-focus-5.webp"], videos: [] },
      live: "https://daily-focus-hydration-planner.vercel.app/"
    },
    {
      title: "Sweet Swap",
      kind: "Game",
      desc: "A sweet candy match-3 game with levels, missions and a colorful candy-land world.",
      image: "images/projects/sweet-swap-1.webp",
      gallery: { images: ["images/projects/sweet-swap-1.webp", "images/projects/sweet-swap-2.webp", "images/projects/sweet-swap-3.webp", "images/projects/sweet-swap-4.webp", "images/projects/sweet-swap-5.webp"], videos: ["media/sweet-swap.mp4"] },
      live: "https://sweet-swap-tau.vercel.app/"
    },
    {
      title: "Suika",
      kind: "Game",
      desc: "A cute animal-merging puzzle: drop matching animals so they merge into bigger ones, across three worlds: Ocean, Forest and Arctic.",
      image: "images/projects/suika-1.webp",
      gallery: { images: ["images/projects/suika-1.webp", "images/projects/suika-2.webp", "images/projects/suika-3.webp", "images/projects/suika-4.webp", "images/projects/suika-5.webp", "images/projects/suika-6.webp"], videos: ["media/suika.mp4"] },
      live: "https://suika-nine.vercel.app/"
    },
    {
      title: "Chestnut Stand",
      kind: "Game",
      desc: "A cozy street-stand game: roast chestnuts and corn, serve your customers and earn coins to grow your stand through the seasons.",
      image: "images/projects/chestnut-stand-1.webp",
      gallery: { images: ["images/projects/chestnut-stand-1.webp", "images/projects/chestnut-stand-2.webp", "images/projects/chestnut-stand-3.webp", "images/projects/chestnut-stand-4.webp", "images/projects/chestnut-stand-5.webp", "images/projects/chestnut-stand-6.webp", "images/projects/chestnut-stand-7.webp", "images/projects/chestnut-stand-8.webp", "images/projects/chestnut-stand-9.webp", "images/projects/chestnut-stand-10.webp"], videos: ["media/chestnut-stand-1.mp4", "media/chestnut-stand-2.mp4"] },
      live: "https://chestnut-stand.vercel.app/"
    }
  ],

  /* ---------- IDEAS & Notes page (bottom-left window in the yard) ---------- */
  ideas: [
    {
      date: "November 2026",
      tag: "Dev log",
      title: "How I built my interactive cottage portfolio",
      text: "A little digital cottage, built with code and lots of imagination! I wanted to create a portfolio that feels more like stepping into a cozy little world than browsing a traditional website. From choosing warm colors and playful details to experimenting with CSS and interactive elements, every corner was designed to reflect my creative side. A small project filled with curiosity, pixels, and a little bit of magic."
    },
    {
      date: "October 2026",
      tag: "Inspiration",
      title: "Why the indie web feels like home",
      text: "There's something special about the indie web. Personal websites feel like little digital homes where creativity has no rules and everyone can express themselves freely. I love the idea of making the internet feel more personal again — less polished perfection, more personality, playful experiments, handmade details, and happy little discoveries. After all, the web should be a place to explore, create, and have fun!"
    }
  ],

  /* ---------- FREEBIES (counter in the shop) ---------- */
  freebies: [
    { title: "Sunflower wallpapers", desc: "Five desktop wallpapers and one for your phone.",        url: "https://sunflower-wallpaper.vercel.app/" },
    { title: "Sunflower cursors",    desc: "A sunflower arrow and a pointing hand, 32 px.",          url: "https://pixel-cursors.vercel.app/" },
    { title: "Mini zine",            desc: "5 Little Rituals to Romanticize Your Everyday. Read it or print and fold it.", url: "https://mini-zine-gold.vercel.app/" }
  ],

  /* ---------- FAVORITES & Inspiration (shelves in the shop) ---------- */
  favorites: [
    {
      category: "Indie web inspiration",
      items: [
        { name: "Cozy personal websites", why: "Charming little corners of the internet filled with personality, nostalgic aesthetics, playful details, and handmade touches. I love websites that feel like stepping into someone's creative world." },
        { name: "Digital nostalgia",      why: "Pixel art, retro graphics, tiny animations, soft colors, and the magic of the early web." },
        { name: "Creative storytelling",  why: "Illustrated worlds, charming characters, cozy atmospheres, and stories that spark imagination." }
      ]
    },
    {
      category: "Tools I love",
      items: [
        { name: "HTML, CSS & JavaScript",    why: "Bringing ideas to life, one line at a time." },
        { name: "WordPress & Blogger",       why: "Building and sharing digital spaces." },
        { name: "GitHub",                    why: "Experimenting, learning, and keeping projects alive." },
        { name: "Generative AI tools",       why: "Exploring new creative possibilities." },
        { name: "Audio & video editing tools", why: "Giving stories their own sound and atmosphere." },
        { name: "Creative coding",           why: "Because code can be art, too!" }
      ]
    }
  ],

  /* ---------- SHOP CORNER (coming soon) ---------- */
  shopNote: "This corner is being set up slowly. Soon you'll find prints, stickers, digital goodies and collaborations here.",

  /* ---------- SKETCHBOOK (easel in the attic) ---------- */
  sketches: [        // one picture from each project, with a link to it
    { src: "images/yard-default.webp", caption: "Dina's Place", url: "https://dinasplace.vercel.app/" },
    { src: "images/projects/merry-christmas-1.webp", caption: "Merry Little Christmas", url: "https://merry-little-christmas-sage.vercel.app/" },
    { src: "images/projects/lofi-bonsai-1.webp", caption: "Cozy Lo-Fi Music App", url: "https://lofi-bonsai.vercel.app/" },
    { src: "images/projects/shy-painting-7.webp", caption: "The Shy Painting", url: "https://shy-painting.vercel.app/" },
    { src: "images/projects/croax-1.webp", caption: "Croax", url: "https://croax.vercel.app/" },
    { src: "images/projects/memoself-1.webp", caption: "Memoself", url: "https://memoself-plum.vercel.app/" },
    { src: "images/projects/funiqnumb-1.webp", caption: "Funiqnumb", url: "https://funiqnumb.vercel.app/" },
    { src: "images/projects/cozy-den-cards-1.webp", caption: "Cozy Den Cards", url: "https://cozy-den-cards.vercel.app/" },
    { src: "images/projects/horizon-pop-1.webp", caption: "Horizon Pop", url: "https://horizon-pop.vercel.app/" },
    { src: "images/projects/trixelock-1.webp", caption: "Trixelock", url: "https://trixelock.vercel.app/" },
    { src: "images/projects/cafe-match-1.webp", caption: "Cafe Match", url: "https://cafe-match-three.vercel.app/" },
    { src: "images/projects/hushreef-1.webp", caption: "Hushreef", url: "https://hushreef.vercel.app/" },
    { src: "images/projects/pourfect-1.webp", caption: "Pourfect", url: "https://pourfect-murex.vercel.app/" },
    { src: "images/projects/boardypost-1.webp", caption: "BoardyPost", url: "https://boardypost.vercel.app/" },
    { src: "images/projects/hanami-1.webp", caption: "Hanami", url: "https://hanami-puce.vercel.app/" },
    { src: "images/projects/daily-focus-1.webp", caption: "Daily Focus & Hydration Planner", url: "https://daily-focus-hydration-planner.vercel.app/" },
    { src: "images/projects/sweet-swap-1.webp", caption: "Sweet Swap", url: "https://sweet-swap-tau.vercel.app/" },
    { src: "images/projects/suika-1.webp", caption: "Suika", url: "https://suika-nine.vercel.app/" },
    { src: "images/projects/chestnut-stand-1.webp", caption: "Chestnut Stand", url: "https://chestnut-stand.vercel.app/" }
  ],

  /* ---------- CHEST: treasure chest (in the attic) ---------- */
  chest: {
    intro: "My treasure chest! Old things I keep safe, and a few secrets that are still locked.",
    items: [
      { icon: "📦", title: "The Archive",    desc: "Old projects, early experiments and things I almost forgot.", locked: false, url: "#" },
      { icon: "🗝️", title: "Secret idea #1", desc: "Shhh… I'm still working on this one.",                       locked: true,  hint: "Unlocks when it's ready" },
      { icon: "💌", title: "Collab vault",   desc: "Behind-the-scenes of my collaborations.",                    locked: true,  hint: "Unlocks with my first collaboration" },
      { icon: "🎁", title: "Surprise",       desc: "Something small and sparkly.",                               locked: true,  hint: "Come back later…" }
    ]
  },

  /* ---------- BUCKET list (globe in the attic) ---------- */
  bucket: [
    { done: true,  text: "Build my own cozy website" },
    { done: true,  text: "Release my first app to the world" },
    { done: false, text: "Add a shop to the cottage" }
  ],
  bucketGoal: {
    title: "My next little goal 🌻",
    text: "To keep exploring the creative side of the web — building whimsical digital worlds, bringing original characters to life, and creating useful little tools that make everyday things easier. I want to keep experimenting, learning, and blending design, code, and imagination into projects that are both meaningful and fun."
  }
};
