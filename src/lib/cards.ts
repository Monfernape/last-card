import {
  Card,
  Suit,
  Rank,
  GameState,
  ValidationResult,
  SPECIAL_CARDS,
  INVALID_STARTING_RANKS,
} from './types';

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

/**
 * Generate a unique card ID
 */
export function generateCardId(suit: Suit, rank: Rank): string {
  return `${rank}_${suit}`;
}

/**
 * Create a standard 52-card deck
 */
export function createDeck(): Card[] {
  const deck: Card[] = [];

  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: generateCardId(suit, rank),
        suit,
        rank,
      });
    }
  }

  return deck;
}

/**
 * Fisher-Yates shuffle algorithm
 */
export function shuffleDeck<T>(deck: T[]): T[] {
  const shuffled = [...deck];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

/**
 * Check if a card is valid for starting the game
 */
export function isValidStartingCard(card: Card): boolean {
  return !INVALID_STARTING_RANKS.includes(card.rank);
}

/**
 * Get a valid starting card from a deck, reshuffling if needed
 */
export function getValidStartingCard(deck: Card[]): { card: Card; remainingDeck: Card[] } {
  let shuffledDeck = [...deck];

  // Find first valid starting card
  const validIndex = shuffledDeck.findIndex(isValidStartingCard);

  if (validIndex === -1) {
    // Extremely unlikely, but handle it
    throw new Error('No valid starting card found');
  }

  const card = shuffledDeck[validIndex];
  const remainingDeck = [
    ...shuffledDeck.slice(0, validIndex),
    ...shuffledDeck.slice(validIndex + 1),
  ];

  return { card, remainingDeck };
}

/**
 * Check if a card can be played on the current top card
 */
export function isValidPlay(
  card: Card,
  topCard: Card,
  state: Pick<GameState, 'pendingPenalty' | 'activeSuit'>
): ValidationResult {
  // During penalty, must play 2 or nothing
  if (state.pendingPenalty > 0) {
    if (card.rank === SPECIAL_CARDS.PENALTY_2) {
      return { valid: true };
    }
    return {
      valid: false,
      reason: `You must play a 2 or pick up ${state.pendingPenalty} cards`
    };
  }

  // J (Jack) can be played on anything when no penalty is active
  if (card.rank === SPECIAL_CARDS.WILD_J) {
    return { valid: true };
  }

  // Match active suit (after J) or card suit/rank
  const targetSuit = state.activeSuit || topCard.suit;

  if (card.suit === targetSuit) {
    return { valid: true };
  }

  if (card.rank === topCard.rank) {
    return { valid: true };
  }

  return {
    valid: false,
    reason: `Card must match ${targetSuit} or ${topCard.rank}`
  };
}

/**
 * Check if a card can be played as the last card
 */
export function canPlayAsLastCard(card: Card): ValidationResult {
  if (card.rank === SPECIAL_CARDS.WILD_J) {
    return {
      valid: false,
      reason: 'Jack cannot be your last card'
    };
  }
  return { valid: true };
}

/**
 * Check if a card is a special card
 */
export function isSpecialCard(card: Card): boolean {
  return (
    card.rank === SPECIAL_CARDS.PENALTY_2 ||
    card.rank === SPECIAL_CARDS.SKIP_8 ||
    card.rank === SPECIAL_CARDS.WILD_J ||
    card.rank === SPECIAL_CARDS.ACE
  );
}

/**
 * Check if a card is the Ace of Spades
 */
export function isAceOfSpades(card: Card): boolean {
  return card.rank === SPECIAL_CARDS.ACE && card.suit === 'spades';
}

/**
 * Check if a card is a direction-reversing Ace (non-spade)
 */
export function isReverseAce(card: Card): boolean {
  return card.rank === SPECIAL_CARDS.ACE && card.suit !== 'spades';
}

/**
 * Check if a card is a skip card (8)
 */
export function isSkipCard(card: Card): boolean {
  return card.rank === SPECIAL_CARDS.SKIP_8;
}

/**
 * Check if a card is a penalty card (2)
 */
export function isPenaltyCard(card: Card): boolean {
  return card.rank === SPECIAL_CARDS.PENALTY_2;
}

/**
 * Check if a card is a wild card (J)
 */
export function isWildCard(card: Card): boolean {
  return card.rank === SPECIAL_CARDS.WILD_J;
}

/**
 * Get card display value
 */
export function getCardDisplay(card: Card): string {
  const suitSymbol = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠',
  }[card.suit];

  return `${card.rank}${suitSymbol}`;
}

/**
 * Check if a card is red (hearts or diamonds)
 */
export function isRedCard(card: Card): boolean {
  return card.suit === 'hearts' || card.suit === 'diamonds';
}

/**
 * Deal cards from a deck
 */
export function dealCards(
  deck: Card[],
  count: number
): { dealt: Card[]; remaining: Card[] } {
  const dealt = deck.slice(0, count);
  const remaining = deck.slice(count);
  return { dealt, remaining };
}

/**
 * Find a card in a player's hand by ID
 */
export function findCardById(cards: Card[], cardId: string): Card | undefined {
  return cards.find(card => card.id === cardId);
}

/**
 * Remove a card from an array by ID
 */
export function removeCardById(cards: Card[], cardId: string): Card[] {
  return cards.filter(card => card.id !== cardId);
}

/**
 * Sort cards by suit then rank for display
 */
export function sortCards(cards: Card[]): Card[] {
  const suitOrder: Record<Suit, number> = {
    spades: 0,
    hearts: 1,
    diamonds: 2,
    clubs: 3,
  };

  const rankOrder: Record<Rank, number> = {
    'A': 0,
    'K': 1,
    'Q': 2,
    'J': 3,
    '10': 4,
    '9': 5,
    '8': 6,
    '7': 7,
    '6': 8,
    '5': 9,
    '4': 10,
    '3': 11,
    '2': 12,
  };

  return [...cards].sort((a, b) => {
    const suitDiff = suitOrder[a.suit] - suitOrder[b.suit];
    if (suitDiff !== 0) return suitDiff;
    return rankOrder[a.rank] - rankOrder[b.rank];
  });
}
