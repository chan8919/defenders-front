# 플레이어 이동 가능성 표시 기능 문서

## 개요
이 문서는 웹 보드 게임에서 플레이어의 이동 가능성을 시각적으로 표시하는 기능에 대한 기술 명세서입니다.

## 1. 기능 개요

### 1.1 목적
- 현재 플레이어가 행동 포인트를 사용하여 이동할 수 있는 지역들을 시각적으로 표시
- 플레이어가 게임 전략을 수립할 때 도움을 주는 UI/UX 기능
- 게임의 접근성과 사용자 경험 향상

### 1.2 핵심 기능
- **이동 가능 지역 하이라이트**: 행동 포인트 내에서 도달 가능한 지역들을 시각적으로 표시
- **최단 경로 계산**: BFS 알고리즘을 사용한 최단 거리 계산
- **실시간 업데이트**: 플레이어의 행동 포인트 변화에 따른 실시간 표시 업데이트

## 2. 기술적 구현

### 2.1 데이터 구조

#### 2.1.1 지역 정보 (IRegion)
```typescript
interface IRegion {
    regionId: string;           // 지역 고유 ID
    regionName: string;         // 지역 이름
    regionDescription: string;  // 지역 설명
    regionImageUrl: string;     // 지역 이미지 URL
    x: number;                  // 화면상 X 좌표
    y: number;                  // 화면상 Y 좌표
    radius: number;             // 지역 반지름
    color: string;              // 지역 색상
    connectedRegions: string[]; // 연결된 지역 ID 배열
}
```

#### 2.1.2 플레이어 정보 (IPlayer)
```typescript
interface IPlayer {
    id: string;                 // 플레이어 고유 ID
    name: string;               // 플레이어 이름
    currentRegion: string;      // 현재 위치한 지역 ID
    actionPoints: number;       // 현재 행동 포인트
    maxActionPoints: number;    // 최대 행동 포인트
    isCurrentTurn: boolean;     // 현재 턴 여부
    // ... 기타 속성들
}
```

### 2.2 핵심 알고리즘

#### 2.2.1 최단 경로 계산 (BFS)
```typescript
static calculateShortestPath(
    startRegion: string, 
    targetRegion: string, 
    regions: IRegion[]
): number {
    if (startRegion === targetRegion) return 0;
    
    const queue: { regionId: string; distance: number }[] = [
        { regionId: startRegion, distance: 0 }
    ];
    const visited = new Set<string>();
    
    while (queue.length > 0) {
        const { regionId, distance } = queue.shift()!;
        
        if (regionId === targetRegion) {
            return distance;
        }
        
        if (visited.has(regionId)) continue;
        visited.add(regionId);
        
        const region = regions.find(r => r.regionId === regionId);
        if (!region) continue;
        
        for (const connectedId of region.connectedRegions) {
            if (!visited.has(connectedId)) {
                queue.push({ regionId: connectedId, distance: distance + 1 });
            }
        }
    }
    
    return Infinity;
}
```

#### 2.2.2 이동 가능 여부 확인
```typescript
static canMoveToRegion(
    player: IPlayer, 
    targetRegionId: string, 
    regions: IRegion[]
): boolean {
    const distance = this.calculateShortestPath(
        player.currentRegion, 
        targetRegionId, 
        regions
    );
    return distance <= player.actionPoints;
}
```

### 2.3 이동 가능 지역 계산 로직

#### 2.3.1 전체 이동 가능 지역 찾기
```typescript
static getMovableRegions(
    player: IPlayer, 
    regions: IRegion[]
): IRegion[] {
    return regions.filter(region => 
        region.regionId !== player.currentRegion && 
        this.canMoveToRegion(player, region.regionId, regions)
    );
}
```

#### 2.3.2 이동 비용 계산
```typescript
static getMoveCost(
    player: IPlayer, 
    targetRegionId: string, 
    regions: IRegion[]
): number {
    return this.calculateShortestPath(
        player.currentRegion, 
        targetRegionId, 
        regions
    );
}
```

## 3. UI/UX 구현 가이드

### 3.1 시각적 표시 방법

#### 3.1.1 이동 가능 지역 하이라이트
- **색상**: 반투명한 녹색 오버레이 (#4ade80 with 0.3 opacity)
- **애니메이션**: 부드러운 페이드 인/아웃 효과
- **테두리**: 굵은 테두리로 강조 표시

#### 3.1.2 이동 불가능 지역 표시
- **색상**: 반투명한 회색 오버레이 (#6b7280 with 0.3 opacity)
- **아이콘**: 잠금 아이콘 표시

#### 3.1.3 현재 위치 표시
- **색상**: 밝은 파란색 테두리 (#3b82f6)
- **크기**: 약간 확대된 표시

### 3.2 인터랙션 요소

#### 3.2.1 호버 효과
- 이동 가능 지역에 마우스 오버 시 툴팁 표시
- 이동 비용 정보 표시
- 예상 경로 미리보기

#### 3.2.2 클릭 이벤트
- 이동 가능 지역 클릭 시 이동 확인 다이얼로그
- 이동 실행 시 시각적 피드백

### 3.3 정보 표시

#### 3.3.1 툴팁 정보
```
이동 비용: 2 AP
예상 경로: 브라이우드 → 스톤헤이븐 → 그레인할로우
도달 가능: 예
```

#### 3.3.2 상태 표시
- 현재 행동 포인트: 3/5
- 이동 가능 지역 수: 4개
- 최대 이동 거리: 3 지역

## 4. 구현 예시

### 4.1 React 컴포넌트 구조

```typescript
interface MovementDisplayProps {
    player: IPlayer;
    regions: IRegion[];
    onRegionClick: (regionId: string) => void;
}

const MovementDisplay: React.FC<MovementDisplayProps> = ({
    player,
    regions,
    onRegionClick
}) => {
    const movableRegions = GameLogic.getMovableRegions(player, regions);
    
    return (
        <div className="movement-display">
            {regions.map(region => {
                const isMovable = movableRegions.some(r => r.regionId === region.regionId);
                const isCurrentRegion = region.regionId === player.currentRegion;
                const moveCost = GameLogic.getMoveCost(player, region.regionId, regions);
                
                return (
                    <RegionNode
                        key={region.regionId}
                        region={region}
                        isMovable={isMovable}
                        isCurrentRegion={isCurrentRegion}
                        moveCost={moveCost}
                        onClick={() => onRegionClick(region.regionId)}
                    />
                );
            })}
        </div>
    );
};
```

### 4.2 CSS 스타일링

```css
.movable-region {
    background-color: rgba(74, 222, 128, 0.3);
    border: 3px solid #4ade80;
    animation: fadeIn 0.3s ease-in-out;
}

.immovable-region {
    background-color: rgba(107, 114, 128, 0.3);
    border: 2px solid #6b7280;
    opacity: 0.6;
}

.current-region {
    border: 4px solid #3b82f6;
    transform: scale(1.1);
    z-index: 10;
}

.region-tooltip {
    position: absolute;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 12px;
    pointer-events: none;
    z-index: 1000;
}

@keyframes fadeIn {
    from { opacity: 0; transform: scale(0.9); }
    to { opacity: 1; transform: scale(1); }
}
```

## 5. 성능 최적화

### 5.1 계산 최적화
- **메모이제이션**: 동일한 경로 계산 결과 캐싱
- **지연 계산**: 필요한 시점에만 계산 수행
- **부분 업데이트**: 변경된 부분만 재계산

### 5.2 렌더링 최적화
- **React.memo**: 불필요한 리렌더링 방지
- **useMemo**: 계산 결과 메모이제이션
- **useCallback**: 이벤트 핸들러 메모이제이션

## 6. 테스트 케이스

### 6.1 단위 테스트
```typescript
describe('Movement Logic Tests', () => {
    test('should calculate shortest path correctly', () => {
        const distance = GameLogic.calculateShortestPath('1', '3', regions);
        expect(distance).toBe(2);
    });
    
    test('should determine movable regions correctly', () => {
        const movable = GameLogic.getMovableRegions(player, regions);
        expect(movable.length).toBe(4);
    });
    
    test('should handle edge cases', () => {
        // 같은 지역으로의 이동
        const sameRegion = GameLogic.canMoveToRegion(player, player.currentRegion, regions);
        expect(sameRegion).toBe(false);
        
        // 행동 포인트가 0인 경우
        const zeroAPPlayer = { ...player, actionPoints: 0 };
        const canMove = GameLogic.canMoveToRegion(zeroAPPlayer, '2', regions);
        expect(canMove).toBe(false);
    });
});
```

### 6.2 통합 테스트
- 플레이어 이동 시 UI 업데이트 확인
- 행동 포인트 소모 시 이동 가능 지역 변화 확인
- 턴 변경 시 이동 가능 지역 초기화 확인

## 7. 확장 가능성

### 7.1 추가 기능
- **경로 표시**: 최단 경로를 시각적으로 표시
- **예측 이동**: 다음 턴의 이동 가능 지역 미리보기
- **전략적 표시**: 특정 목적지까지의 경로 하이라이트

### 7.2 접근성 개선
- **키보드 네비게이션**: 방향키로 이동 가능 지역 탐색
- **스크린 리더 지원**: 이동 가능 지역 정보 음성 안내
- **고대비 모드**: 색상 대신 패턴으로 구분

## 8. 결론

플레이어 이동 가능성 표시 기능은 게임의 사용자 경험을 크게 향상시키는 핵심 기능입니다. BFS 알고리즘을 기반으로 한 정확한 경로 계산과 직관적인 시각적 피드백을 통해 플레이어가 전략적 판단을 내릴 수 있도록 도와줍니다.

이 문서는 구현 시 참고할 수 있는 상세한 기술 명세를 제공하며, 향후 기능 확장이나 개선 시에도 유용한 가이드라인이 될 것입니다. 