import React, { useState } from 'react';
import { GameCreation } from './GameCreation';
import { GameSession } from './GameSession';

type GameState = 'lobby' | 'creating' | 'session';

export const GameLobby: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('lobby');
  const [sessionInfo, setSessionInfo] = useState<{
    sessionId: string;
    playerId: string;
    playerName: string;
    isHost: boolean;
  } | null>(null);

  const handleGameCreated = (sessionId: string, playerId: string, playerName: string) => {
    setSessionInfo({
      sessionId,
      playerId,
      playerName,
      isHost: true,
    });
    setGameState('session');
  };

  const handleBackToLobby = () => {
    setGameState('lobby');
    setSessionInfo(null);
  };

  const handleCreateGame = () => {
    setGameState('creating');
  };

  const handleJoinGame = () => {
    // 게임 참가 로직 (세션 ID 입력 등)
    const sessionId = prompt('세션 ID를 입력하세요:');
    const playerName = prompt('플레이어명을 입력하세요:');
    
    if (sessionId && playerName) {
      setSessionInfo({
        sessionId,
        playerId: `player_${Date.now()}`, // 임시 플레이어 ID
        playerName,
        isHost: false,
      });
      setGameState('session');
    }
  };

  if (gameState === 'creating') {
    return (
      <div className="max-w-md mx-auto mt-8">
        <GameCreation onGameCreated={handleGameCreated} />
        <button
          onClick={() => setGameState('lobby')}
          className="mt-4 w-full py-2 px-4 bg-gray-500 text-white rounded-md hover:bg-gray-600"
        >
          뒤로 가기
        </button>
      </div>
    );
  }

  if (gameState === 'session' && sessionInfo) {
    return (
      <div className="max-w-4xl mx-auto mt-8">
        <GameSession
          sessionId={sessionInfo.sessionId}
          playerId={sessionInfo.playerId}
          playerName={sessionInfo.playerName}
          isHost={sessionInfo.isHost}
        />
        <button
          onClick={handleBackToLobby}
          className="mt-4 py-2 px-4 bg-gray-500 text-white rounded-md hover:bg-gray-600"
        >
          로비로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-3xl font-bold text-center mb-8">게임 로비</h1>
      
      <div className="space-y-4">
        <button
          onClick={handleCreateGame}
          className="w-full py-3 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
        >
          새 게임 생성
        </button>
        
        <button
          onClick={handleJoinGame}
          className="w-full py-3 px-4 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
        >
          기존 게임 참가
        </button>
      </div>

      <div className="mt-6 p-4 bg-gray-100 rounded-md">
        <h3 className="font-semibold mb-2">서버 정보</h3>
        <p className="text-sm text-gray-600">
          <strong>API 서버:</strong> localhost:3000
        </p>
        <p className="text-sm text-gray-600">
          <strong>Socket.io:</strong> localhost:3000
        </p>
      </div>
    </div>
  );
}; 