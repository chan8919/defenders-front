import { useState, useEffect, useCallback } from 'react';
import { socketClient } from '../utils/apiClient';
import { API_CONFIG } from '../constants/api';

interface GameSession {
  sessionId: string;
  gameName: string;
  maxPlayers: number;
  currentPlayers: number;
  players: GamePlayer[];
  status: 'waiting' | 'playing' | 'finished';
}

interface GamePlayer {
  playerId: string;
  playerName: string;
  isHost: boolean;
}

interface UseGameSessionProps {
  sessionId: string;
  playerId: string;
  playerName: string;
  isHost?: boolean;
}

interface UseGameSessionReturn {
  // 상태
  session: GameSession | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  
  // 액션
  joinSession: () => Promise<void>;
  startGame: () => Promise<void>;
  sendGameAction: (actionType: string, actionData: any) => Promise<void>;
  leaveSession: () => void;
  
  // 이벤트 핸들러
  onPlayerJoined: (callback: (player: GamePlayer) => void) => void;
  onPlayerLeft: (callback: (player: GamePlayer) => void) => void;
  onGameStarted: (callback: (gameData: any) => void) => void;
  onGameActionResult: (callback: (result: any) => void) => void;
  onError: (callback: (error: string) => void) => void;
}

export const useGameSession = ({
  sessionId,
  playerId,
  playerName,
  isHost = false,
}: UseGameSessionProps): UseGameSessionReturn => {
  const [session, setSession] = useState<GameSession | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Socket.io 연결
  const connectSocket = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      await socketClient.connect();
      setIsConnected(true);
      
      console.log('Socket.io connected successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '연결에 실패했습니다.';
      setError(errorMessage);
      console.error('Socket.io connection failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 게임 세션 참가
  const joinSession = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      if (!socketClient.isSocketConnected()) {
        await connectSocket();
      }

      await socketClient.joinGameSession(sessionId, playerId, playerName, isHost);
      
      console.log('Successfully joined game session');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '세션 참가에 실패했습니다.';
      setError(errorMessage);
      console.error('Failed to join session:', err);
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, playerId, playerName, isHost, connectSocket]);

  // 게임 시작
  const startGame = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      if (!isHost) {
        throw new Error('호스트만 게임을 시작할 수 있습니다.');
      }

      await socketClient.startGame();
      
      console.log('Game started successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '게임 시작에 실패했습니다.';
      setError(errorMessage);
      console.error('Failed to start game:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isHost]);

  // 게임 액션 전송
  const sendGameAction = useCallback(async (actionType: string, actionData: any) => {
    try {
      await socketClient.sendGameAction(actionType, actionData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '액션 전송에 실패했습니다.';
      setError(errorMessage);
      console.error('Failed to send game action:', err);
    }
  }, []);

  // 세션 나가기
  const leaveSession = useCallback(() => {
    socketClient.disconnect();
    setIsConnected(false);
    setSession(null);
    setError(null);
  }, []);

  // 이벤트 핸들러 설정
  const onPlayerJoined = useCallback((callback: (player: GamePlayer) => void) => {
    socketClient.on(API_CONFIG.SOCKET.EVENTS.PLAYER_JOINED, callback);
  }, []);

  const onPlayerLeft = useCallback((callback: (player: GamePlayer) => void) => {
    socketClient.on(API_CONFIG.SOCKET.EVENTS.PLAYER_LEFT, callback);
  }, []);

  const onGameStarted = useCallback((callback: (gameData: any) => void) => {
    socketClient.on(API_CONFIG.SOCKET.EVENTS.GAME_STARTED, callback);
  }, []);

  const onGameActionResult = useCallback((callback: (result: any) => void) => {
    socketClient.on(API_CONFIG.SOCKET.EVENTS.GAME_ACTION_RESULT, callback);
  }, []);

  const onError = useCallback((callback: (error: string) => void) => {
    socketClient.on(API_CONFIG.SOCKET.EVENTS.ERROR, (data) => {
      callback(data.message);
    });
  }, []);

  // 세션 정보 업데이트
  useEffect(() => {
    const handleSessionInfo = (data: GameSession) => {
      setSession(data);
    };

    socketClient.on(API_CONFIG.SOCKET.EVENTS.SESSION_INFO, handleSessionInfo);

    return () => {
      socketClient.off(API_CONFIG.SOCKET.EVENTS.SESSION_INFO, handleSessionInfo);
    };
  }, []);

  // 연결 상태 모니터링
  useEffect(() => {
    const checkConnection = () => {
      const connected = socketClient.isSocketConnected();
      setIsConnected(connected);
    };

    const interval = setInterval(checkConnection, 1000);
    
    return () => {
      clearInterval(interval);
    };
  }, []);

  // 컴포넌트 언마운트 시 연결 해제
  useEffect(() => {
    return () => {
      socketClient.disconnect();
    };
  }, []);

  return {
    // 상태
    session,
    isConnected,
    isLoading,
    error,
    
    // 액션
    joinSession,
    startGame,
    sendGameAction,
    leaveSession,
    
    // 이벤트 핸들러
    onPlayerJoined,
    onPlayerLeft,
    onGameStarted,
    onGameActionResult,
    onError,
  };
}; 