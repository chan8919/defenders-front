import { API_CONFIG, createApiUrl } from '../constants/api';
import type { ApiResponse, MovableRegion, MoveCostInfo } from '../constants/api';
import { io, Socket } from 'socket.io-client';

// API 클라이언트 클래스
export class ApiClient {
  private static instance: ApiClient;
  private baseUrl: string;

  private constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
  }

  // 싱글톤 인스턴스 반환
  public static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  // 기본 HTTP 요청 함수
  private async request<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      timeout: API_CONFIG.TIMEOUT,
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      const response = await fetch(url, finalOptions);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data as ApiResponse<T>;
    } catch (error) {
      console.error('API request failed:', error);
      return {
        success: false,
        error: {
          code: 'NETWORK_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  // GET 요청
  private async get<T>(url: string): Promise<ApiResponse<T>> {
    return this.request<T>(url, { method: 'GET' });
  }

  // POST 요청
  private async post<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PUT 요청
  private async put<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE 요청
  private async delete<T>(url: string): Promise<ApiResponse<T>> {
    return this.request<T>(url, { method: 'DELETE' });
  }

  // 게임 상태 조회
  async getGameStatus(gameId: string): Promise<ApiResponse<any>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.GAME_STATUS, { gameId });
    return this.get(url);
  }

  // 게임 지역 정보 조회
  async getGameRegions(gameId: string): Promise<ApiResponse<any>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.GAME_REGIONS, { gameId });
    return this.get(url);
  }

  // 플레이어 이동 가능 지역 조회
  async getMovableRegions(gameId: string, playerId: string): Promise<ApiResponse<{
    movableRegions: MovableRegion[];
    currentActionPoints: number;
    maxActionPoints: number;
  }>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.MOVABLE_REGIONS, { gameId, playerId });
    return this.get(url);
  }

  // 특정 지역으로의 이동 비용 조회
  async getMoveCost(
    gameId: string, 
    playerId: string, 
    regionId: string
  ): Promise<ApiResponse<MoveCostInfo>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.MOVE_COST, { gameId, playerId, regionId });
    return this.get(url);
  }

  // 플레이어 행동 목록 조회
  async getPlayerActions(gameId: string, playerId: string): Promise<ApiResponse<any>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.PLAYER_ACTIONS, { gameId, playerId });
    return this.get(url);
  }

  // 플레이어 행동 실행
  async executeAction(
    gameId: string, 
    playerId: string, 
    actionData: any
  ): Promise<ApiResponse<any>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.EXECUTE_ACTION, { gameId, playerId });
    return this.post(url, actionData);
  }

  // 게임 이벤트 조회
  async getGameEvents(gameId: string): Promise<ApiResponse<any>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.GAME_EVENTS, { gameId });
    return this.get(url);
  }

  // 게임 세션 생성
  async createGameSession(sessionData: {
    gameName: string;
    maxPlayers: number;
    isPrivate: boolean;
    hostPlayer: {
      playerName: string;
    };
  }): Promise<ApiResponse<{
    sessionId: string;
    hostPlayer: {
      playerId: string;
      playerName: string;
    };
  }>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.CREATE_GAME_SESSION, {});
    return this.post(url, sessionData);
  }

  // 게임 세션 목록 조회
  async getGameSessions(): Promise<ApiResponse<{
    sessions: Array<{
      sessionId: string;
      gameName: string;
      maxPlayers: number;
      currentPlayers: number;
      status: string;
      isPrivate: boolean;
    }>;
  }>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.GET_GAME_SESSIONS, {});
    return this.get(url);
  }

  // 특정 게임 세션 조회
  async getGameSession(sessionId: string): Promise<ApiResponse<{
    sessionId: string;
    gameName: string;
    maxPlayers: number;
    currentPlayers: number;
    players: Array<{
      playerId: string;
      playerName: string;
      isHost: boolean;
    }>;
    status: string;
    isPrivate: boolean;
  }>> {
    const url = createApiUrl(API_CONFIG.ENDPOINTS.GET_GAME_SESSION, { sessionId });
    return this.get(url);
  }
}

// Socket.io 클라이언트 클래스
export class SocketClient {
  private socket: Socket | null = null;
  private isConnected = false;
  private sessionId: string | null = null;
  private playerId: string | null = null;
  private eventListeners: Map<string, Function[]> = new Map();

  constructor(private url: string) {}

  // Socket.io 연결
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.url, {
          transports: ['websocket', 'polling'],
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
        });

        this.socket.on('connect', () => {
          console.log('Socket.io connected');
          this.isConnected = true;
          resolve();
        });

        this.socket.on('disconnect', () => {
          console.log('Socket.io disconnected');
          this.isConnected = false;
        });

        this.socket.on('connect_error', (error) => {
          console.error('Socket.io connection error:', error);
          reject(error);
        });

        // 기본 이벤트 리스너 설정
        this.setupDefaultListeners();
      } catch (error) {
        reject(error);
      }
    });
  }

  // 기본 이벤트 리스너 설정
  private setupDefaultListeners() {
    if (!this.socket) return;

    // 에러 이벤트
    this.socket.on(API_CONFIG.SOCKET.EVENTS.ERROR, (data) => {
      console.error('Socket error:', data.message);
    });

    // 세션 정보 이벤트
    this.socket.on(API_CONFIG.SOCKET.EVENTS.SESSION_INFO, (data) => {
      console.log('Session info received:', data);
    });

    // 플레이어 참가 이벤트
    this.socket.on(API_CONFIG.SOCKET.EVENTS.PLAYER_JOINED, (data) => {
      console.log('Player joined:', data);
    });

    // 플레이어 퇴장 이벤트
    this.socket.on(API_CONFIG.SOCKET.EVENTS.PLAYER_LEFT, (data) => {
      console.log('Player left:', data);
    });

    // 게임 시작 이벤트
    this.socket.on(API_CONFIG.SOCKET.EVENTS.GAME_STARTED, (data) => {
      console.log('Game started:', data);
    });

    // 게임 액션 결과 이벤트
    this.socket.on(API_CONFIG.SOCKET.EVENTS.GAME_ACTION_RESULT, (data) => {
      console.log('Game action result:', data);
    });
  }

  // 게임 세션 참가
  joinGameSession(sessionId: string, playerId: string, playerName: string, isHost: boolean = false): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.isConnected) {
        reject(new Error('Socket is not connected'));
        return;
      }

      this.sessionId = sessionId;
      this.playerId = playerId;

      this.socket.emit(API_CONFIG.SOCKET.EVENTS.JOIN_GAME_SESSION, {
        sessionId,
        playerId,
        playerName,
        isHost,
      });

      // 세션 참가 성공/실패 처리
      const timeout = setTimeout(() => {
        reject(new Error('Join session timeout'));
      }, 5000);

      this.socket.once(API_CONFIG.SOCKET.EVENTS.SESSION_INFO, (data) => {
        clearTimeout(timeout);
        console.log('Successfully joined game session:', data);
        resolve();
      });

      this.socket.once(API_CONFIG.SOCKET.EVENTS.ERROR, (data) => {
        clearTimeout(timeout);
        reject(new Error(data.message));
      });
    });
  }

  // 게임 시작 요청 (호스트만 가능)
  startGame(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.isConnected || !this.sessionId || !this.playerId) {
        reject(new Error('Socket is not connected or session not joined'));
        return;
      }

      this.socket.emit(API_CONFIG.SOCKET.EVENTS.START_GAME, {
        sessionId: this.sessionId,
        playerId: this.playerId,
      });

      const timeout = setTimeout(() => {
        reject(new Error('Start game timeout'));
      }, 5000);

      this.socket.once(API_CONFIG.SOCKET.EVENTS.GAME_STARTED, (data) => {
        clearTimeout(timeout);
        console.log('Game started successfully:', data);
        resolve();
      });

      this.socket.once(API_CONFIG.SOCKET.EVENTS.ERROR, (data) => {
        clearTimeout(timeout);
        reject(new Error(data.message));
      });
    });
  }

  // 게임 액션 전송
  sendGameAction(actionType: string, actionData: any): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.isConnected || !this.sessionId) {
        reject(new Error('Socket is not connected or session not joined'));
        return;
      }

      this.socket.emit(API_CONFIG.SOCKET.EVENTS.GAME_ACTION, {
        sessionId: this.sessionId,
        actionType,
        actionData,
      });

      resolve();
    });
  }

  // 이벤트 리스너 추가
  on(eventType: string, callback: Function) {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    this.eventListeners.get(eventType)?.push(callback);

    if (this.socket) {
      this.socket.on(eventType, callback);
    }
  }

  // 이벤트 리스너 제거
  off(eventType: string, callback: Function) {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }

    if (this.socket) {
      this.socket.off(eventType, callback);
    }
  }

  // 연결 상태 확인
  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  // 세션 정보 가져오기
  getSessionInfo(): { sessionId: string | null; playerId: string | null } {
    return {
      sessionId: this.sessionId,
      playerId: this.playerId,
    };
  }

  // 연결 해제
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.sessionId = null;
      this.playerId = null;
    }
  }
}

// API 클라이언트 인스턴스 생성
export const apiClient = ApiClient.getInstance();

// Socket.io 클라이언트 인스턴스 생성
export const socketClient = new SocketClient(API_CONFIG.SOCKET.URL); 