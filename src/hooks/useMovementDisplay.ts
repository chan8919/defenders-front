import { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient, socketClient } from '../utils/apiClient';
import { API_CONFIG } from '../constants/api';
import { MovableRegion, MoveCostInfo, PlayerMovedEvent, ActionPointsChangedEvent } from '../constants/api';
import { IPlayer, IRegion } from '../gameLogic';

interface UseMovementDisplayProps {
  gameId: string;
  playerId: string;
  currentPlayer: IPlayer;
  regions: IRegion[];
}

interface MovementDisplayState {
  movableRegions: MovableRegion[];
  isLoading: boolean;
  error: string | null;
  currentActionPoints: number;
  maxActionPoints: number;
}

export const useMovementDisplay = ({
  gameId,
  playerId,
  currentPlayer,
  regions,
}: UseMovementDisplayProps) => {
  const [state, setState] = useState<MovementDisplayState>({
    movableRegions: [],
    isLoading: false,
    error: null,
    currentActionPoints: currentPlayer.actionPoints,
    maxActionPoints: currentPlayer.maxActionPoints,
  });

  // 이동 가능 지역 조회
  const fetchMovableRegions = useCallback(async () => {
    if (!gameId || !playerId) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await apiClient.getMovableRegions(gameId, playerId);
      
      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          movableRegions: response.data.movableRegions,
          currentActionPoints: response.data.currentActionPoints,
          maxActionPoints: response.data.maxActionPoints,
          isLoading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error?.message || '이동 가능 지역을 불러오는데 실패했습니다.',
          isLoading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: '네트워크 오류가 발생했습니다.',
        isLoading: false,
      }));
    }
  }, [gameId, playerId]);

  // 특정 지역으로의 이동 비용 조회
  const getMoveCost = useCallback(async (regionId: string): Promise<MoveCostInfo | null> => {
    if (!gameId || !playerId || !regionId) return null;

    try {
      const response = await apiClient.getMoveCost(gameId, playerId, regionId);
      
      if (response.success && response.data) {
        return response.data;
      } else {
        console.error('Failed to get move cost:', response.error);
        return null;
      }
    } catch (error) {
      console.error('Error getting move cost:', error);
      return null;
    }
  }, [gameId, playerId]);

  // Socket.io 이벤트 리스너 설정
  useEffect(() => {
    const handlePlayerMoved = (event: PlayerMovedEvent) => {
      if (event.playerId === playerId) {
        setState(prev => ({
          ...prev,
          movableRegions: event.movableRegions,
          currentActionPoints: event.remainingActionPoints,
        }));
      }
    };

    const handleActionPointsChanged = (event: ActionPointsChangedEvent) => {
      if (event.playerId === playerId) {
        setState(prev => ({
          ...prev,
          movableRegions: event.movableRegions,
          currentActionPoints: event.actionPoints,
          maxActionPoints: event.maxActionPoints,
        }));
      }
    };

    // Socket.io 이벤트 리스너 등록
    socketClient.on(API_CONFIG.SOCKET.EVENTS.PLAYER_MOVED, handlePlayerMoved);
    socketClient.on(API_CONFIG.SOCKET.EVENTS.ACTION_POINTS_CHANGED, handleActionPointsChanged);

    // 초기 데이터 로드
    fetchMovableRegions();

    // 클린업 함수
    return () => {
      socketClient.off(API_CONFIG.SOCKET.EVENTS.PLAYER_MOVED, handlePlayerMoved);
      socketClient.off(API_CONFIG.SOCKET.EVENTS.ACTION_POINTS_CHANGED, handleActionPointsChanged);
    };
  }, [gameId, playerId, fetchMovableRegions]);

  // 플레이어 상태 변경 시 이동 가능 지역 재조회
  useEffect(() => {
    fetchMovableRegions();
  }, [currentPlayer.currentRegion, currentPlayer.actionPoints, fetchMovableRegions]);

  // 지역별 이동 가능 여부 계산
  const regionMovementInfo = useMemo(() => {
    return regions.map(region => {
      const isCurrentRegion = region.regionId === currentPlayer.currentRegion;
      const movableRegion = state.movableRegions.find(mr => mr.regionId === region.regionId);
      
      return {
        region,
        isMovable: !!movableRegion,
        isCurrentRegion,
        moveCost: movableRegion?.moveCost || null,
        path: movableRegion?.path || [],
        isReachable: movableRegion?.isReachable || false,
      };
    });
  }, [regions, currentPlayer.currentRegion, state.movableRegions]);

  // 이동 가능 지역 수 계산
  const movableRegionCount = useMemo(() => {
    return state.movableRegions.length;
  }, [state.movableRegions]);

  // 최대 이동 거리 계산
  const maxMoveDistance = useMemo(() => {
    if (state.movableRegions.length === 0) return 0;
    return Math.max(...state.movableRegions.map(mr => mr.moveCost));
  }, [state.movableRegions]);

  // 에러 초기화
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // 수동 새로고침
  const refresh = useCallback(() => {
    fetchMovableRegions();
  }, [fetchMovableRegions]);

  return {
    // 상태
    movableRegions: state.movableRegions,
    regionMovementInfo,
    isLoading: state.isLoading,
    error: state.error,
    currentActionPoints: state.currentActionPoints,
    maxActionPoints: state.maxActionPoints,
    
    // 계산된 값들
    movableRegionCount,
    maxMoveDistance,
    
    // 액션들
    getMoveCost,
    clearError,
    refresh,
  };
}; 