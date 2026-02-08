import { create } from 'zustand';
import { Card, GameState, GameAction, Suit, Player } from '@/lib/types';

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

  // Actions
  setConnected: (connected: boolean) => void;
  setPlayerId: (playerId: string) => void;
  setRoomCode: (roomCode: string) => void;
  setGameState: (state: GameState, myCards?: Card[]) => void;
  setMyCards: (cards: Card[]) => void;
  selectCard: (card: Card | null) => void;
  setShowSuitPicker: (show: boolean) => void;
  handleAction: (action: GameAction) => void;
  reset: () => void;

  // Derived getters
  getMe: () => Player | null;
  getCurrentPlayer: () => Player | null;
  getTopCard: () => Card | null;
  canPlay: (card: Card) => boolean;
}

const initialState = {
  connected: false,
  playerId: null,
  roomCode: null,
  gameState: null,
  myCards: [],
  selectedCard: null,
  showSuitPicker: false,
  isMyTurn: false,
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
    // Handle visual effects, sounds, etc. based on action
    // This is called when we receive an action from the server
    console.log('Game action:', action);
  },

  reset: () => set(initialState),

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
