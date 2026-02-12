import type * as Party from "partykit/server";
import {
  Card,
  Suit,
  Player,
  GameState,
  GameAction,
  ClientMessage,
  ServerMessage,
  PlayerColor,
  PLAYER_COLORS,
  INITIAL_HAND_SIZE,
  MIN_PLAYERS,
  MAX_PLAYERS,
  PENALTY_2_BASE,
  ACE_OF_SPADES_PENALTY,
  INVALID_PLAY_PENALTY,
  TIMEOUT_PENALTY,
  TURN_TIME_LIMIT,
  VoiceNoteMessage,
} from "../src/lib/types";
import { generateRoast, PenaltyReason } from "../src/lib/roasts";
import {
  createDeck,
  shuffleDeck,
  getValidStartingCard,
  isValidPlay,
  canPlayAsLastCard,
  isAceOfSpades,
  isReverseAce,
  isSkipCard,
  isPenaltyCard,
  isWildCard,
  findCardById,
  removeCardById,
  dealCards,
} from "../src/lib/cards";

// Internal player state (includes cards)
interface InternalPlayer extends Omit<Player, 'cards'> {
  cards: Card[];
}

// Internal game state (with full card info)
interface InternalGameState extends Omit<GameState, 'players' | 'discardPile'> {
  players: InternalPlayer[];
  deck: Card[];
  discardPile: Card[];
  turnTimerId: ReturnType<typeof setTimeout> | null;
}

export default class LastCardServer implements Party.Server {
  private state: InternalGameState;

  constructor(readonly room: Party.Room) {
    this.state = this.createInitialState();
  }

  private createInitialState(): InternalGameState {
    return {
      roomCode: this.room.id,
      status: 'waiting',
      players: [],
      currentPlayerIndex: 0,
      direction: 1,
      deck: [],
      discardPile: [],
      deckCount: 0,
      pendingPenalty: 0,
      activeSuit: null,
      skippedPlayerId: null,
      rankings: [],
      lastAction: null,
      sessionStats: {},
      gamesPlayed: 0,
      turnStartTime: 0,
      turnTimerId: null,
    };
  }

  private getNextPlayerColor(): PlayerColor {
    const usedColors = new Set(this.state.players.map(p => p.color));
    return PLAYER_COLORS.find(c => !usedColors.has(c)) || PLAYER_COLORS[0];
  }

  private broadcast(message: ServerMessage, exclude?: string) {
    for (const conn of this.room.getConnections()) {
      if (conn.id !== exclude) {
        conn.send(JSON.stringify(message));
      }
    }
  }

  private sendToPlayer(playerId: string, message: ServerMessage) {
    const conn = this.room.getConnection(playerId);
    if (conn) {
      conn.send(JSON.stringify(message));
    }
  }

  private sendStateToAll() {
    for (const conn of this.room.getConnections()) {
      const player = this.state.players.find(p => p.id === conn.id);
      const publicState = this.getPublicState();

      this.sendToPlayer(conn.id, {
        type: 'state',
        state: publicState,
        yourCards: player?.cards,
      });
    }
  }

  private getPublicState(): GameState {
    return {
      roomCode: this.state.roomCode,
      status: this.state.status,
      players: this.state.players.map(p => ({
        id: p.id,
        name: p.name,
        cardCount: p.cards.length,
        isHost: p.isHost,
        connected: p.connected,
        color: p.color,
      })),
      currentPlayerIndex: this.state.currentPlayerIndex,
      direction: this.state.direction,
      discardPile: this.state.discardPile.slice(-3), // Only send top 3 cards
      deckCount: this.state.deck.length,
      pendingPenalty: this.state.pendingPenalty,
      activeSuit: this.state.activeSuit,
      skippedPlayerId: this.state.skippedPlayerId,
      rankings: this.state.rankings,
      lastAction: this.state.lastAction,
      sessionStats: this.state.sessionStats,
      gamesPlayed: this.state.gamesPlayed,
      turnStartTime: this.state.turnStartTime,
    };
  }

  private broadcastAction(action: GameAction) {
    this.state.lastAction = action;
    this.broadcast({ type: 'action', action });
  }

  private getCurrentPlayer(): InternalPlayer | undefined {
    return this.state.players[this.state.currentPlayerIndex];
  }

  private advancePlayer(skip: number = 1) {
    const activePlayers = this.state.players.filter(p => p.cards.length > 0);
    if (activePlayers.length <= 1) return;

    for (let i = 0; i < skip; i++) {
      do {
        this.state.currentPlayerIndex =
          (this.state.currentPlayerIndex + this.state.direction + this.state.players.length) %
          this.state.players.length;
      } while (this.state.players[this.state.currentPlayerIndex].cards.length === 0);
    }
  }

  // Turn timer management
  private startTurnTimer() {
    this.clearTurnTimer();
    this.state.turnStartTime = Date.now();

    this.state.turnTimerId = setTimeout(() => {
      this.handleTurnTimeout();
    }, TURN_TIME_LIMIT);
  }

  private clearTurnTimer() {
    if (this.state.turnTimerId) {
      clearTimeout(this.state.turnTimerId);
      this.state.turnTimerId = null;
    }
  }

  private handleTurnTimeout() {
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer || this.state.status !== 'playing') return;

    // Give timeout penalty
    const penaltyCards = this.drawCardsFromDeck(TIMEOUT_PENALTY);
    currentPlayer.cards.push(...penaltyCards);

    this.broadcastAction({
      type: 'timeout_penalty',
      playerId: currentPlayer.id,
      penaltyCount: TIMEOUT_PENALTY,
      penaltyCards: penaltyCards,
      timestamp: Date.now(),
    });

    // Broadcast roast for timeout
    this.broadcastRoast(currentPlayer, null, TIMEOUT_PENALTY, 'timeout');

    // Move to next player
    this.advancePlayer();
    this.startTurnTimer();
    this.sendStateToAll();
  }

  // Broadcast a roast message to all players
  private broadcastRoast(
    targetPlayer: InternalPlayer,
    sourcePlayer: InternalPlayer | null,
    penaltyCount: number,
    reason: PenaltyReason
  ) {
    const roast = generateRoast({
      targetPlayerId: targetPlayer.id,
      targetPlayerName: targetPlayer.name,
      sourcePlayerId: sourcePlayer?.id,
      sourcePlayerName: sourcePlayer?.name,
      penaltyCount,
      reason,
      theme: 'angry', // Always angry mode for maximum humiliation
    });

    this.broadcast({ type: 'roast', roast });
  }

  private drawCardsFromDeck(count: number): Card[] {
    const drawn: Card[] = [];

    for (let i = 0; i < count; i++) {
      // Reshuffle if deck is empty
      if (this.state.deck.length === 0) {
        this.reshuffleDeck();
      }

      if (this.state.deck.length > 0) {
        drawn.push(this.state.deck.pop()!);
      }
    }

    return drawn;
  }

  private reshuffleDeck() {
    if (this.state.discardPile.length <= 1) return;

    // Keep top card, shuffle rest back into deck
    const topCard = this.state.discardPile.pop()!;
    this.state.deck = shuffleDeck(this.state.discardPile);
    this.state.discardPile = [topCard];
  }

  private startGame() {
    if (this.state.players.length < MIN_PLAYERS) {
      return { error: `Need at least ${MIN_PLAYERS} players to start` };
    }

    // Create and shuffle deck
    let deck = shuffleDeck(createDeck());

    // Deal cards to each player
    for (const player of this.state.players) {
      const { dealt, remaining } = dealCards(deck, INITIAL_HAND_SIZE);
      player.cards = dealt;
      deck = remaining;
    }

    // Get valid starting card
    const { card: startingCard, remainingDeck } = getValidStartingCard(deck);

    this.state.deck = remainingDeck;
    this.state.discardPile = [startingCard];
    this.state.status = 'playing';
    this.state.currentPlayerIndex = Math.floor(Math.random() * this.state.players.length);
    this.state.direction = 1;
    this.state.pendingPenalty = 0;
    this.state.activeSuit = null;
    this.state.skippedPlayerId = null;
    this.state.rankings = [];

    this.broadcastAction({
      type: 'game_started',
      playerId: this.state.players[this.state.currentPlayerIndex].id,
      timestamp: Date.now(),
    });

    // Start turn timer
    this.startTurnTimer();

    return { success: true };
  }

  private handlePlayCard(playerId: string, cardId: string, declaredSuit?: Suit) {
    const playerIndex = this.state.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) return { error: 'Player not found' };

    const player = this.state.players[playerIndex];

    // Check if it's player's turn
    if (this.state.currentPlayerIndex !== playerIndex) {
      return { error: "It's not your turn" };
    }

    // Find the card in player's hand
    const card = findCardById(player.cards, cardId);
    if (!card) {
      return { error: 'Card not in your hand' };
    }

    const topCard = this.state.discardPile[this.state.discardPile.length - 1];

    // Validate the play
    const validation = isValidPlay(card, topCard, {
      pendingPenalty: this.state.pendingPenalty,
      activeSuit: this.state.activeSuit,
    });

    // INVALID PLAY - Give penalty (card stays in hand)
    if (!validation.valid) {
      const penaltyCards = this.drawCardsFromDeck(INVALID_PLAY_PENALTY);
      player.cards.push(...penaltyCards);

      this.broadcastAction({
        type: 'invalid_play_penalty',
        playerId: player.id,
        card,
        penaltyCount: INVALID_PLAY_PENALTY,
        penaltyCards: penaltyCards,
        timestamp: Date.now(),
      });

      // Broadcast roast for invalid play
      this.broadcastRoast(player, null, INVALID_PLAY_PENALTY, 'invalid_play');

      return { error: `Invalid play! +${INVALID_PLAY_PENALTY} cards. ${validation.reason}` };
    }

    // Check if this is the last card - J can't be played as final card
    const isLastCard = player.cards.length === 1;
    if (isLastCard) {
      const lastCardValidation = canPlayAsLastCard(card);
      if (!lastCardValidation.valid) {
        return { error: lastCardValidation.reason };
      }
    }

    // Remove card from hand and add to discard pile
    player.cards = removeCardById(player.cards, cardId);
    this.state.discardPile.push(card);

    // Reset active suit unless this is a J
    if (!isWildCard(card)) {
      this.state.activeSuit = null;
    }

    // Handle special card effects
    if (isPenaltyCard(card)) {
      // 2 - Add to penalty stack
      this.state.pendingPenalty += PENALTY_2_BASE;
    } else if (this.state.pendingPenalty > 0) {
      // Non-2 played (this shouldn't happen due to validation, but safety check)
      this.state.pendingPenalty = 0;
    }

    if (isSkipCard(card)) {
      // 8 - Skip the next player entirely
      const skippedPlayerId = this.getNextPlayerId();

      this.broadcastAction({
        type: 'skipped',
        playerId: skippedPlayerId,
        card,
        timestamp: Date.now(),
      });

      // Advance twice to skip over the next player
      this.advancePlayer(); // Move to skipped player
      this.advancePlayer(); // Move past them to the next player
    } else if (isWildCard(card)) {
      // J - Set declared suit
      if (!declaredSuit) {
        return { error: 'Must declare a suit when playing Jack' };
      }
      this.state.activeSuit = declaredSuit;
      this.broadcastAction({
        type: 'suit_changed',
        playerId: player.id,
        card,
        newSuit: declaredSuit,
        timestamp: Date.now(),
      });
      this.advancePlayer();
    } else if (isAceOfSpades(card)) {
      // A♠ - 5 card penalty (unavoidable) - penalized player loses their turn
      // Find next player who still has cards (hasn't won yet)
      let nextPlayerIndex = this.state.currentPlayerIndex;
      for (let i = 0; i < this.state.players.length; i++) {
        nextPlayerIndex = (nextPlayerIndex + this.state.direction + this.state.players.length) % this.state.players.length;
        // Skip players who have already won (no cards left)
        if (this.state.players[nextPlayerIndex].cards.length > 0) {
          break;
        }
      }
      const penalizedPlayer = this.state.players[nextPlayerIndex];

      if (penalizedPlayer && penalizedPlayer.id !== player.id && penalizedPlayer.cards.length > 0) {
        const penaltyCards = this.drawCardsFromDeck(ACE_OF_SPADES_PENALTY);
        penalizedPlayer.cards.push(...penaltyCards);
        this.broadcastAction({
          type: 'penalty_received',
          playerId: penalizedPlayer.id,
          penaltyCount: ACE_OF_SPADES_PENALTY,
          penaltyCards: penaltyCards,
          card,
          timestamp: Date.now(),
        });

        // Broadcast roast for Ace of Spades
        this.broadcastRoast(penalizedPlayer, player, ACE_OF_SPADES_PENALTY, 'ace_of_spades');
      }
      // Advance past the penalized player so they don't get to play
      this.state.currentPlayerIndex = nextPlayerIndex;
      this.advancePlayer();
    } else if (isReverseAce(card)) {
      // A (non-spade) - Reverse direction
      this.state.direction *= -1;
      this.broadcastAction({
        type: 'direction_changed',
        playerId: player.id,
        card,
        timestamp: Date.now(),
      });
      this.advancePlayer();
    } else {
      this.advancePlayer();
    }

    // Broadcast the play action
    this.broadcastAction({
      type: 'card_played',
      playerId: player.id,
      card,
      timestamp: Date.now(),
    });

    // Check if player is now on last card - broadcast to all
    if (player.cards.length === 1) {
      this.broadcastAction({
        type: 'last_card',
        playerId: player.id,
        timestamp: Date.now(),
      });
    }

    // Check if player won
    if (player.cards.length === 0) {
      this.state.rankings.push(player.id);
      this.broadcastAction({
        type: 'player_won',
        playerId: player.id,
        timestamp: Date.now(),
      });

      // Check if game is over (only 1 player left)
      const remainingPlayers = this.state.players.filter(p => p.cards.length > 0);
      if (remainingPlayers.length <= 1) {
        this.endGame();
        return { success: true };
      }
    }

    // Restart turn timer for next player
    this.startTurnTimer();

    return { success: true };
  }

  private getNextPlayerId(): string {
    const nextIndex = (this.state.currentPlayerIndex + this.state.direction + this.state.players.length) % this.state.players.length;
    return this.state.players[nextIndex].id;
  }

  private handleDrawCard(playerId: string) {
    const playerIndex = this.state.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) return { error: 'Player not found' };

    const player = this.state.players[playerIndex];

    // Check if it's player's turn
    if (this.state.currentPlayerIndex !== playerIndex) {
      return { error: "It's not your turn" };
    }

    // If there's a pending penalty, must draw those cards
    if (this.state.pendingPenalty > 0) {
      const penaltyCount = this.state.pendingPenalty;
      const penaltyCards = this.drawCardsFromDeck(penaltyCount);
      player.cards.push(...penaltyCards);

      this.broadcastAction({
        type: 'penalty_received',
        playerId: player.id,
        penaltyCount: penaltyCount,
        penaltyCards: penaltyCards,
        timestamp: Date.now(),
      });

      // Broadcast roast for stacked penalty
      this.broadcastRoast(player, null, penaltyCount, 'stacked_penalty');

      this.state.pendingPenalty = 0;
      this.advancePlayer();
    } else {
      // Normal draw - 1 card
      const drawnCards = this.drawCardsFromDeck(1);
      player.cards.push(...drawnCards);

      this.broadcastAction({
        type: 'card_drawn',
        playerId: player.id,
        timestamp: Date.now(),
      });

      // After drawing, turn ends
      this.advancePlayer();
    }

    // Restart turn timer for next player
    this.startTurnTimer();

    return { success: true };
  }

  private endGame() {
    // Clear turn timer
    this.clearTurnTimer();

    // Add remaining players to rankings (loser is last)
    const remainingPlayers = this.state.players.filter(
      p => p.cards.length > 0 && !this.state.rankings.includes(p.id)
    );

    for (const player of remainingPlayers) {
      this.state.rankings.push(player.id);
    }

    // Update session stats - position-based scoring (higher is better)
    // Winner gets (n-1) points, 2nd gets (n-2), ..., loser gets 0
    const totalPlayers = this.state.rankings.length;
    for (let i = 0; i < this.state.rankings.length; i++) {
      const playerId = this.state.rankings[i];
      const points = totalPlayers - 1 - i; // 1st gets n-1, 2nd gets n-2, etc.
      this.state.sessionStats[playerId] = (this.state.sessionStats[playerId] || 0) + points;
    }

    this.state.gamesPlayed++;
    this.state.status = 'finished';

    this.broadcastAction({
      type: 'game_ended',
      playerId: this.state.rankings[0],
      timestamp: Date.now(),
    });
  }

  private handlePlayAgain(playerId: string) {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player?.isHost) {
      return { error: 'Only the host can start a new game' };
    }

    if (this.state.status !== 'finished') {
      return { error: 'Game is not finished yet' };
    }

    // Reset game state but keep players and session stats
    this.state.status = 'waiting';
    this.state.deck = [];
    this.state.discardPile = [];
    this.state.pendingPenalty = 0;
    this.state.activeSuit = null;
    this.state.skippedPlayerId = null;
    this.state.rankings = [];
    this.state.lastAction = null;

    for (const p of this.state.players) {
      p.cards = [];
    }

    // Auto-start the new game
    return this.startGame();
  }

  private handleLeaveGame(playerId: string) {
    const playerIndex = this.state.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      return { error: 'Player not found' };
    }

    const player = this.state.players[playerIndex];
    const wasCurrentPlayer = this.state.currentPlayerIndex === playerIndex;
    const wasHost = player.isHost;

    if (this.state.status === 'playing') {
      // Return player's cards to deck and shuffle
      if (player.cards.length > 0) {
        this.state.deck.push(...player.cards);
        this.state.deck = shuffleDeck(this.state.deck);
      }

      // If it was their turn, clear timer and advance
      if (wasCurrentPlayer) {
        this.clearTurnTimer();
      }

      // Broadcast forfeit message
      this.broadcast({
        type: 'playerForfeited',
        playerId: player.id,
        playerName: player.name,
      });

      // Remove player from game
      this.state.players.splice(playerIndex, 1);

      // Adjust current player index if needed
      if (wasCurrentPlayer) {
        // If removed player was current, index now points to next player
        // But we need to ensure it's valid
        if (this.state.currentPlayerIndex >= this.state.players.length) {
          this.state.currentPlayerIndex = 0;
        }
        // Find next player with cards
        const playersWithCards = this.state.players.filter(p => p.cards.length > 0);
        if (playersWithCards.length > 0) {
          while (this.state.players[this.state.currentPlayerIndex]?.cards.length === 0) {
            this.state.currentPlayerIndex =
              (this.state.currentPlayerIndex + 1) % this.state.players.length;
          }
          this.startTurnTimer();
        }
      } else if (playerIndex < this.state.currentPlayerIndex) {
        // Player removed was before current, adjust index
        this.state.currentPlayerIndex--;
      }

      // Check if game should end (only 1 player left with cards)
      const playersWithCards = this.state.players.filter(p => p.cards.length > 0);
      if (playersWithCards.length <= 1) {
        this.endGame();
      }
    } else {
      // Waiting or finished - just remove
      this.state.players.splice(playerIndex, 1);
    }

    // Reassign host if needed
    if (wasHost && this.state.players.length > 0) {
      this.state.players[0].isHost = true;
    }

    // Remove from session stats
    delete this.state.sessionStats[playerId];

    return { success: true };
  }

  onConnect(conn: Party.Connection) {
    // Send current state to new connection
    const publicState = this.getPublicState();
    conn.send(JSON.stringify({
      type: 'state',
      state: publicState,
    } as ServerMessage));
  }

  onClose(conn: Party.Connection) {
    const player = this.state.players.find(p => p.id === conn.id);
    if (player) {
      player.connected = false;

      // If game is waiting and player leaves, remove them
      if (this.state.status === 'waiting') {
        this.state.players = this.state.players.filter(p => p.id !== conn.id);

        // Reassign host if needed
        if (player.isHost && this.state.players.length > 0) {
          this.state.players[0].isHost = true;
        }
      }

      this.broadcast({ type: 'playerLeft', playerId: conn.id });
      this.sendStateToAll();
    }
  }

  onMessage(message: string, sender: Party.Connection) {
    let parsed: ClientMessage;

    try {
      parsed = JSON.parse(message);
    } catch {
      this.sendToPlayer(sender.id, { type: 'error', message: 'Invalid message format' });
      return;
    }

    let result: { success?: boolean; error?: string } = {};

    switch (parsed.type) {
      case 'join': {
        // Check if already joined
        if (this.state.players.find(p => p.id === sender.id)) {
          // Reconnecting - just mark as connected
          const player = this.state.players.find(p => p.id === sender.id);
          if (player) {
            player.connected = true;
          }
        } else if (this.state.status !== 'waiting') {
          result = { error: 'Game already in progress' };
        } else if (this.state.players.length >= MAX_PLAYERS) {
          result = { error: 'Room is full' };
        } else {
          // Add new player
          const newPlayer: InternalPlayer = {
            id: sender.id,
            name: parsed.name || `Player ${this.state.players.length + 1}`,
            cards: [],
            cardCount: 0,
            isHost: this.state.players.length === 0,
            connected: true,
            color: this.getNextPlayerColor(),
          };

          this.state.players.push(newPlayer);
          this.state.sessionStats[sender.id] = 0;

          this.broadcast({
            type: 'playerJoined',
            player: {
              id: newPlayer.id,
              name: newPlayer.name,
              cardCount: 0,
              isHost: newPlayer.isHost,
              connected: true,
              color: newPlayer.color,
            },
          }, sender.id);

          result = { success: true };
        }
        break;
      }

      case 'start': {
        const player = this.state.players.find(p => p.id === sender.id);
        if (!player?.isHost) {
          result = { error: 'Only the host can start the game' };
        } else {
          result = this.startGame();
        }
        break;
      }

      case 'play': {
        result = this.handlePlayCard(sender.id, parsed.cardId, parsed.declaredSuit);
        break;
      }

      case 'draw': {
        result = this.handleDrawCard(sender.id);
        break;
      }

      case 'playAgain': {
        result = this.handlePlayAgain(sender.id);
        break;
      }

      case 'leave': {
        result = this.handleLeaveGame(sender.id);
        break;
      }

      case 'voiceNote': {
        const player = this.state.players.find(p => p.id === sender.id);
        if (player) {
          this.broadcast({
            type: 'voiceNote',
            voiceNote: {
              id: Math.random().toString(36).slice(2),
              senderId: sender.id,
              senderName: player.name,
              audio: parsed.audio,
              timestamp: Date.now(),
            },
          });
        }
        result = { success: true };
        break;
      }

      default:
        result = { error: 'Unknown message type' };
    }

    if (result.error) {
      this.sendToPlayer(sender.id, { type: 'error', message: result.error });
    } else {
      this.sendStateToAll();
    }
  }
}
