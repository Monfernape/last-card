# Last Card

A real-time multiplayer card game built with Next.js, React Three Fiber, and PartyKit. Race to empty your hand in this fast-paced Crazy Eights variant with unique special cards!

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Three.js](https://img.shields.io/badge/Three.js-3D-000?logo=three.js)
![PartyKit](https://img.shields.io/badge/PartyKit-Multiplayer-FF6B6B)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)

## Features

- **Real-time Multiplayer** - Play with 2-4 players via room codes
- **3D Card Animations** - Smooth card dealing, playing, and drawing with React Three Fiber
- **Mobile-First Design** - Touch-optimized with haptic feedback
- **Sound Effects** - Immersive audio feedback for all actions
- **Special Cards** - Unique rules with penalty stacking, skips, wildcards, and reversals

## Game Rules

### Basic Play
Match the top card by **suit** or **rank**. For example, on a 6 of Hearts, you can play any 6 or any Heart.

### Special Cards

| Card | Effect |
|------|--------|
| **2** | Next player draws +2 cards (stackable: 2 → 4 → 6 → 8) |
| **8** | Skip the next player's turn |
| **Jack** | Wild card - play on anything and choose the next suit. Cannot be your last card! |
| **Ace of Spades** | Next player draws 5 cards (unavoidable!) |
| **Other Aces** | Reverse play direction |

### Winning
Be the first to empty your hand! When you're down to your last card, a warning appears for all players.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16 (App Router), React 19 |
| 3D Engine | React Three Fiber, Drei, @react-spring/three |
| Animations | Framer Motion |
| Real-time | PartyKit (WebSocket) |
| State | Zustand |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| Audio | Howler.js |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/last-card.git
cd last-card

# Install dependencies
npm install
```

### Development

Run both the Next.js frontend and PartyKit server:

```bash
# Run both servers concurrently
npm run dev:all

# Or run them separately:
npm run dev        # Next.js on port 3002
npm run dev:party  # PartyKit on port 1999
```

Open [http://localhost:3002](http://localhost:3002) in your browser.

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_PARTYKIT_HOST=localhost:1999
```

For production:
```env
NEXT_PUBLIC_PARTYKIT_HOST=your-project.username.partykit.dev
```

## Project Structure

```
last-card/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx            # Landing page (create/join)
│   │   └── room/[code]/        # Game room
│   ├── components/
│   │   ├── 3d/                 # React Three Fiber components
│   │   │   ├── Card3D.tsx      # 3D card mesh with textures
│   │   │   ├── Hand3D.tsx      # Player's hand in 3D arc
│   │   │   ├── Deck3D.tsx      # Draw pile
│   │   │   └── DiscardPile3D.tsx
│   │   ├── game/               # Game UI components
│   │   │   ├── GameBoard3D.tsx # Main game screen
│   │   │   ├── PlayerSlot.tsx  # Player info display
│   │   │   └── SuitPicker.tsx  # Jack wildcard UI
│   │   ├── lobby/              # Pre-game components
│   │   ├── screens/            # Full-screen views
│   │   └── ui/                 # Reusable UI components
│   ├── hooks/                  # Custom React hooks
│   │   ├── usePartySocket.ts   # WebSocket connection
│   │   └── useFeedback.ts      # Sound & haptic feedback
│   ├── lib/                    # Utilities
│   │   ├── types.ts            # TypeScript types
│   │   ├── cards.ts            # Card utilities
│   │   └── validation.ts       # Move validation
│   └── stores/
│       └── gameStore.ts        # Zustand state management
├── party/
│   └── index.ts                # PartyKit server (game logic)
└── public/
    ├── textures/               # Card textures
    └── sounds/                 # Sound effects
```

## Deployment

### Deploy PartyKit

```bash
npm run deploy:party
```

### Deploy Next.js

Deploy to Vercel:

```bash
npx vercel
```

Or build for self-hosting:

```bash
npm run build
npm run start
```

## Architecture

```
┌─────────────────┐         ┌─────────────────────┐
│   Next.js App   │◄───────►│   PartyKit Server   │
│    (Vercel)     │WebSocket│   (Cloudflare)      │
│                 │         │                     │
│  - React UI     │         │  - Game logic       │
│  - 3D rendering │         │  - State management │
│  - Animations   │         │  - Move validation  │
└─────────────────┘         └─────────────────────┘
```

**Server-Authoritative**: All game logic runs on PartyKit. Clients send actions, server validates and broadcasts state. This prevents cheating.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Next.js development server |
| `npm run dev:party` | Start PartyKit development server |
| `npm run dev:all` | Start both servers concurrently |
| `npm run build` | Build for production |
| `npm run deploy:party` | Deploy PartyKit to Cloudflare |
| `npm run lint` | Run ESLint |

## License

MIT

## Acknowledgments

- Card assets inspired by classic playing card designs
- Built with [PartyKit](https://partykit.io) for real-time multiplayer
- 3D rendering powered by [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
