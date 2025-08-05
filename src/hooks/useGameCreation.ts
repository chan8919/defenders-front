import { useState, useCallback } from 'react';
import { apiClient } from '../utils/apiClient';

interface CreateGameSessionData {
  gameName: string;
  maxPlayers: number;
  isPrivate: boolean;
  hostPlayer: {
    playerName: string;
  };
}

interface GameSessionResult {
  sessionId: string;
  hostPlayer: {
    playerId: string;
    playerName: string;
  };
}

interface UseGameCreationReturn {
  // 상태
  isLoading: boolean;
  error: string | null;
  
  // 액션
  createGameSession: (data: CreateGameSessionData) => Promise<GameSessionResult | null>;
  clearError: () => void;
}

export const useGameCreation = (): UseGameCreationReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 게임 세션 생성
  const createGameSession = useCallback(async (data: CreateGameSessionData): Promise<GameSessionResult | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiClient.createGameSession(data);
      
      if (response.success && response.data) {
        console.log('게임 세션이 성공적으로 생성되었습니다:', response.data);
        return response.data;
      } else {
        const errorMessage = response.error?.message || '게임 세션 생성에 실패했습니다.';
        setError(errorMessage);
        console.error('게임 세션 생성 실패:', response.error);
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '네트워크 오류가 발생했습니다.';
      setError(errorMessage);
      console.error('게임 세션 생성 중 오류:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 에러 초기화
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    createGameSession,
    clearError,
  };
}; 