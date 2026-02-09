'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import PartySocket from 'partysocket';
import { ClientMessage, ServerMessage, Suit } from '@/lib/types';
import { useGameStore } from '@/stores/gameStore';

const PARTYKIT_HOST = process.env.NEXT_PUBLIC_PARTYKIT_HOST || 'localhost:1999';

interface UsePartySocketOptions {
  roomCode: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: string) => void;
}

export function usePartySocket({ roomCode, onConnect, onDisconnect, onError }: UsePartySocketOptions) {
  const socketRef = useRef<PartySocket | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const connectedRoomRef = useRef<string | null>(null);

  // Store callbacks in refs to avoid triggering effect re-runs
  const callbacksRef = useRef({ onConnect, onDisconnect, onError });
  useEffect(() => {
    callbacksRef.current = { onConnect, onDisconnect, onError };
  }, [onConnect, onDisconnect, onError]);

  // Send message to server
  const send = useCallback((message: ClientMessage) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(message));
    }
  }, []);

  // Game actions
  const join = useCallback((name: string) => {
    send({ type: 'join', name });
  }, [send]);

  const startGame = useCallback(() => {
    send({ type: 'start' });
  }, [send]);

  const playCard = useCallback((cardId: string, declaredSuit?: Suit) => {
    send({ type: 'play', cardId, declaredSuit });
  }, [send]);

  const drawCard = useCallback(() => {
    send({ type: 'draw' });
  }, [send]);

  const playAgain = useCallback(() => {
    send({ type: 'playAgain' });
  }, [send]);

  const leaveGame = useCallback(() => {
    send({ type: 'leave' });
  }, [send]);

  const sendVoiceNote = useCallback((audio: string) => {
    send({ type: 'voiceNote', audio });
  }, [send]);

  // Connect to PartyKit - only depends on roomCode
  useEffect(() => {
    if (!roomCode) return;

    // Prevent re-initializing for the same room
    if (connectedRoomRef.current === roomCode && socketRef.current) {
      return;
    }

    // Close existing socket if connecting to different room
    if (socketRef.current) {
      socketRef.current.close();
    }

    connectedRoomRef.current = roomCode;
    setIsConnecting(true);

    // Set room code in store (don't reset here to avoid re-render loops)
    useGameStore.getState().setRoomCode(roomCode);

    const socket = new PartySocket({
      host: PARTYKIT_HOST,
      room: roomCode,
    });

    socketRef.current = socket;

    socket.addEventListener('open', () => {
      const { setConnected, setPlayerId } = useGameStore.getState();
      setConnected(true);
      setPlayerId(socket.id);
      setIsConnecting(false);
      callbacksRef.current.onConnect?.();
    });

    socket.addEventListener('message', (event) => {
      try {
        const message: ServerMessage = JSON.parse(event.data);
        const { setGameState, handleAction, addRoast, addVoiceNote } = useGameStore.getState();

        switch (message.type) {
          case 'state':
            setGameState(message.state, message.yourCards);
            break;

          case 'action':
            handleAction(message.action);
            break;

          case 'error':
            callbacksRef.current.onError?.(message.message);
            break;

          case 'roast':
            addRoast(message.roast);
            break;

          case 'voiceNote':
            addVoiceNote(message.voiceNote);
            break;

          case 'playerJoined':
          case 'playerLeft':
          case 'playerForfeited':
            // State update will follow
            break;
        }
      } catch (error) {
        console.error('Failed to parse message:', error);
      }
    });

    socket.addEventListener('close', () => {
      const { setConnected } = useGameStore.getState();
      setConnected(false);
      setIsConnecting(false);
      callbacksRef.current.onDisconnect?.();
    });

    socket.addEventListener('error', () => {
      callbacksRef.current.onError?.('Connection error');
    });

    return () => {
      socket.close();
      connectedRoomRef.current = null;
    };
  }, [roomCode]); // Only depend on roomCode

  return {
    isConnecting,
    join,
    startGame,
    playCard,
    drawCard,
    playAgain,
    leaveGame,
    sendVoiceNote,
    send,
  };
}
