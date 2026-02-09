import { create } from 'zustand';
import { Card, GameState, GameAction, Suit, Player, ServerRoastMessage, ChatMessage, VoiceNoteMessage } from '@/lib/types';

interface GameStore {
  // Connection state
  connected: boolean;
  playerId: string | null;
  roomCode: string | null;

  // Game state from server
  gameState: GameState | null;
  myCards: Card[];

  // UI state
  selectedCard: Card | null;
  showSuitPicker: boolean;
  isMyTurn: boolean;

  // Roast and chat state
  currentRoast: ServerRoastMessage | null;
  roastQueue: ServerRoastMessage[];
  chatMessages: ChatMessage[];

  // Voice note state
  currentVoiceNote: VoiceNoteMessage | null;
  voiceNoteQueue: VoiceNoteMessage[];

  // Action queue for processing game actions (penalties, etc.)
  actionQueue: GameAction[];

  // Actions
  setConnected: (connected: boolean) => void;
  setPlayerId: (playerId: string) => void;
  setRoomCode: (roomCode: string) => void;
  setGameState: (state: GameState, myCards?: Card[]) => void;
  setMyCards: (cards: Card[]) => void;
  selectCard: (card: Card | null) => void;
  setShowSuitPicker: (show: boolean) => void;
  handleAction: (action: GameAction) => void;
  clearActionQueue: () => void;
  reset: () => void;

  // Roast and chat actions
  addRoast: (roast: ServerRoastMessage) => void;
  dismissRoast: () => void;
  addChat: (chat: ChatMessage) => void;
  clearChat: (id: string) => void;

  // Voice note actions
  addVoiceNote: (voiceNote: VoiceNoteMessage) => void;
  dismissVoiceNote: () => void;

  // Derived getters
  getMe: () => Player | null;
  getCurrentPlayer: () => Player | null;
  getTopCard: () => Card | null;
  canPlay: (card: Card) => boolean;
}

const initialState = {
  connected: false,
  playerId: null as string | null,
  roomCode: null as string | null,
  gameState: null as GameState | null,
  myCards: [] as Card[],
  selectedCard: null as Card | null,
  showSuitPicker: false,
  isMyTurn: false,
  currentRoast: null as ServerRoastMessage | null,
  roastQueue: [] as ServerRoastMessage[],
  chatMessages: [] as ChatMessage[],
  currentVoiceNote: null as VoiceNoteMessage | null,
  voiceNoteQueue: [] as VoiceNoteMessage[],
  actionQueue: [] as GameAction[],
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  setConnected: (connected) => set({ connected }),

  setPlayerId: (playerId) => set({ playerId }),

  setRoomCode: (roomCode) => set({ roomCode }),

  setGameState: (state, myCards) => {
    const { playerId } = get();
    const isMyTurn = playerId
      ? state.players[state.currentPlayerIndex]?.id === playerId
      : false;

    set({
      gameState: state,
      myCards: myCards || get().myCards,
      isMyTurn,
    });
  },

  setMyCards: (cards) => set({ myCards: cards }),

  selectCard: (card) => set({ selectedCard: card }),

  setShowSuitPicker: (show) => set({ showSuitPicker: show }),

  handleAction: (action) => {
    // Add to queue for UI to process (for sounds, animations, etc.)
    set((state) => ({
      actionQueue: [...state.actionQueue, action],
    }));
  },

  // Clear processed actions from the queue
  clearActionQueue: () => set({ actionQueue: [] }),

  reset: () => set(initialState),

  // Roast management
  addRoast: (roast) => {
    const { currentRoast, roastQueue } = get();
    if (currentRoast) {
      // Queue if one is already showing
      set({ roastQueue: [...roastQueue, roast] });
    } else {
      // Show immediately
      set({ currentRoast: roast });
    }
  },

  dismissRoast: () => {
    const { roastQueue } = get();
    if (roastQueue.length > 0) {
      // Show next in queue
      const [next, ...rest] = roastQueue;
      set({ currentRoast: next, roastQueue: rest });
    } else {
      set({ currentRoast: null });
    }
  },

  // Chat management
  addChat: (chat) => {
    set({ chatMessages: [...get().chatMessages, chat] });
    // Auto-clear after 4 seconds
    setTimeout(() => {
      get().clearChat(chat.id);
    }, 4000);
  },

  clearChat: (id) => {
    set({ chatMessages: get().chatMessages.filter((c) => c.id !== id) });
  },

  // Voice note management
  addVoiceNote: (voiceNote) => {
    const { currentVoiceNote, voiceNoteQueue, playerId } = get();

    // Don't play your own voice notes
    if (voiceNote.senderId === playerId) {
      return;
    }

    if (currentVoiceNote) {
      // Queue if one is already playing
      set({ voiceNoteQueue: [...voiceNoteQueue, voiceNote] });
    } else {
      // Play immediately
      set({ currentVoiceNote: voiceNote });
    }
  },

  dismissVoiceNote: () => {
    const { voiceNoteQueue } = get();
    if (voiceNoteQueue.length > 0) {
      // Play next in queue
      const [next, ...rest] = voiceNoteQueue;
      set({ currentVoiceNote: next, voiceNoteQueue: rest });
    } else {
      set({ currentVoiceNote: null });
    }
  },

  getMe: () => {
    const { gameState, playerId } = get();
    if (!gameState || !playerId) return null;
    return gameState.players.find((p) => p.id === playerId) || null;
  },

  getCurrentPlayer: () => {
    const { gameState } = get();
    if (!gameState) return null;
    return gameState.players[gameState.currentPlayerIndex] || null;
  },

  getTopCard: () => {
    const { gameState } = get();
    if (!gameState || gameState.discardPile.length === 0) return null;
    return gameState.discardPile[gameState.discardPile.length - 1];
  },

  canPlay: (card) => {
    const { gameState, isMyTurn, myCards } = get();
    if (!gameState || !isMyTurn) return false;

    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    if (!topCard) return false;

    // During penalty, must play 2 or nothing
    if (gameState.pendingPenalty > 0) {
      return card.rank === '2';
    }

    // J can be played on anything
    if (card.rank === 'J') {
      // But not as last card
      if (myCards.length === 1) return false;
      return true;
    }

    // Match active suit (after J) or card suit/rank
    const targetSuit = gameState.activeSuit || topCard.suit;
    return card.suit === targetSuit || card.rank === topCard.rank;
  },
}));

// Selectors for optimized re-renders
export const useIsMyTurn = () => useGameStore((state) => state.isMyTurn);
export const useMyCards = () => useGameStore((state) => state.myCards);
export const useGameStatus = () => useGameStore((state) => state.gameState?.status);
export const usePlayers = () => useGameStore((state) => state.gameState?.players || []);
export const useCurrentPlayerIndex = () => useGameStore((state) => state.gameState?.currentPlayerIndex ?? 0);
export const usePendingPenalty = () => useGameStore((state) => state.gameState?.pendingPenalty ?? 0);
export const useActiveSuit = () => useGameStore((state) => state.gameState?.activeSuit);
export const useDirection = () => useGameStore((state) => state.gameState?.direction ?? 1);
export const useTopCard = () => {
  const discardPile = useGameStore((state) => state.gameState?.discardPile);
  return discardPile?.[discardPile.length - 1] || null;
};
export const useLastAction = () => useGameStore((state) => state.gameState?.lastAction);
export const useTurnStartTime = () => useGameStore((state) => state.gameState?.turnStartTime ?? 0);
export const useCurrentRoast = () => useGameStore((state) => state.currentRoast);
export const useChatMessages = () => useGameStore((state) => state.chatMessages);
export const useCurrentVoiceNote = () => useGameStore((state) => state.currentVoiceNote);
export const useActionQueue = () => useGameStore((state) => state.actionQueue);
