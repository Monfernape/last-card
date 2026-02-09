'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { usePartySocket } from '@/hooks/usePartySocket';
import { useGameStore } from '@/stores/gameStore';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { Lobby } from '@/components/lobby/Lobby';
import { GameBoard3D } from '@/components/game/GameBoard3D';
import { Loader2 } from 'lucide-react';

interface RoomPageProps {
  params: Promise<{ code: string }>;
}

function RoomContent({ roomCode }: { roomCode: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [playerName, setPlayerName] = useState<string | null>(null);

  const gameState = useGameStore((state) => state.gameState);

  const { isConnecting, join, startGame, playCard, drawCard, playAgain, leaveGame, sendVoiceNote } =
    usePartySocket({
      roomCode,
      onConnect: () => {
        // Auto-join when connected
        if (playerName) {
          join(playerName);
        }
      },
      onDisconnect: () => {
        showToast('warning', 'Disconnected from server');
      },
      onError: (error) => {
        showToast('error', error);
      },
    });

  // Handle leave game - go back to home
  const handleLeaveGame = () => {
    leaveGame();
    router.push('/');
  };

  // Get player name from sessionStorage
  useEffect(() => {
    const name = sessionStorage.getItem('playerName');
    if (!name) {
      router.push('/');
      return;
    }
    setPlayerName(name);
  }, [router]);

  // Join when we have a name and are connected
  useEffect(() => {
    if (playerName && !isConnecting) {
      join(playerName);
    }
  }, [playerName, isConnecting, join]);

  if (!playerName || isConnecting) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-active animate-spin" />
        <p className="mt-4 text-foreground/60">Connecting to room...</p>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-active animate-spin" />
        <p className="mt-4 text-foreground/60">Loading game state...</p>
      </div>
    );
  }

  // Show lobby or game board based on game status
  if (gameState.status === 'waiting') {
    return <Lobby roomCode={roomCode} onStart={startGame} />;
  }

  return (
    <GameBoard3D
      onPlayCard={playCard}
      onDrawCard={drawCard}
      onPlayAgain={playAgain}
      onLeaveGame={handleLeaveGame}
      onSendVoiceNote={sendVoiceNote}
    />
  );
}

export default function RoomPage({ params }: RoomPageProps) {
  const { code } = use(params);

  return (
    <ToastProvider>
      <RoomContent roomCode={code} />
    </ToastProvider>
  );
}
