# Socket.io 사용법 가이드

## 개요
이 문서는 게임 세션에 참여할 때 Socket.io를 사용하여 실시간 통신을 구현하는 방법을 설명합니다.

## 설치

### 1. Socket.io 클라이언트 설치
```bash
npm install socket.io-client
```

## 기본 사용법

### 1. 게임 세션 참가

```typescript
import { useGameSession } from '../hooks/useGameSession';

const MyComponent = () => {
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
    sessionId: '884AB3DB',
    playerId: 'player123',
    playerName: '플레이어1',
    isHost: true,
  });

  // 컴포넌트 마운트 시 세션 참가
  useEffect(() => {
    joinSession();
  }, [joinSession]);

  // 이벤트 핸들러 설정
  useEffect(() => {
    onPlayerJoined((player) => {
      console.log('새 플레이어 참가:', player.playerName);
    });

    onGameStarted((gameData) => {
      console.log('게임 시작!', gameData);
    });

    onError((errorMessage) => {
      console.error('소켓 에러:', errorMessage);
    });
  }, [onPlayerJoined, onGameStarted, onError]);

  return (
    <div>
      {isLoading && <div>연결 중...</div>}
      {error && <div>에러: {error}</div>}
      {isConnected && <div>연결됨</div>}
      
      {session && (
        <div>
          <h3>세션 정보</h3>
          <p>게임명: {session.gameName}</p>
          <p>상태: {session.status}</p>
          <p>플레이어: {session.currentPlayers}/{session.maxPlayers}</p>
        </div>
      )}
    </div>
  );
};
```

### 2. 게임 시작 (호스트만 가능)

```typescript
const handleStartGame = async () => {
  try {
    await startGame();
    console.log('게임이 시작되었습니다.');
  } catch (error) {
    console.error('게임 시작 실패:', error);
  }
};
```

### 3. 게임 액션 전송

```typescript
const handleMoveAction = async () => {
  try {
    await sendGameAction('move', {
      regionId: '2',
      playerId: 'player123',
    });
  } catch (error) {
    console.error('액션 전송 실패:', error);
  }
};
```

## 이벤트 처리

### 1. 플레이어 참가/퇴장 이벤트

```typescript
useEffect(() => {
  onPlayerJoined((player) => {
    console.log('새 플레이어 참가:', player.playerName);
    // UI 업데이트: 플레이어 목록 갱신
  });

  onPlayerLeft((player) => {
    console.log('플레이어 퇴장:', player.playerName);
    // UI 업데이트: 플레이어 목록 갱신
  });
}, [onPlayerJoined, onPlayerLeft]);
```

### 2. 게임 시작 이벤트

```typescript
useEffect(() => {
  onGameStarted((gameData) => {
    console.log('게임 시작!', gameData);
    // 게임 화면으로 전환
    // 게임 데이터로 초기화
  });
}, [onGameStarted]);
```

### 3. 게임 액션 결과 이벤트

```typescript
useEffect(() => {
  onGameActionResult((result) => {
    console.log('게임 액션 결과:', result);
    // 게임 상태 업데이트
  });
}, [onGameActionResult]);
```

### 4. 에러 처리

```typescript
useEffect(() => {
  onError((errorMessage) => {
    console.error('소켓 에러:', errorMessage);
    // 에러 메시지 표시
  });
}, [onError]);
```

## 상태 관리

### 1. 연결 상태 확인

```typescript
const { isConnected, isLoading, error } = useGameSession({...});

if (isLoading) {
  return <div>연결 중...</div>;
}

if (error) {
  return <div>에러: {error}</div>;
}

if (!isConnected) {
  return <div>연결되지 않음</div>;
}
```

### 2. 세션 정보 활용

```typescript
const { session } = useGameSession({...});

if (session) {
  return (
    <div>
      <h3>세션 정보</h3>
      <p>게임명: {session.gameName}</p>
      <p>상태: {session.status}</p>
      <p>플레이어: {session.currentPlayers}/{session.maxPlayers}</p>
      
      {/* 플레이어 목록 */}
      <ul>
        {session.players.map((player) => (
          <li key={player.playerId}>
            {player.playerName}
            {player.isHost && <span>(호스트)</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## 완전한 예시 컴포넌트

```typescript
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
    });

    onPlayerLeft((player) => {
      console.log('플레이어 퇴장:', player.playerName);
    });

    onGameStarted((gameData) => {
      console.log('게임 시작!', gameData);
      setGameStarted(true);
    });

    onGameActionResult((result) => {
      console.log('게임 액션 결과:', result);
    });

    onError((errorMessage) => {
      console.error('소켓 에러:', errorMessage);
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
    return <div>연결 중...</div>;
  }

  if (error) {
    return (
      <div>
        <div>에러: {error}</div>
        <button onClick={joinSession}>다시 시도</button>
      </div>
    );
  }

  return (
    <div>
      <h2>게임 세션</h2>
      
      {/* 연결 상태 */}
      <div>
        <span className={isConnected ? 'connected' : 'disconnected'}>
          {isConnected ? '연결됨' : '연결 안됨'}
        </span>
      </div>

      {/* 세션 정보 */}
      {session && (
        <div>
          <h3>세션 정보</h3>
          <p>게임명: {session.gameName}</p>
          <p>상태: {session.status}</p>
          <p>플레이어: {session.currentPlayers}/{session.maxPlayers}</p>
        </div>
      )}

      {/* 액션 버튼들 */}
      <div>
        {isHost && session?.status === 'waiting' && (
          <button onClick={handleStartGame}>
            게임 시작
          </button>
        )}

        {gameStarted && (
          <button onClick={handleMoveAction}>
            이동 액션 테스트
          </button>
        )}

        <button onClick={leaveSession}>
          세션 나가기
        </button>
      </div>
    </div>
  );
};
```

## 주의사항

1. **연결 상태 확인**: Socket.io 연결이 완료된 후에만 이벤트를 수신할 수 있습니다.

2. **에러 처리**: 네트워크 오류나 서버 오류에 대한 적절한 에러 처리가 필요합니다.

3. **이벤트 리스너 정리**: 컴포넌트 언마운트 시 이벤트 리스너가 자동으로 정리됩니다.

4. **재연결**: Socket.io는 자동으로 재연결을 시도합니다.

5. **세션 관리**: 게임 세션에 참가한 후에만 게임 액션을 전송할 수 있습니다.

## 서버 요구사항

이 클라이언트는 다음 서버 API를 요구합니다:

- Socket.io 서버 (`http://localhost:3000`)
- 게임 세션 관리 API
- 실시간 이벤트 브로드캐스팅

서버 구현은 `docs/SOCKET_API.md` 문서를 참조하세요. 