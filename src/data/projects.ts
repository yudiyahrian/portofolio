import { Project } from "@/types";

export const projects: Project[] = [
  {
    id: "13",
    slug: "spart",
    title: "Spart — Workshop Management System",
    tagline: "Invoices, Stock & Service Reminders for Repair Workshops",
    description:
      "A management system for vehicle repair workshops: customers, vehicles, invoices, spare-part stock, WhatsApp reminders and profit reports in one app. Built with Next.js, TypeScript and MySQL.",
    longDescription: `Spart is a management system for vehicle repair workshops. It keeps the daily work in one place: customers and their vehicles, invoices, spare-part stock, service reminders and reports.

Creating an invoice takes the parts out of stock and adds the visit to the vehicle's service history. An invoice can be paid in full, with a down payment, or through an online payment link from Xendit, and it can be saved as a PDF. When a part reaches its minimum stock, the app shows a warning.

Service reminders open WhatsApp with the message already written, for example when an oil change is due or an invoice is still unpaid. The reports show revenue, profit and margin for the last 7, 30 or 90 days, and can be downloaded as an Excel file.

The interface is in Indonesian, adapts to phones and desktops, and has a light and a dark theme.`,
    image: "/images/spart/thumbnail_spart.webp",
    images: [
      "/images/spart/ss1.webp",
      "/images/spart/ss2.webp",
      "/images/spart/ss3.webp",
      "/images/spart/ss4.webp",
      "/images/spart/ss5.webp",
      "/images/spart/ss6.webp",
    ],
    tech: [
      "Next.js",
      "TypeScript",
      "MySQL",
      "Drizzle ORM",
      "Better Auth",
      "Tailwind CSS",
      "Recharts",
      "Xendit",
      "Docker",
    ],
    category: "fullstack",
    featured: true,
    status: "completed",
    year: 2026,
    achievements: [
      "Every invoice updates the stock and the vehicle's service history",
      "WhatsApp reminders, PDF invoices and Excel reports",
      "Online payment links through Xendit",
    ],
    challenges:
      "Keeping invoices, stock and service history correct together. One saved invoice changes several tables, and a failure halfway would leave the stock wrong.",
    solution:
      "Wrapped the invoice, its items, the stock changes and the vehicle's last service date in a single database transaction, so either everything is saved or nothing is. Every sale is also logged with the stock before and after it.",
  },
  {
    id: "19",
    slug: "dimeboard",
    title: "Dimeboard — One Million Pixels for Sale",
    tagline: "Ten Pixels for Every Coin You Win in the Arcade",
    description:
      "One board with a million pixels for everybody. Draw something, buy the pixels it is made of with the coins you win in the arcade, and repaint them for free. Built with React, WebGL and Cloudflare Workers.",
    longDescription: `Dimeboard is one board of 1,000 by 1,000 pixels for everybody. Draw right on the board, write a text or drop a picture on it, and buy the pixels it is made of. Whoever is there sees your drawing as soon as you have bought it. The pixels stay yours: you can repaint them as often as you like, and you need no account for it.

You pay with the coins that you win in the arcade of this website, and one coin buys ten pixels. Every new visitor starts with three. It is a game, and nobody pays real money.

The board is a server of its own on Cloudflare, and this website shows it as one of its pages. That is why it can see the coins, which only lie in your browser. Changes travel straight from the server to everybody who is looking, and the owner can take bad drawings down.

The graphics chip draws the whole board at once with a small WebGL program. From close up, every pixel is a round peg in a hole. From far away, the pegs become a picture.`,
    image: "/images/dimeboard/thumbnail_dimeboard.webp",
    images: [
      "/images/dimeboard/ss1.webp",
      "/images/dimeboard/ss2.webp",
      "/images/dimeboard/ss3.webp",
      "/images/dimeboard/ss4.webp",
    ],
    tech: ["React JS", "TypeScript", "WebGL", "Cloudflare Workers", "SQLite", "WebSockets"],
    category: "fullstack",
    github: "https://github.com/yudiyahrian/dimeboard",
    demo: "/dimeboard",
    demoLabel: "Live board",
    featured: true,
    status: "completed",
    year: 2026,
    achievements: [
      "Two people can never buy the same pixel",
      "Everybody who is looking sees a new drawing at once, without reloading",
      "88 automatic tests for the server and the page",
    ],
    challenges:
      "Two people can want the same pixels at the same moment. And the coins are only written down in the visitor's browser, so somebody clever can simply make some up.",
    solution:
      "Sent all orders through one place, one after another, so the second person learns right away which pixels are gone. Made-up coins look like real ones, so the server keeps its own count: one person can spend 100 coins a day, and one internet connection 300.",
  },
  {
    id: "20",
    slug: "arcade",
    title: "Arcade — Nine Browser Games",
    tagline: "Win Coins, Grab Plushies, Buy Snacks",
    description:
      "An arcade hall for the browser with nine small games, from a samurai duel to a brick breaker. Seven of them pay coins, and the other two take them for plushies and snacks, which are my projects and skills. Built with Next.js, TypeScript and Canvas, without a game engine.",
    longDescription: `The arcade of this website is a hall with nine machines. Seven of them pay coins: a samurai duel, Ultimate Tic-Tac-Toe, a brick breaker, a typing game, bugs to squash, a memory game and a quiz. The claw machine and the vending machine take them. What you win there is my work: every plushie is a project, and every snack is a skill.

There is no game engine in it. The rules of every game are plain TypeScript that knows nothing about the screen, so the automatic tests can play whole games in a moment, without a browser. React shows the boards, cards and buttons, and three of the games draw on a canvas. The plushies in the claw machine are soft balls that push each other, roll and fall.

Every game works with a keyboard and on a phone, also when the phone is held sideways. The 8-bit sounds are off until you turn them on, and visitors who don't like animations get calmer machines.

You need no account. Your coins and prizes are only written down in your own browser, and Dimeboard takes the same coins.`,
    image: "/images/arcade-hall/thumbnail_arcade.webp",
    images: [
      "/images/arcade-hall/ss1.webp",
      "/images/arcade-hall/ss2.webp",
      "/images/arcade-hall/ss3.webp",
      "/images/arcade-hall/ss4.webp",
    ],
    tech: ["Next.js", "React JS", "TypeScript", "Tailwind CSS", "Canvas", "Web Audio"],
    category: "web",
    github: "https://github.com/yudiyahrian/arcade",
    demo: "/arcade",
    demoLabel: "Play now",
    featured: false,
    status: "completed",
    year: 2026,
    achievements: [
      "Nine games that share one purse of coins, one set of sounds and two shelves of prizes",
      "104 automatic tests play the rules of all games without a browser",
      "No account and no download: a new visitor gets three coins and can start at once",
    ],
    challenges:
      "A game that is too hard scares visitors away, and one that is too easy is boring. But I know my own games too well to feel the difference, and I can't play a thousand rounds after every change.",
    solution:
      "Let the computer play them. Simulated players that are as slow and inexact as a beginner or a casual player fight the samurai and break the bricks thousands of times in a few seconds. I change one number, look at how often each of them wins, and repeat that until it is right.",
  },
  {
    id: "14",
    slug: "mergeboard",
    title: "Mergeboard — Multiplayer Whiteboard",
    tagline: "Draw Together, Even Offline",
    description:
      "A shared whiteboard with live pointers that keeps working without internet. When the connection is back, everybody's changes merge by themselves. Built with Flutter and a Rust core that runs as WebAssembly.",
    longDescription: `Mergeboard is a whiteboard for several people at once: a pen, sticky notes, boxes, circles and arrows, with a live pointer for everybody in the room. The address of a room is its invitation, so there are no accounts.

It also works offline. Every change happens on your own board first and reaches the others as soon as there is a network again. If one person moves a note while another one colors it, both changes stay. If both write in it, both texts stay.

The live demo puts two people side by side on one page, and the zipper between them is the network. Open it, change something on both sides, and close it again. Or press "Show me" and watch. Real rooms run on a small Rust server that is part of the repository.

The merging is written in Rust without any library. The app, the server and the tests all use the same code.`,
    image: "/images/mergeboard/thumbnail_mergeboard.webp",
    images: [
      "/images/mergeboard/ss1.webp",
      "/images/mergeboard/ss2.webp",
      "/images/mergeboard/ss3.webp",
      "/images/mergeboard/ss4.webp",
    ],
    tech: ["Flutter", "Dart", "Rust", "WebAssembly", "CRDT", "WebSockets", "axum"],
    category: "fullstack",
    github: "https://github.com/yudiyahrian/mergeboard",
    demo: "/demos/mergeboard",
    featured: false,
    status: "completed",
    year: 2026,
    achievements: [
      "Offline changes merge by themselves, even inside the same text",
      "Live pointers show where everybody is and what they hold",
      "In 400 random test runs, up to five people always ended up with the same board",
    ],
    challenges:
      "Two people change the same note while both are offline. Nobody can ask the other one, their clocks do not agree, and in the end both have to see the same board.",
    solution:
      "Used a CRDT, a data structure that gives the same result in whatever order the changes arrive. Every property of a note remembers its newest change, and text is a tree of letters, so words that two people write at the same place end up next to each other.",
  },
  {
    id: "15",
    slug: "shader-loom",
    title: "Shader Loom — Visual Shader Editor",
    tagline: "Connect Nodes, Watch the Picture Change",
    description:
      "A visual editor for shaders, the small programs that draw on the graphics card. Connect nodes, drag a number, and the picture follows at once. A compiler written in Rust turns the graph into code.",
    longDescription: `Shader Loom is an editor for shaders, the small programs that run on the graphics card. Instead of writing code, you tie nodes together. There are 51 of them: they bend space, draw shapes, make textures, do math and mix colors. Every node shows its own result, live.

Behind it is a small compiler. It turns the graph into a list of simple instructions, removes everything that is not needed, and writes code that a person can read. The batik pattern, for example, goes from 62 instructions to 48. The code can be copied to Shadertoy.

Creations are shared as a link. The whole graph is in the address, so there is no account and no server. Seven patterns are ready to start from, among them batik kawung, silk and a sunset.`,
    image: "/images/shader-loom/thumbnail_shader-loom.webp",
    images: [
      "/images/shader-loom/ss1.webp",
      "/images/shader-loom/ss2.webp",
      "/images/shader-loom/ss3.webp",
      "/images/shader-loom/ss4.webp",
    ],
    tech: ["Rust", "egui", "WebAssembly", "WebGL", "GLSL"],
    category: "web",
    github: "https://github.com/yudiyahrian/shader-loom",
    demo: "/demos/shader-loom",
    featured: false,
    status: "completed",
    year: 2026,
    achievements: [
      "51 nodes, and every one shows its own live picture",
      "6,000 random graphs give the same colors before and after the optimizer",
      "A link holds the whole creation, without a server",
    ],
    challenges:
      "Every node shows a live picture, and the numbers change while somebody drags them. Building a new program for every node and every change would make the editor slow.",
    solution:
      "The numbers are sent along with every frame instead of being part of the program, so dragging never needs a new one. All the small pictures share one program that can stop after any node.",
  },
  {
    id: "16",
    slug: "stepwave",
    title: "Stepwave — Browser Music Studio",
    tagline: "Step Sequencer and Synth With Live Waveforms",
    description:
      "A small music studio in the browser. Seven instruments, all calculated and none recorded, play on strings that swing the way they sound. Built in Rust, with a sound engine that runs on its own thread.",
    longDescription: `Stepwave is a step sequencer and a synthesizer in one. Every track is a string with its notes threaded on it, and while the song plays, the string swings the way it sounds. Notes can be added, removed and shaped without stopping the music.

All seven instruments are calculated, not recorded. One of them is a saron, a metallophone from the Indonesian gamelan. Two of the six scales, slendro and pelog, come from the gamelan as well.

Four patterns can be chained into a song. The whole song fits into a link, and it can also be saved as a WAV file.`,
    image: "/images/stepwave/thumbnail_stepwave.webp",
    images: [
      "/images/stepwave/ss1.webp",
      "/images/stepwave/ss2.webp",
      "/images/stepwave/ss3.webp",
      "/images/stepwave/ss4.webp",
    ],
    tech: ["Rust", "egui", "WebAssembly", "Web Audio API"],
    category: "web",
    github: "https://github.com/yudiyahrian/stepwave",
    demo: "/demos/stepwave",
    featured: false,
    status: "completed",
    year: 2026,
    achievements: [
      "The beat is still exact after 200 bars, whatever the tempo",
      "The same sound in the browser and on a computer, sample by sample",
      "Songs can be shared as a link or saved as a WAV file",
    ],
    challenges:
      "Sound has to be ready every 3 milliseconds. If it is late only once, the speakers crackle, and a page is often busy with drawing.",
    solution:
      "The sound engine is a WebAssembly file of its own, only 90 kB, that runs on the browser's audio thread. It never waits for the page, and it asks for no memory while it plays.",
  },
  {
    id: "17",
    slug: "grainbox",
    title: "Grainbox — Physics Sandbox",
    tagline: "Pour Sand, Water, Fire and Lava",
    description:
      "A box full of grains that fall, flow, burn and blow up. Twelve materials react with each other, and tens of thousands of grains can move at once. Built in Rust, and it runs in the browser.",
    longDescription: `Grainbox is a box to play in. Pick a jar and pour: 12 materials fall, flow, burn and react with each other. Lava turns to stone in water, acid eats almost anything, seeds grow when they get wet, and gunpowder should be kept away from fire.

Nobody programmed the dunes, the puddles or the burning trees. The box is a grid, and in every step each grain looks at its neighbors and follows a few simple rules. Everything else comes from that.

There are five scenes to start from, among them a volcano, an hourglass and a garden. The box can be turned and flipped, and one button shows which parts of it are being calculated right now.`,
    image: "/images/grainbox/thumbnail_grainbox.webp",
    images: [
      "/images/grainbox/ss1.webp",
      "/images/grainbox/ss2.webp",
      "/images/grainbox/ss3.webp",
      "/images/grainbox/ss4.webp",
    ],
    tech: ["Rust", "egui", "WebAssembly"],
    category: "web",
    github: "https://github.com/yudiyahrian/grainbox",
    demo: "/demos/grainbox",
    featured: false,
    status: "completed",
    year: 2026,
    achievements: [
      "60,000 drops of running water take about 2 ms per step on one 2.1 GHz core",
      "A box that has come to rest needs almost no work",
      "Skipping work never changes the result, compared grain by grain in the tests",
    ],
    challenges:
      "Every grain has to look at its neighbors in every step. With tens of thousands of grains, most of that work is wasted, because many of them lie still.",
    solution:
      "Cut the grid into squares of 16 × 16 and let a square sleep while nothing moves in it. Chance comes from the step and the place instead of a running generator, so a sleeping square never changes what happens elsewhere.",
  },
  {
    id: "18",
    slug: "maze-race",
    title: "Maze Race — Algorithm Visualizer",
    tagline: "A*, Dijkstra and BFS, Side by Side",
    description:
      "Draw a maze and watch three search algorithms race through it. Every runner may check one tile per round, so the race is fair, and the result says what happened and why. Built in Rust, and it runs in the browser.",
    longDescription: `Maze Race shows how three famous search algorithms think. A*, Dijkstra and BFS run through the same maze side by side, and every runner may check one tile per round. Whoever wins had to look at the fewest tiles.

Walls, mud and water can be drawn with a mouse or a finger, and they change the race, because mud and water cost more to cross. After the race, all three routes are solved again for every tile that changes.

BFS finds the fewest steps, even straight through deep water. Dijkstra finds the cheapest route, but searches in all directions. A* finds a route that is just as cheap and often looks at far fewer tiles.`,
    image: "/images/maze-race/thumbnail_maze-race.webp",
    images: [
      "/images/maze-race/ss1.webp",
      "/images/maze-race/ss2.webp",
      "/images/maze-race/ss3.webp",
      "/images/maze-race/ss4.webp",
    ],
    tech: ["Rust", "egui", "WebAssembly"],
    category: "web",
    github: "https://github.com/yudiyahrian/maze-race",
    demo: "/demos/maze-race",
    featured: false,
    status: "completed",
    year: 2026,
    achievements: [
      "1,500 random mazes checked against a second, simple solver",
      "Every generated maze can be solved",
      "All three routes follow while you draw",
    ],
    challenges:
      "Three algorithms in three separate pieces of code are hard to compare. A difference could come from the code and not from the idea behind it.",
    solution:
      "Wrote one search with two rules: what a step costs, and how far it still is. BFS, Dijkstra and A* only differ in those two rules, so every difference on the screen comes from the algorithm.",
  },
  {
    id: "1",
    slug: "quilla",
    title: "Quilla — HR Management Platform",
    tagline: "Integrated Employee, Attendance & Payroll System",
    description:
      "An integrated web and mobile HR platform for managing employee data, attendance, and payroll from a single dashboard. Built with Next.js and Laravel at PT Light Code Digital.",
    longDescription: `Quilla is a full-featured HR management platform built for PT Light Code Digital, designed to replace fragmented spreadsheets and manual processes with a single integrated system.

The web application handles all core HR workflows: employee onboarding and profile management, daily attendance tracking with real-time status updates, and a complete payroll engine that calculates salaries, deductions, and tax components automatically.

The backend is powered by Laravel, exposing a clean REST API consumed by both the Next.js web frontend and a companion Flutter mobile application. This dual-client architecture allows HR managers to operate from their desktops while employees can clock in, view their schedules, and check payslips from their phones.

UI/UX was designed in Figma before implementation, ensuring a consistent visual language across both web and mobile surfaces.`,
    image: "/images/quilla/thumbnail_quilla.webp",
    images: [
      "/images/quilla/ss1.webp",
      "/images/quilla/ss2.webp",
      "/images/quilla/ss3.webp",
      "/images/quilla/ss4.webp",
      "/images/quilla/ss5.webp",
    ],
    tech: [
      "Next.js",
      "Laravel",
      "Flutter",
      "MySQL",
      "Tailwind CSS",
      "Figma",
      "REST API",
    ],
    category: "fullstack",
    featured: true,
    status: "completed",
    year: 2025,
    achievements: [
      "Unified employee data, attendance, and payroll into one platform",
      "Available as both a web app and a Flutter mobile app",
      "Designed end-to-end in Figma before implementation",
    ],
    challenges:
      "Keeping the Flutter mobile app and Next.js web app in perfect sync with a shared Laravel backend while maintaining a consistent UX across both platforms.",
    solution:
      "Designed a well-versioned REST API in Laravel and used shared data contracts between client apps. Managed state on mobile with a scalable BLoC pattern and used React Query on web for server-state synchronization.",
  },
  {
    id: "2",
    slug: "media-center",
    title: "Media Center",
    tagline: "Real-Time Remote Content Management System",
    description:
      "A web application enabling users to manage and broadcast digital content remotely in real time. Built with Next.js and Socket.io for PT Light Code Digital.",
    longDescription: `Media Center is a remote content management platform developed for PT Light Code Digital, enabling administrators to push, schedule, and monitor digital content across multiple screens from a central web dashboard.

The system uses Socket.io for bidirectional real-time communication, so content changes made on the admin dashboard are instantly reflected on connected display screens without requiring a page refresh. This makes it suitable for digital signage, media walls, and presentation systems.

The entire UI was first designed in Figma, then built with Next.js and Tailwind CSS. The real-time layer handles connection state management, reconnection logic, and message queuing to ensure reliable delivery even on unstable connections.`,
    image: "/images/media_center/thumbnail_mediacenter.webp",
    images: [
      "/images/media_center/ss1.webp",
      "/images/media_center/ss2.webp",
      "/images/media_center/ss3.webp",
      "/images/media_center/ss4.webp",
    ],
    tech: ["Next.js", "Socket.io", "TypeScript", "Tailwind CSS", "Figma"],
    category: "web",
    featured: true,
    status: "completed",
    year: 2025,
    achievements: [
      "Real-time content sync across all connected screens via WebSockets",
      "Designed full UI/UX in Figma before building",
      "Delivered within a 3-month timeline at PT Light Code Digital",
    ],
    challenges:
      "Ensuring reliable real-time delivery of content updates to clients simultaneously, with graceful handling of dropped connections.",
    solution:
      "Implemented Socket.io rooms to group displays by channel, added reconnection logic with exponential backoff, and built a message queue that replays missed updates on reconnect.",
  },
  {
    id: "3",
    slug: "audify",
    title: "Audify — Audit Management System",
    tagline: "Quality Audit, Quality Result",
    description:
      "An enterprise Audit Management System developed at PT Light Code Digital to make the audit process more organized, trackable, and results-driven.",
    longDescription: `Audify is an internal enterprise tool built for PT Light Code Digital under their motto "Quality Audit, Quality Result". The system centralizes the entire audit lifecycle — from audit planning and team assignment, through evidence collection, to findings reporting and resolution tracking.

The dashboard gives managers a bird's-eye view of all active audit projects, their statuses, and team assignments. Auditors get their own task queue showing what needs supervision, what needs guidance, and what they are personally responsible for auditing.

The project was built with Flutter for the frontend and Firebase for the backend. Role-based access control differentiates between Manager in Charge, Leader, and Team Member views, ensuring each user only sees what is relevant to their role.`,
    image: "/images/audify/thumbnail_audify.webp",
    images: [
      "/images/audify/proses.webp",
      "/images/audify/ss1.webp",
      "/images/audify/ss2.webp",
      "/images/audify/ss3.webp",
      "/images/audify/ss4.webp",
      "/images/audify/ss5.webp",
    ],
    tech: ["Dart", "Flutter", "Firebase", "Sqlite"],
    category: "fullstack",
    featured: true,
    status: "completed",
    year: 2025,
    achievements: [
      "Full audit lifecycle tracking from planning to resolution",
      "Unified dashboard showing all active projects and statuses",
    ],
    challenges:
      "Designing role-based access control complex enough to represent real audit hierarchies without making the UI confusing for end users.",
    solution:
      "Built a three-tier role system, so the app shows each user only the views that match their role: Manager in Charge, Leader, or Team Member.",
  },
  {
    id: "4",
    slug: "filenta",
    title: "Filenta — AI Document Management",
    tagline: "Structured, Fast, and Secure Digital Archive with AI",
    description:
      "An AI-integrated document management system that automates and enhances digital archive workflows, making document storage, retrieval, and tracking smarter and more efficient.",
    longDescription: `Filenta is a next-generation document management system developed to modernize the way organizations handle their digital archives. By integrating AI into the document pipeline, Filenta automates tasks that were previously manual and error-prone.

Key capabilities include intelligent document classification (automatically categorizing uploaded files), smart search that understands content rather than just filenames, and AI-assisted metadata tagging to improve discoverability.

The system was built with a focus on security and structure — documents are stored with a full version history, access logs, and permission management per folder and file. The UI presents a familiar file-explorer-style interface that keeps the power of AI accessible without overwhelming users.`,
    image: "/images/filenta/thumbnail_filenta.webp",
    images: [
      "/images/filenta/ss1.webp",
      "/images/filenta/ss2.webp",
      "/images/filenta/ss3.webp",
      "/images/filenta/ss4.webp",
      "/images/filenta/ss5.webp",
      "/images/filenta/ss6.webp",
      "/images/filenta/ss7.webp",
    ],
    tech: [
      "Flutter",
      "Pocketbase",
      "AI Integration",
      "Sqlite",
      "Go",
      "Python",
      "Ollama",
      "FastAPI",
    ],
    category: "ai",
    featured: true,
    status: "in-progress",
    year: 2025,
    achievements: [
      "AI-powered document classification and smart metadata tagging",
      "Full version history and audit log per document",
      "Role-based file and folder permission management",
    ],
    challenges:
      "Integrating AI document classification into a familiar, non-technical UX without adding friction to the upload and retrieval flow.",
    solution:
      "Built an async processing pipeline where AI classification runs in the background after upload, progressively enriching document metadata without blocking the user's workflow.",
  },
  {
    id: "5",
    slug: "breadit",
    title: "Breadit — Social Media Platform",
    tagline: "A Reddit-Inspired Community Web App",
    description:
      "A Reddit-style social media web application built with Next.js, Prisma, and MySQL. Full-stack implementation from Figma design through to database schema and API.",
    longDescription: `Breadit is a social media platform built as a school capstone project at SMK Taruna Bhakti, inspired by Reddit's community-driven model. Users can create posts, like and comment, and see a personalized home feed.

The entire project was solo-built: UI/UX designed in Figma, frontend built with Next.js 14 and Tailwind CSS, backend handled through Next.js API routes, and data persistence through Prisma ORM connected to a MySQL database.

Features include user authentication, post creation with rich text, nested comments, like system. The project was completed within a tight 2-month window as a student project.`,
    image: "/images/breadit/thumbnail_breadit.webp",
    images: [
      "/images/breadit/ss1.webp",
      "/images/breadit/ss2.webp",
      "/images/breadit/ss3.webp",
      "/images/breadit/ss4.webp",
      "/images/breadit/ss5.webp",
    ],
    tech: ["Next.js", "Tailwind CSS", "Prisma", "MySQL", "TypeScript", "Figma"],
    category: "fullstack",
    github: "https://github.com/yudiyahrian/project-ukk",
    featured: false,
    status: "completed",
    year: 2024,
    achievements: [
      "Full-stack solo project from Figma design to deployed product",
      "Community posts, nested comments, and voting system",
      "Built and shipped in under 2 months as a student project",
    ],
    challenges:
      "Implementing a performant nested comment tree that could scale without becoming unwieldy to query or render.",
    solution:
      "Used a recursive Prisma relation for comments with a depth limit of 3 levels, and client-side recursive rendering with memoization to prevent unnecessary re-renders.",
  },
  {
    id: "6",
    slug: "smoos",
    title: "SMOOS — School Monitoring System",
    tagline: "Mobile-First Student Payment & Attendance Tracker",
    description:
      "A mobile app-based school information system for monitoring student bill payments, enabling parent payments anywhere, and providing real-time attendance updates.",
    longDescription: `SMOOS (School Monitoring System) is a Flutter-based mobile application designed to bridge communication between schools and parents around two key concerns: payment tracking and student attendance.

The system has two interfaces — one for school administrators and one for parents. School staff can record attendance, issue bills, and send real-time notifications. Parents can view their child's attendance record, see outstanding bills, and make payments directly from the app from anywhere.

Firebase provides the real-time notification layer for instant parent alerts on attendance and payment reminders.`,
    image: "/images/smoos/thumbnail_smoos.webp",
    images: [
      "/images/smoos/ss1.webp",
      "/images/smoos/ss2.webp",
      "/images/smoos/ss3.webp",
    ],
    tech: ["Flutter", "Dart", "Firebase", "Midtrans"],
    category: "mobile",
    featured: false,
    status: "completed",
    year: 2024,
    achievements: [
      "Dual interface — separate flows for school staff and parents",
      "Real-time attendance notifications pushed to parents instantly",
    ],
    challenges: "Handling real time data for parent",
    solution: "Implemented real time with firebase firestore with caution",
  },
  {
    id: "7",
    slug: "e-starby",
    title: "E-Starby — Digital Library App",
    tagline: "A New Way to Reading",
    description:
      "A digital library mobile application built with Flutter and Firebase, enabling users to discover, organize, and read books across genres from their mobile device.",
    longDescription: `E-Starby (Starbook Library) is a Flutter-based digital library app developed at SMK Taruna Bhakti. The app aims to make reading more accessible by offering a curated catalog of books across various genres.

Users can browse by genre (Adventure, News, etc.), search by title or author, create a personal reading list, and track their reading progress. The authentication flow supports email/password login as well as Google Sign-In and Apple Sign-In.

Firebase Firestore serves as the backend database for book metadata and user reading lists, while Firebase Authentication handles the identity layer. The UI was built with Flutter's Material Design components, customized for a clean, dark-themed reading experience.`,
    image: "/images/elibrary/thumbnail_elibrary.webp",
    images: [
      "/images/elibrary/ss1.webp",
      "/images/elibrary/ss2.webp",
      "/images/elibrary/ss3.webp",
      "/images/elibrary/ss4.webp",
      "/images/elibrary/ss5.webp",
      "/images/elibrary/ss6.webp",
      "/images/elibrary/ss7.webp",
    ],
    tech: [
      "Flutter",
      "Dart",
      "Firebase",
      "Firestore",
      "Firebase Auth",
      "Google Sign-In",
    ],
    category: "mobile",
    featured: false,
    status: "completed",
    year: 2023,
    achievements: [
      "Google Sign-In alongside email/password auth",
      "Personalized reading list and progress tracking per user",
      "Genre-based browsing and full-text search by title or author",
    ],
    challenges:
      "Providing a fast, low-latency browsing experience on a large book catalog stored in Firestore without incurring excessive read costs.",
    solution:
      "Implemented cursor-based Firestore pagination and client-side caching with Flutter's built-in state management, loading only the visible page of results at a time.",
  },
  {
    id: "8",
    slug: "dac-education-center",
    title: "DAC Education Center (DEC)",
    tagline: "Online Programming Course Platform",
    description:
      "A web-based learning platform providing programming courses for career starters, built with Flutter Web and Firebase during an internship at PT DAC Solution Informatika.",
    longDescription: `DAC Education Center (DEC) is an e-learning platform developed as part of the internship at PT DAC Solution Informatika. The platform is designed for learners who want to start or advance their careers in software development.

Courses are organized by topic and difficulty level, with video lessons, written content, and progress tracking per user. The platform was intentionally built with Flutter Web to demonstrate Flutter's capability as a cross-platform framework beyond just mobile.

Firebase powers the backend: Firestore stores course content and user progress, Firebase Auth handles login, and Firebase Storage hosts course videos and assets. The platform was designed to be easily extended with new courses without code changes — course content is data-driven from Firestore.`,
    image: "/images/dec/thumbnail_dec.webp",
    images: [
      "/images/dec/ss1.webp",
      "/images/dec/ss2.webp",
      "/images/dec/ss3.webp",
      "/images/dec/ss4.webp",
      "/images/dec/ss5.webp",
      "/images/dec/ss6.webp",
    ],
    tech: [
      "Flutter Web",
      "Dart",
      "Firebase",
      "Firestore",
      "Firebase Storage",
      "Firebase Auth",
    ],
    category: "web",
    featured: false,
    status: "completed",
    year: 2023,
    achievements: [
      "Data-driven course content — new courses added without code changes",
      "Per-user progress tracking stored in Firestore",
      "Built with Flutter Web, showcasing cross-platform capability",
    ],
    challenges:
      "Making Flutter Web feel performant and native-like for a content-heavy educational platform, where initial load time is critical.",
    solution:
      "Used Flutter's deferred loading for non-critical course content widgets, lazy-loaded video players only on demand, and optimized Firestore queries with selective field projection to minimize payload size.",
  },
  {
    id: "9",
    slug: "weathery",
    title: "Weathery — Flutter Weather App",
    tagline: "Clean and Accurate Weather Forecasts",
    description:
      "A beautifully designed weather forecast Flutter app using the OpenWeatherMap API, showing current conditions and a 5-day forecast with a clean dark UI.",
    longDescription: `Weathery is a personal Flutter project built to deepen understanding of API integration, state management, and responsive mobile UI design.

The app fetches real-time weather data from the OpenWeatherMap API, displaying current temperature, humidity, wind speed, and a rolling 5-day forecast for the user's selected location.

The UI features a clean dark theme with weather-condition-aware icons and background gradients — sunny days show warm tones, rainy days shift to cool blues. The app served as a practical exercise in clean architecture, separating the API layer, domain models, and UI widgets cleanly.`,
    image: "/images/weathery/thumbnail_weathery.webp",
    images: ["/images/weathery/ss1.webp", "/images/weathery/ss2.webp"],
    tech: [
      "Flutter",
      "Dart",
      "OpenWeatherMap API",
      "Geolocator",
      "Clean Architecture",
    ],
    category: "mobile",
    github: "https://github.com/yudiyahrian/weather-app",
    featured: false,
    status: "completed",
    year: 2023,
    achievements: [
      "GPS-based auto-location detection on app launch",
      "5-day forecast with condition-aware UI theming",
      "Clean architecture with separated data, domain, and presentation layers",
    ],
    challenges: "Handling data from the OpenWeatherMap API",
    solution:
      "Create a model to transform JSON from API into dart language model",
  },
  {
    id: "10",
    slug: "counseling-web-app",
    title: "Counseling Web App",
    tagline: "Landing Page & Dashboard for Student Counseling",
    description:
      "A counseling web application with a public landing page and a secure admin dashboard, built with Laravel to help manage student counseling sessions and records.",
    longDescription: `The Counseling Web App is a full-stack Laravel project designed to support school counseling departments in managing their student sessions digitally.

The public-facing landing page introduces the counseling program, its objectives, and provides a way for students to request an appointment. The admin dashboard allows counselors to manage their session calendar, and track student records over time.

The entire application is built on Laravel, using Blade templates for server-rendered views and MySQL for data persistence. User authentication, CSRF protection, and role-based access between counselors and administrators are handled by Laravel's built-in auth scaffolding.`,
    image: "/images/counseling/thumbnail_counseling.webp",
    images: [
      "/images/counseling/ss1.webp",
      "/images/counseling/ss2.webp",
      "/images/counseling/ss3.webp",
      "/images/counseling/ss4.webp",
    ],
    tech: ["Laravel", "PHP", "MySQL", "Blade", "Tailwind CSS"],
    category: "web",
    featured: false,
    status: "completed",
    year: 2024,
    achievements: [
      "Public landing page plus secure counselor dashboard in one app",
      "Student appointment request and session tracking system",
      "Role-based access between counselors and administrators",
    ],
    challenges:
      "Designing a system simple enough for non-technical school counselors to use daily without any training overhead.",
    solution:
      "Conducted a brief discovery session with the intended users and stripped the dashboard to only the core actions: view upcoming sessions, log a new session, and search student history.",
  },
  {
    id: "11",
    slug: "web-fighting-game",
    title: "Web Fighting Game",
    tagline: "JavaScript Beyond the Basics",
    description:
      "A browser-based 2D fighting game built purely with JavaScript, HTML Canvas, and CSS — showcasing advanced JS capabilities far beyond typical website use.",
    longDescription: `Web Fighting Game is a personal creative project built to demonstrate that JavaScript is a serious game development tool, not just a scripting language for websites.

The game runs entirely in the browser using the HTML5 Canvas API for rendering, with a custom game loop handling 60fps updates. Two characters face off in an arena with attack animations, health bars, collision detection, and a timer countdown.

The project covers concepts including sprite sheet animation, frame-by-frame rendering, keyboard event handling for simultaneous key presses, hitbox collision detection, and a simple finite state machine for character states (idle, running, jumping, attacking, dead).

This project was built as both a learning exercise and a portfolio piece to demonstrate JavaScript proficiency beyond DOM manipulation.`,
    image: "/images/webfighting/thumbnail_webfighting.webp",
    images: [
      "/images/webfighting/ss1.webp",
      "/images/webfighting/ss2.webp",
      "/images/webfighting/ss3.webp",
    ],
    tech: [
      "JavaScript",
      "HTML5 Canvas",
      "CSS",
      "Sprite Animation",
      "Game Loop",
    ],
    category: "web",
    github: "https://github.com/yudiyahrian/web-fighting-game",
    demo: "/arcade/samurai-duel",
    featured: false,
    status: "completed",
    year: 2024,
    achievements: [
      "60fps game loop with HTML5 Canvas rendering",
      "Sprite sheet animation system for character states",
      "Hitbox collision detection and two-player keyboard controls",
    ],
    challenges:
      "Achieving smooth 60fps animation with sprite sheets while handling simultaneous keyboard inputs for two players without key conflicts.",
    solution:
      "Kept a map of the keys that are held down, updated on keydown and keyup, and read it in every frame of the game loop, so both players can move at the same time without cancelling each other's keys.",
  },
  {
    id: "12",
    slug: "light-code-digital-website",
    title: "Light Code Digital Website",
    tagline: "Company Profile Website in React JS",
    description:
      "A company profile website for Light Code Digital, built with React JS, presenting the company's services, products, and contact information in a clean, modern layout.",
    longDescription: `The Light Code Digital company profile website is a React JS application built to establish the agency's online presence and communicate its services to potential clients.

The site covers the company's profile, services offered, featured products, and a contact section. It was built as a single-page application using React with smooth scroll-based navigation between sections.

The project introduced structured component architecture — reusing layout components, section components, and UI primitives — and served as a practical introduction to building production-quality React apps without a full framework like Next.js.`,
    image: "/images/lcd/thumbnail_lcd.webp",
    images: [
      "/images/lcd/ss1.webp",
      "/images/lcd/ss2.webp",
      "/images/lcd/ss3.webp",
      "/images/lcd/ss4.webp",
      "/images/lcd/ss5.webp",
    ],
    tech: ["React JS", "JavaScript", "CSS", "HTML"],
    category: "web",
    featured: false,
    status: "completed",
    year: 2024,
    achievements: [
      "Full company profile with services, products, and contact sections",
      "Single-page application with smooth scroll navigation",
      "Reusable React component architecture",
    ],
    challenges:
      "Delivering a professional-looking site quickly without a full CSS framework, while keeping the code maintainable.",
    solution:
      "Used CSS Modules for scoped component styling, avoiding class name conflicts and keeping styles co-located with their components for easy maintenance.",
  },
];

export const getFeaturedProjects = () => projects.filter((p) => p.featured);
/** The page of a project */
export const projectPage = (slug: string) => `/projects/${slug}`;

export const getProjectBySlug = (slug: string) =>
  projects.find((p) => p.slug === slug);
export const getProjectsByCategory = (category: string) =>
  category === "all"
    ? projects
    : projects.filter((p) => p.category === category);
