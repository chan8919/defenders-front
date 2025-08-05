# 서버 요청 사항 문서

## 개요
이 문서는 플레이어 이동 가능성 표시 기능 구현을 위해 서버에 요청해야 하는 사항들을 정리한 것입니다.

## 1. 플레이어 이동 가능성 표시 기능 관련 요청

### 1.1 새로운 API 엔드포인트 요청

#### 1.1.1 플레이어 이동 가능 지역 조회 API
```
GET /api/game/{gameId}/player/{playerId}/movable-regions
```

**요청 파라미터:**
- `gameId` (path): 게임 ID
- `playerId` (path): 플레이어 ID

**응답 형식:**
```json
{
  "success": true,
  "data": {
    "movableRegions": [
      {
        "regionId": "2",
        "regionName": "스톤헤이븐",
        "moveCost": 1,
        "path": ["1", "2"]
      },
      {
        "regionId": "6",
        "regionName": "다크우드",
        "moveCost": 2,
        "path": ["1", "6"]
      }
    ],
    "currentActionPoints": 3,
    "maxActionPoints": 5
  }
}
```

#### 1.1.2 특정 지역으로의 이동 비용 조회 API
```
GET /api/game/{gameId}/player/{playerId}/move-cost/{regionId}
```

**요청 파라미터:**
- `gameId` (path): 게임 ID
- `playerId` (path): 플레이어 ID
- `regionId` (path): 목표 지역 ID

**응답 형식:**
```json
{
  "success": true,
  "data": {
    "regionId": "3",
    "regionName": "그레인할로우",
    "moveCost": 2,
    "path": ["1", "2", "3"],
    "canMove": true,
    "remainingActionPoints": 1
  }
}
```

### 1.2 기존 API 응답 확장 요청

#### 1.2.1 게임 상태 조회 API 응답 확장
기존 `GET /api/game/{gameId}/status` 응답에 다음 필드 추가:

```json
{
  "success": true,
  "data": {
    "gameState": {
      // ... 기존 필드들
      "currentPlayer": {
        "id": "player1",
        "name": "플레이어1",
        "currentRegion": "1",
        "actionPoints": 3,
        "maxActionPoints": 5,
        "movableRegions": [
          {
            "regionId": "2",
            "regionName": "스톤헤이븐",
            "moveCost": 1
          }
        ]
      }
    }
  }
}
```

#### 1.2.2 지역 정보 조회 API 응답 확장
기존 `GET /api/game/{gameId}/regions` 응답에 다음 필드 추가:

```json
{
  "success": true,
  "data": {
    "regions": [
      {
        "regionId": "1",
        "regionName": "브라이우드",
        "x": 80,
        "y": 60,
        "radius": 8,
        "color": "#4ade80",
        "connectedRegions": ["2", "6"],
        "isMovable": false,
        "moveCost": null,
        "isCurrentRegion": true
      }
    ]
  }
}
```

### 1.3 실시간 업데이트 요청

#### 1.3.1 WebSocket 이벤트 추가
다음 WebSocket 이벤트들을 추가하여 실시간 업데이트 지원:

```json
// 플레이어 이동 시
{
  "type": "player_moved",
  "data": {
    "playerId": "player1",
    "fromRegion": "1",
    "toRegion": "2",
    "actionPointsSpent": 1,
    "remainingActionPoints": 2,
    "movableRegions": [...]
  }
}

// 행동 포인트 변경 시
{
  "type": "action_points_changed",
  "data": {
    "playerId": "player1",
    "actionPoints": 2,
    "maxActionPoints": 5,
    "movableRegions": [...]
  }
}
```

## 2. 데이터 구조 요청

### 2.1 새로운 데이터 타입 정의

#### 2.1.1 이동 가능 지역 정보
```typescript
interface MovableRegion {
  regionId: string;
  regionName: string;
  moveCost: number;
  path: string[];
  isReachable: boolean;
}
```

#### 2.1.2 이동 경로 정보
```typescript
interface MovePath {
  startRegion: string;
  targetRegion: string;
  path: string[];
  distance: number;
  cost: number;
}
```

### 2.2 기존 데이터 타입 확장

#### 2.2.1 플레이어 정보 확장
```typescript
interface Player {
  // ... 기존 필드들
  movableRegions: MovableRegion[];
  maxMoveDistance: number;
}
```

## 3. 성능 최적화 요청

### 3.1 캐싱 전략
- 이동 가능 지역 계산 결과를 서버에서 캐싱
- 플레이어 상태 변경 시에만 재계산
- Redis나 메모리 캐시 활용

### 3.2 계산 최적화
- BFS 알고리즘 최적화
- 경로 계산 결과 재사용
- 배치 처리로 여러 플레이어의 이동 가능 지역 동시 계산

## 4. 에러 처리 요청

### 4.1 새로운 에러 코드
```json
{
  "error": {
    "code": "INVALID_MOVE",
    "message": "해당 지역으로 이동할 수 없습니다.",
    "details": {
      "playerId": "player1",
      "targetRegion": "5",
      "requiredActionPoints": 3,
      "availableActionPoints": 1
    }
  }
}
```

### 4.2 유효성 검사
- 플레이어가 존재하는지 확인
- 지역이 존재하는지 확인
- 이동 가능한 경로가 있는지 확인
- 충분한 행동 포인트가 있는지 확인

## 5. 보안 요청

### 5.1 권한 검사
- 플레이어가 해당 게임에 참여하고 있는지 확인
- 현재 턴인 플레이어만 이동 가능 지역 조회 가능
- 게임이 진행 중인 상태인지 확인

### 5.2 데이터 무결성
- 서버에서 계산한 이동 가능 지역과 클라이언트 계산 결과 검증
- 부정 행위 방지를 위한 서버 측 검증 강화

## 6. 테스트 요청

### 6.1 단위 테스트
- 이동 가능 지역 계산 로직 테스트
- 경로 계산 알고리즘 테스트
- 에러 케이스 처리 테스트

### 6.2 통합 테스트
- API 엔드포인트 동작 테스트
- WebSocket 이벤트 전송 테스트
- 실시간 업데이트 동작 테스트

## 7. 문서화 요청

### 7.1 API 문서 업데이트
- 새로운 엔드포인트 문서 추가
- 기존 API 응답 형식 변경 사항 문서화
- WebSocket 이벤트 문서 추가

### 7.2 예제 코드 제공
- 클라이언트에서 API 호출 예제
- WebSocket 연결 및 이벤트 처리 예제
- 에러 처리 예제

## 8. 배포 계획

### 8.1 단계별 배포
1. **1단계**: 새로운 API 엔드포인트 추가
2. **2단계**: 기존 API 응답 확장
3. **3단계**: WebSocket 이벤트 추가
4. **4단계**: 성능 최적화 적용

### 8.2 롤백 계획
- 각 단계별 롤백 방법 정의
- 데이터 호환성 보장
- 클라이언트 버전 관리

## 9. 모니터링 요청

### 9.1 성능 모니터링
- API 응답 시간 측정
- 이동 가능 지역 계산 시간 측정
- 메모리 사용량 모니터링

### 9.2 에러 모니터링
- API 에러율 측정
- WebSocket 연결 상태 모니터링
- 클라이언트 에러 로그 수집

## 10. 결론

이 문서에 명시된 요청 사항들이 구현되면, 클라이언트에서 플레이어 이동 가능성 표시 기능을 완전히 구현할 수 있습니다. 서버 팀과 협의하여 우선순위를 정하고 단계적으로 구현해 나가는 것을 권장합니다. 