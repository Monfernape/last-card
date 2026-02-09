// Card Types
export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

// Player Types
export interface Player {
  id: string;
  name: string;
  cardCount: number;
  cards?: Card[]; // Only sent to the card owner
  isHost: boolean;
  connected: boolean;
  color: PlayerColor;
}

export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow';

// Game State
export type GameStatus = 'waiting' | 'playing' | 'finished';
export type Direction = 1 | -1; // 1 = counter-clockwise, -1 = clockwise

export interface GameState {
  roomCode: string;
  status: GameStatus;
  players: Player[];
  currentPlayerIndex: number;
  direction: Direction;
  discardPile: Card[];
  deckCount: number;
  pendingPenalty: number;
  activeSuit: Suit | null;
  skippedPlayerId: string | null; // Player who was skipped by 8 - they get penalty if they try to play
  rankings: string[]; // Player IDs in finish order
  lastAction: GameAction | null;
  sessionStats: Record<string, number>; // playerId -> wins
  gamesPlayed: number;
  turnStartTime: number; // Timestamp when current turn started (for timer)
}

// Game Actions (for animations/feedback)
export type GameActionType =
  | 'card_played'
  | 'card_drawn'
  | 'penalty_received'
  | 'skipped'
  | 'invalid_play_penalty' // Player played wrong card
  | 'timeout_penalty'      // Player ran out of time
  | 'direction_changed'
  | 'suit_changed'
  | 'last_card' // Player is now on their last card
  | 'player_won'
  | 'game_started'
  | 'game_ended';

export interface GameAction {
  type: GameActionType;
  playerId: string;
  card?: Card;
  penaltyCount?: number;
  penaltyCards?: Card[];  // Actual cards for penalty animation
  newSuit?: Suit;
  timestamp: number;
}

// Roast theme type
export type RoastTheme = 'angry' | 'normal';

// Chat message (ephemeral - no history)
export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  theme: RoastTheme;
  message: string;
  timestamp: number;
}

// Client -> Server Messages
export type ClientMessage =
  | { type: 'join'; name: string }
  | { type: 'start' }
  | { type: 'play'; cardId: string; declaredSuit?: Suit }
  | { type: 'draw' }
  | { type: 'playAgain' }
  | { type: 'leave' }
  | { type: 'voiceNote'; audio: string }; // Base64 encoded audio

// Roast message from server
export interface ServerRoastMessage {
  id: string;
  targetPlayerId: string;
  targetPlayerName: string;
  sourcePlayerId?: string;
  sourcePlayerName?: string;
  penaltyCount: number;
  reason: string;
  theme: RoastTheme;
  message: string;
  timestamp: number;
}

// Voice note message
export interface VoiceNoteMessage {
  id: string;
  senderId: string;
  senderName: string;
  audio: string; // Base64 encoded audio
  timestamp: number;
}

// Server -> Client Messages
export type ServerMessage =
  | { type: 'state'; state: GameState; yourCards?: Card[] }
  | { type: 'error'; message: string }
  | { type: 'playerJoined'; player: Player }
  | { type: 'playerLeft'; playerId: string }
  | { type: 'playerForfeited'; playerId: string; playerName: string }
  | { type: 'action'; action: GameAction }
  | { type: 'roast'; roast: ServerRoastMessage }
  | { type: 'voiceNote'; voiceNote: VoiceNoteMessage };

// Room Info (for joining)
export interface RoomInfo {
  roomCode: string;
  playerCount: number;
  maxPlayers: number;
  status: GameStatus;
  hostName: string;
}

// Validation
export interface ValidationResult {
  valid: boolean;
  reason?: string;
}

// Special card constants
export const SPECIAL_CARDS = {
  PENALTY_2: '2' as Rank,
  SKIP_8: '8' as Rank,
  WILD_J: 'J' as Rank,
  ACE: 'A' as Rank,
} as const;

export const ACE_OF_SPADES_PENALTY = 5;
export const PENALTY_2_BASE = 2;
export const INVALID_PLAY_PENALTY = 2; // Penalty for playing wrong card
export const TIMEOUT_PENALTY = 2;       // Penalty for running out of time
export const TURN_TIME_LIMIT = 30000;   // 30 seconds per turn
export const INITIAL_HAND_SIZE = 5;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;

// Invalid starting cards
export const INVALID_STARTING_RANKS: Rank[] = ['2', '8', 'J', 'A'];

// Suit colors for UI
export const SUIT_COLORS: Record<Suit, { primary: string; glow: string }> = {
  hearts: { primary: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)' },
  diamonds: { primary: '#f97316', glow: 'rgba(249, 115, 22, 0.4)' },
  clubs: { primary: '#10b981', glow: 'rgba(16, 185, 129, 0.4)' },
  spades: { primary: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.4)' },
};

// Suit symbols for display
export const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

// Player colors
export const PLAYER_COLORS: PlayerColor[] = ['red', 'blue', 'green', 'yellow'];

export const PLAYER_COLOR_VALUES: Record<PlayerColor, string> = {
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#eab308',
};
