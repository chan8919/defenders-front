import React, { useState, useEffect } from 'react';
import { useGameSession } from '../hooks/useGameSession';

interface GameSessionProps {
  sessionId: string;
  playerId: string;
  playerName: string;
  isHost?: boolean;
}

export const GameSession: React.FC<GameSessionProps> = ({
  sessionId,
  playerId,
  playerName,
  isHost = false,
}) => {
  const {
    session,
    isConnected,
    isLoading,
    error,
    joinSession,
    startGame,
    sendGameAction,
    leaveSession,
    onPlayerJoined,
    onPlayerLeft,
    onGameStarted,
    onGameActionResult,
    onError,
  } = useGameSession({
    sessionId,
    playerId,
    playerName,
    isHost,
  });

  const [gameStarted, setGameStarted] = useState(false);

  // 이벤트 핸들러 설정
  useEffect(() => {
    onPlayerJoined((player) => {
      console.log('새 플레이어 참가:', player.playerName);
      // UI 업데이트: 플레이어 목록 갱신
    });

    onPlayerLeft((player) => {
      console.log('플레이어 퇴장:', player.playerName);
      // UI 업데이트: 플레이어 목록 갱신
    });

    onGameStarted((gameData) => {
      console.log('게임 시작!', gameData);
      setGameStarted(true);
      // 게임 화면으로 전환
    });

    onGameActionResult((result) => {
      console.log('게임 액션 결과:', result);
      // 게임 상태 업데이트
    });

    onError((errorMessage) => {
      console.error('소켓 에러:', errorMessage);
      // 에러 메시지 표시
    });
  }, [onPlayerJoined, onPlayerLeft, onGameStarted, onGameActionResult, onError]);

  // 컴포넌트 마운트 시 세션 참가
  useEffect(() => {
    joinSession();
  }, [joinSession]);

  const handleStartGame = async () => {
    if (!isHost) {
      alert('호스트만 게임을 시작할 수 있습니다.');
      return;
    }
    
    try {
      await startGame();
    } catch (error) {
      console.error('게임 시작 실패:', error);
    }
  };

  const handleMoveAction = async () => {
    try {
      await sendGameAction('move', {
        regionId: '2',
        playerId: playerId,
      });
    } catch (error) {
      console.error('이동 액션 실패:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">연결 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <strong>에러:</strong> {error}
        </div>
        <button
          onClick={joinSession}
          className="mt-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          다시 시도
        </button>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4">게임 세션</h2>
        
        {/* 연결 상태 */}
        <div className="mb-4">
          <span className={`inline-block px-2 py-1 rounded text-sm ${
            isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {isConnected ? '연결됨' : '연결 안됨'}
          </span>
        </div>

        {/* 세션 정보 */}
        {session && (
          <div className="bg-gray-100 p-4 rounded mb-4">
            <h3 className="font-semibold mb-2">세션 정보</h3>
            <p><strong>게임명:</strong> {session.gameName}</p>
            <p><strong>상태:</strong> {session.status}</p>
            <p><strong>플레이어:</strong> {session.currentPlayers}/{session.maxPlayers}</p>
            
            {/* 플레이어 목록 */}
            <div className="mt-2">
              <strong>플레이어 목록:</strong>
              <ul className="list-disc list-inside">
                {session.players.map((player) => (
                  <li key={player.playerId} className="flex items-center">
                    {player.playerName}
                    {player.isHost && (
                      <span className="ml-2 bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">
                        호스트
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 액션 버튼들 */}
        <div className="space-y-2">
          {isHost && session?.status === 'waiting' && (
            <button
              onClick={handleStartGame}
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
            >
              게임 시작
            </button>
          )}

          {gameStarted && (
            <button
              onClick={handleMoveAction}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              이동 액션 테스트
            </button>
          )}

          <button
            onClick={leaveSession}
            className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          >
            세션 나가기
          </button>
        </div>
      </div>
    </div>
  );
}; 