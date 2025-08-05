// API 서버 설정
export const API_CONFIG = {
  // 개발 환경 서버 주소
  BASE_URL: 'http://localhost:3000',
  
  // API 엔드포인트 경로
  ENDPOINTS: {
    // 게임 세션 관련
    CREATE_GAME_SESSION: '/api/game/sessions',
    GET_GAME_SESSIONS: '/api/game/sessions',
    GET_GAME_SESSION: '/api/game/sessions/{sessionId}',
    
    // 게임 관련
    GAME_STATUS: '/api/game/{gameId}/status',
    GAME_REGIONS: '/api/game/{gameId}/regions',
    
    // 플레이어 이동 관련
    MOVABLE_REGIONS: '/api/game/{gameId}/player/{playerId}/movable-regions',
    MOVE_COST: '/api/game/{gameId}/player/{playerId}/move-cost/{regionId}',
    
    // 플레이어 행동 관련
    PLAYER_ACTIONS: '/api/game/{gameId}/player/{playerId}/actions',
    EXECUTE_ACTION: '/api/game/{gameId}/player/{playerId}/action',
    
    // 게임 이벤트
    GAME_EVENTS: '/api/game/{gameId}/events',
  },
  
  // Socket.io 설정
  SOCKET: {
    URL: 'http://localhost:3000',
    EVENTS: {
      // 클라이언트 → 서버 이벤트
      JOIN_GAME_SESSION: 'join-game-session',
      START_GAME: 'start-game',
      GAME_ACTION: 'game-action',
      
      // 서버 → 클라이언트 이벤트
      ERROR: 'error',
      SESSION_INFO: 'session-info',
      PLAYER_JOINED: 'player-joined',
      PLAYER_LEFT: 'player-left',
      GAME_STARTED: 'game-started',
      GAME_ACTION_RESULT: 'game-action-result',
      
      // 게임 상태 업데이트 이벤트
      PLAYER_MOVED: 'player_moved',
      ACTION_POINTS_CHANGED: 'action_points_changed',
      GAME_STATE_UPDATED: 'game_state_updated',
      TURN_CHANGED: 'turn_changed',
      GAME_ENDED: 'game_ended',
    },
  },
  
  // HTTP 상태 코드
  STATUS_CODES: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
  },
  
  // 에러 코드
  ERROR_CODES: {
    INVALID_MOVE: 'INVALID_MOVE',
    INSUFFICIENT_ACTION_POINTS: 'INSUFFICIENT_ACTION_POINTS',
    INVALID_PLAYER: 'INVALID_PLAYER',
    INVALID_REGION: 'INVALID_REGION',
    GAME_NOT_FOUND: 'GAME_NOT_FOUND',
    PLAYER_NOT_FOUND: 'PLAYER_NOT_FOUND',
  },
  
  // 요청 타임아웃 (밀리초)
  TIMEOUT: 10000,
  
  // 재시도 설정
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY: 1000, // 1초
  },
} as const;

// API URL 생성 헬퍼 함수
export const createApiUrl = (endpoint: string, params: Record<string, string>): string => {
  let url = `${API_CONFIG.BASE_URL}${endpoint}`;
  
  // URL 파라미터 치환
  Object.entries(params).forEach(([key, value]) => {
    url = url.replace(`{${key}}`, value);
  });
  
  return url;
};

// API 응답 타입
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

// 이동 가능 지역 타입
export interface MovableRegion {
  regionId: string;
  regionName: string;
  moveCost: number;
  path: string[];
  isReachable: boolean;
}

// 이동 비용 정보 타입
export interface MoveCostInfo {
  regionId: string;
  regionName: string;
  moveCost: number;
  path: string[];
  canMove: boolean;
  remainingActionPoints: number;
}

// WebSocket 이벤트 타입
export interface WebSocketEvent {
  type: string;
  data: any;
  timestamp: number;
}

// 플레이어 이동 이벤트 타입
export interface PlayerMovedEvent {
  playerId: string;
  fromRegion: string;
  toRegion: string;
  actionPointsSpent: number;
  remainingActionPoints: number;
  movableRegions: MovableRegion[];
}

// 행동 포인트 변경 이벤트 타입
export interface ActionPointsChangedEvent {
  playerId: string;
  actionPoints: number;
  maxActionPoints: number;
  movableRegions: MovableRegion[];
} 