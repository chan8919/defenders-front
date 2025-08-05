import React, { useState } from 'react';

// 타입 정의
interface IRegion {
    regionId: string;
    regionName: string;
    regionDescription: string;
    regionImageUrl: string;
    x: number;
    y: number;
    radius: number;
    color: string;
    connectedRegions: string[]; // 연결된 지역 ID들
}

// 적군 타입 정의 (펜데믹 스타일)
interface IEnemy {
    id: string;
    type: 'rebel' | 'invader' | 'outlaw'; // 반란군, 침략군, 무법자
    name: string;
    description: string;
    color: string; // 표시용 색상
}

// 망루 타입 정의
interface IWatchtower {
    regionId: string;
    isActive: boolean;
}

// 지역 카드 타입 정의
interface IRegionCard {
    id: string;
    regionId: string;
    regionName: string;
    color: string;
}

// 행동 타입 정의
interface IAction {
    id: string;
    name: string;
    description: string;
    actionPoints: number;
    isAvailable: boolean;
    type: 'move' | 'build' | 'eradicate' | 'combat' | 'share' | 'pass' | 'transfer' | 'watchtower_move' | 'end_turn';
}

// 정보 전달 타입 정의
interface ITransferAction {
    id: string;
    name: string;
    description: string;
    actionPoints: number;
    isAvailable: boolean;
    type: 'transfer';
    targetPlayer: IPlayer;
    cardType: 'rebel' | 'invader' | 'outlaw';
}

// 플레이어 상태 타입
interface IPlayer {
    id: string;
    name: string;
    currentRegion: string;
    actionPoints: number;
    maxActionPoints: number;
    isCurrentTurn: boolean;
    // 펜데믹 스타일 정보 카드 (적 종류별 정보 수집)
    informationCards: {
        rebel: number;
        invader: number;
        outlaw: number;
    };
    // 지역 카드 (망루 건설용)
    regionCards: IRegionCard[];
}

// 적군 데이터 (전투력 제거)
const enemyTypes: IEnemy[] = [
    {
        id: 'rebel',
        type: 'rebel',
        name: '반란군',
        description: '지역 통치에 반발하는 무장 세력',
        color: '#dc2626' // 빨간색
    },
    {
        id: 'invader',
        type: 'invader',
        name: '침략군',
        description: '외부에서 침입한 전사들',
        color: '#1d4ed8' // 파란색
    },
    {
        id: 'outlaw',
        type: 'outlaw',
        name: '무법자',
        description: '길을 지키는 무법자들',
        color: '#7c2d12' // 갈색
    }
];

// 지역별 적군 배치 타입 (수량 기반)
interface IRegionEnemies {
    regionId: string;
    enemies: { type: string; count: number }[]; // 적 종류별 수량
}

// 지역 데이터 - 자연스러운 연결 (요충지 최소화)
const regions: IRegion[] = [
    {
        regionId: '1',
        regionName: '브라이우드',
        regionDescription: '고용한 숲속 마을입니다.',
        regionImageUrl: '',
        x: 80, y: 60, radius: 8, color: '#4ade80',
        connectedRegions: ['2', '6']
    },
    {
        regionId: '2',
        regionName: '스톤헤이븐',
        regionDescription: '바위 절벽 근처 항구 마을입니다.',
        regionImageUrl: '',
        x: 180, y: 80, radius: 8, color: '#4ade80',
        connectedRegions: ['1', '3']
    },
    {
        regionId: '3',
        regionName: '에덴브룩',
        regionDescription: '낙원 같은 계곡과 시냇물이 흐르는 마을입니다.',
        regionImageUrl: '',
        x: 280, y: 50, radius: 8, color: '#4ade80',
        connectedRegions: ['2', '4', '8']
    },
    {
        regionId: '4',
        regionName: '그레인할로우',
        regionDescription: '곡식이 자라는 넓은 평야 마을입니다.',
        regionImageUrl: '',
        x: 380, y: 70, radius: 8, color: '#4ade80',
        connectedRegions: ['3', '5']
    },
    {
        regionId: '5',
        regionName: '델름리스',
        regionDescription: '습지대와 연못이 많은 마을입니다.',
        regionImageUrl: '',
        x: 480, y: 90, radius: 8, color: '#4ade80',
        connectedRegions: ['4', '10']
    },
    {
        regionId: '6',
        regionName: '하이로크',
        regionDescription: '산악 고지대 요새 마을입니다.',
        regionImageUrl: '',
        x: 120, y: 140, radius: 8, color: '#4ade80',
        connectedRegions: ['1', '7']
    },
    {
        regionId: '7',
        regionName: '카르모라',
        regionDescription: '광산이 번창한 고산 지대 마을입니다.',
        regionImageUrl: '',
        x: 220, y: 160, radius: 8, color: '#4ade80',
        connectedRegions: ['6', '8', '12']
    },
    {
        regionId: '8',
        regionName: '드라켄리치',
        regionDescription: '용의 전설이 내려오는 고산 마을입니다.',
        regionImageUrl: '',
        x: 320, y: 130, radius: 8, color: '#4ade80',
        connectedRegions: ['3', '7', '9', '13']
    },
    {
        regionId: '9',
        regionName: '윈드그라스',
        regionDescription: '바람이 센 고원지대의 목초지 마을입니다.',
        regionImageUrl: '',
        x: 420, y: 150, radius: 8, color: '#4ade80',
        connectedRegions: ['8', '10']
    },
    {
        regionId: '10',
        regionName: '레드스파인',
        regionDescription: '붉은 산맥 기슭의 전초 마을입니다.',
        regionImageUrl: '',
        x: 520, y: 170, radius: 8, color: '#4ade80',
        connectedRegions: ['5', '9', '15']
    },
    {
        regionId: '11',
        regionName: '페인헐름',
        regionDescription: '과거 전쟁터였던 마을입니다.',
        regionImageUrl: '',
        x: 90, y: 220, radius: 8, color: '#4ade80',
        connectedRegions: ['12', '16']
    },
    {
        regionId: '12',
        regionName: '크레이번',
        regionDescription: '대장간과 무기 제작으로 유명한 마을입니다.',
        regionImageUrl: '',
        x: 190, y: 240, radius: 8, color: '#4ade80',
        connectedRegions: ['7', '11', '13', '17']
    },
    {
        regionId: '13',
        regionName: '에버로스',
        regionDescription: '오래된 유적과 수도원이 있는 마을입니다.',
        regionImageUrl: '',
        x: 290, y: 210, radius: 8, color: '#4ade80',
        connectedRegions: ['8', '12', '14']
    },
    {
        regionId: '14',
        regionName: '벨로윈',
        regionDescription: '오래된 가문이 지배하는 마을입니다.',
        regionImageUrl: '',
        x: 390, y: 230, radius: 8, color: '#4ade80',
        connectedRegions: ['13', '15', '19']
    },
    {
        regionId: '15',
        regionName: '그리모어',
        regionDescription: '마법사나 연금술사가 많았던 마을입니다.',
        regionImageUrl: '',
        x: 490, y: 250, radius: 8, color: '#4ade80',
        connectedRegions: ['10', '14', '20']
    },
    {
        regionId: '16',
        regionName: '블랙할로우',
        regionDescription: '안개가 자욱한 음침한 마을입니다.',
        regionImageUrl: '',
        x: 110, y: 300, radius: 8, color: '#4ade80',
        connectedRegions: ['11', '17']
    },
    {
        regionId: '17',
        regionName: '섀도우펠',
        regionDescription: '실종 사건이 잦은 으스스한 마을입니다.',
        regionImageUrl: '',
        x: 210, y: 320, radius: 8, color: '#4ade80',
        connectedRegions: ['12', '16', '18']
    },
    {
        regionId: '18',
        regionName: '모어그렌',
        regionDescription: '오래된 저주가 있다는 전설의 마을입니다.',
        regionImageUrl: '',
        x: 310, y: 290, radius: 8, color: '#4ade80',
        connectedRegions: ['17', '19']
    },
    {
        regionId: '19',
        regionName: '다스크랜치',
        regionDescription: '해질녘이 유난히 오래 머무는 마을입니다.',
        regionImageUrl: '',
        x: 410, y: 310, radius: 8, color: '#4ade80',
        connectedRegions: ['14', '18']
    },
    {
        regionId: '20',
        regionName: '레일로렌',
        regionDescription: '옛 요정 숲의 경계에 있는 마을입니다.',
        regionImageUrl: '',
        x: 510, y: 330, radius: 8, color: '#4ade80',
        connectedRegions: ['15']
    }
];

interface GameplayDisplayProps {
    gameId: string;
    onExitGame: () => void;
    onGoToMenu: () => void;
}

export function GameplayDisplay({ gameId, onExitGame, onGoToMenu }: GameplayDisplayProps) {
    const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
    const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
    const [showActionMenu, setShowActionMenu] = useState<boolean>(false);
    const [showTransferMenu, setShowTransferMenu] = useState<boolean>(false);
    const [showWatchtowerMenu, setShowWatchtowerMenu] = useState<boolean>(false);
    const [showCardDrawMenu, setShowCardDrawMenu] = useState<boolean>(false);
    const [drawnCards, setDrawnCards] = useState<IRegionCard[]>([]);
    
    // 망루 상태 관리
    const [watchtowers, setWatchtowers] = useState<IWatchtower[]>([]);
    
    // 지역별 적군 배치 (예시 데이터 - 수량 기반)
    const [regionEnemies] = useState<IRegionEnemies[]>([
        {
            regionId: '1',
            enemies: [{ type: 'rebel', count: 2 }, { type: 'invader', count: 1 }]
        },
        {
            regionId: '3',
            enemies: [{ type: 'rebel', count: 1 }, { type: 'outlaw', count: 3 }]
        },
        {
            regionId: '7',
            enemies: [{ type: 'invader', count: 2 }]
        },
        {
            regionId: '12',
            enemies: [{ type: 'rebel', count: 1 }, { type: 'invader', count: 1 }]
        },
        {
            regionId: '15',
            enemies: [{ type: 'rebel', count: 1 }, { type: 'outlaw', count: 2 }]
        },
        {
            regionId: '18',
            enemies: [{ type: 'invader', count: 1 }, { type: 'outlaw', count: 1 }]
        }
    ]);
    
    // 플레이어 상태 (예시 데이터)
    const [players, setPlayers] = useState<IPlayer[]>([
        {
            id: 'player1',
            name: '플레이어1',
            currentRegion: '1', // 브라이우드에서 시작
            actionPoints: 5,
            maxActionPoints: 5,
            isCurrentTurn: true,
            informationCards: { rebel: 2, invader: 1, outlaw: 0 },
            regionCards: [
                { id: 'card_1', regionId: '1', regionName: '브라이우드', color: '#4ade80' },
                { id: 'card_7', regionId: '7', regionName: '카르모라', color: '#4ade80' }
            ]
        },
        {
            id: 'player2',
            name: '플레이어2',
            currentRegion: '7', // 카르모라
            actionPoints: 5,
            maxActionPoints: 5,
            isCurrentTurn: false,
            informationCards: { rebel: 1, invader: 2, outlaw: 1 },
            regionCards: [
                { id: 'card_3', regionId: '3', regionName: '에덴브룩', color: '#4ade80' },
                { id: 'card_12', regionId: '12', regionName: '크레이번', color: '#4ade80' }
            ]
        },
        {
            id: 'player3',
            name: '플레이어3',
            currentRegion: '14', // 벨로윈
            actionPoints: 5,
            maxActionPoints: 5,
            isCurrentTurn: false,
            informationCards: { rebel: 0, invader: 1, outlaw: 3 },
            regionCards: [
                { id: 'card_14', regionId: '14', regionName: '벨로윈', color: '#4ade80' },
                { id: 'card_15', regionId: '15', regionName: '그리모어', color: '#4ade80' }
            ]
        }
    ]);

    // 현재 플레이어 (턴 중인 플레이어)
    const currentPlayer = players.find(p => p.isCurrentTurn);

    // 사용 가능한 지역 카드 풀 (뽑을 수 있는 카드들)
    const availableRegionCards: IRegionCard[] = [
        { id: 'card_2', regionId: '2', regionName: '스톤헤이븐', color: '#4ade80' },
        { id: 'card_4', regionId: '4', regionName: '그레인할로우', color: '#4ade80' },
        { id: 'card_5', regionId: '5', regionName: '델름리스', color: '#4ade80' },
        { id: 'card_6', regionId: '6', regionName: '하이로크', color: '#4ade80' },
        { id: 'card_8', regionId: '8', regionName: '드라켄리치', color: '#4ade80' },
        { id: 'card_9', regionId: '9', regionName: '윈드그라스', color: '#4ade80' },
        { id: 'card_10', regionId: '10', regionName: '레드스파인', color: '#4ade80' },
        { id: 'card_11', regionId: '11', regionName: '페인헐름', color: '#4ade80' },
        { id: 'card_13', regionId: '13', regionName: '에버로스', color: '#4ade80' },
        { id: 'card_16', regionId: '16', regionName: '블랙할로우', color: '#4ade80' },
        { id: 'card_17', regionId: '17', regionName: '섀도우펠', color: '#4ade80' },
        { id: 'card_18', regionId: '18', regionName: '모어그렌', color: '#4ade80' },
        { id: 'card_19', regionId: '19', regionName: '다스크랜치', color: '#4ade80' },
        { id: 'card_20', regionId: '20', regionName: '레일로렌', color: '#4ade80' }
    ];

    // 특정 지역의 적군 정보 가져오기
    const getEnemiesInRegion = (regionId: string): { type: string; count: number }[] => {
        const regionEnemy = regionEnemies.find(re => re.regionId === regionId);
        return regionEnemy ? regionEnemy.enemies : [];
    };

    // 특정 지역에 있는 플레이어들 가져오기
    const getPlayersInRegion = (regionId: string): IPlayer[] => {
        return players.filter(player => player.currentRegion === regionId);
    };

    // 특정 지역에 망루가 있는지 확인
    const hasWatchtower = (regionId: string): boolean => {
        return watchtowers.some(wt => wt.regionId === regionId && wt.isActive);
    };

    // 망루 간 이동 가능한 지역들 가져오기
    const getWatchtowerMoveTargets = (): IWatchtower[] => {
        return watchtowers.filter(wt => wt.isActive && wt.regionId !== currentPlayer?.currentRegion);
    };

    // 정보 전달 가능한 행동들 계산
    const getTransferActions = (regionId: string): ITransferAction[] => {
        if (!currentPlayer?.isCurrentTurn) return [];

        const transferActions: ITransferAction[] = [];
        const playersInRegion = getPlayersInRegion(regionId);
        const otherPlayersInRegion = playersInRegion.filter(p => p.id !== currentPlayer.id);

        if (otherPlayersInRegion.length === 0) return transferActions;

        // 각 다른 플레이어에게 전달 가능한 카드들
        otherPlayersInRegion.forEach(targetPlayer => {
            // 보유한 카드가 있는 경우에만 전달 가능
            Object.entries(currentPlayer.informationCards).forEach(([cardType, count]) => {
                if (count > 0) {
                    transferActions.push({
                        id: `transfer_${targetPlayer.id}_${cardType}`,
                        name: `${targetPlayer.name}에게 ${enemyTypes.find(e => e.id === cardType)?.name} 정보 전달`,
                        description: `${enemyTypes.find(e => e.id === cardType)?.name} 정보 카드를 전달합니다`,
                        actionPoints: 1,
                        isAvailable: currentPlayer.actionPoints >= 1,
                        type: 'transfer',
                        targetPlayer,
                        cardType: cardType as 'rebel' | 'invader' | 'outlaw'
                    });
                }
            });
        });

        return transferActions;
    };

    // 사용 가능한 행동들 계산
    const getAvailableActions = (regionId: string): IAction[] => {
        if (!currentPlayer?.isCurrentTurn) return [];

        const actions: IAction[] = [];
        const enemies = getEnemiesInRegion(regionId);
        const isCurrentRegion = currentPlayer.currentRegion === regionId;
        const canMoveTo = canMoveToRegion(regionId);

        // 이동 행동
        if (!isCurrentRegion && canMoveTo) {
            actions.push({
                id: 'move',
                name: '이동',
                description: '이 지역으로 이동합니다',
                actionPoints: 1,
                isAvailable: currentPlayer.actionPoints >= 1,
                type: 'move'
            });
        }

        // 망루 건설 행동 (현재 위치에서만 가능, 지역 카드 보유 시)
        if (isCurrentRegion) {
            const hasRegionCard = currentPlayer.regionCards.some(card => card.regionId === regionId);
            const hasWatchtowerAlready = hasWatchtower(regionId);
            
            if (hasRegionCard && !hasWatchtowerAlready) {
                actions.push({
                    id: 'build',
                    name: '망루 건설',
                    description: '방어용 망루를 건설합니다 (지역 카드 소모)',
                    actionPoints: 1,
                    isAvailable: currentPlayer.actionPoints >= 1,
                    type: 'build'
                });
            }
        }

        // 망루 간 이동 (현재 위치에 망루가 있는 경우)
        if (isCurrentRegion && hasWatchtower(regionId)) {
            const otherWatchtowers = getWatchtowerMoveTargets();
            if (otherWatchtowers.length > 0) {
                actions.push({
                    id: 'watchtower_move',
                    name: '망루 간 이동',
                    description: '다른 망루로 이동합니다',
                    actionPoints: 1,
                    isAvailable: currentPlayer.actionPoints >= 1,
                    type: 'watchtower_move'
                });
            }
        }

        // 전투 행동 (현재 위치에서만 가능, 적이 있는 경우)
        if (isCurrentRegion && enemies.length > 0) {
            actions.push({
                id: 'combat',
                name: '전투',
                description: '적군 한 팀을 제거합니다',
                actionPoints: 1,
                isAvailable: currentPlayer.actionPoints >= 1,
                type: 'combat'
            });
        }

        // 적 완전 소탕 (현재 위치에서만 가능, 정보 카드 4개 이상)
        if (isCurrentRegion) {
            enemies.forEach(enemy => {
                if (currentPlayer.informationCards[enemy.type as keyof typeof currentPlayer.informationCards] >= 4) {
                    actions.push({
                        id: `eradicate_${enemy.type}`,
                        name: `${enemyTypes.find(e => e.id === enemy.type)?.name} 완전 소탕`,
                        description: `${enemyTypes.find(e => e.id === enemy.type)?.name}을 완전히 소탕합니다`,
                        actionPoints: 1,
                        isAvailable: currentPlayer.actionPoints >= 1,
                        type: 'eradicate'
                    });
                }
            });
        }

        // 정보 보고 (같은 지역에 다른 플레이어가 있는 경우)
        if (isCurrentRegion) {
            const playersInRegion = players.filter(p => p.currentRegion === regionId && p.id !== currentPlayer.id);
            if (playersInRegion.length > 0) {
                actions.push({
                    id: 'share',
                    name: '정보 보고',
                    description: '다른 플레이어와 정보를 공유합니다',
                    actionPoints: 1,
                    isAvailable: currentPlayer.actionPoints >= 1,
                    type: 'share'
                });
            }
        }

        // 정보 전달 (같은 지역에 다른 플레이어가 있고, 보유한 카드가 있는 경우)
        if (isCurrentRegion) {
            const hasCards = Object.values(currentPlayer.informationCards).some(count => count > 0);
            const otherPlayersInRegion = players.filter(p => p.currentRegion === regionId && p.id !== currentPlayer.id);
            if (hasCards && otherPlayersInRegion.length > 0) {
                actions.push({
                    id: 'transfer',
                    name: '정보 전달',
                    description: '다른 플레이어에게 정보 카드를 전달합니다',
                    actionPoints: 1,
                    isAvailable: currentPlayer.actionPoints >= 1,
                    type: 'transfer'
                });
            }
        }

        // 턴 종료 (행동 포인트가 0이거나 모든 행동을 완료했을 때)
        if (currentPlayer.actionPoints === 0 || currentPlayer.actionPoints < 1) {
            actions.push({
                id: 'end_turn',
                name: '턴 종료',
                description: '턴을 종료하고 카드 2장을 뽑습니다',
                actionPoints: 0,
                isAvailable: true,
                type: 'end_turn'
            });
        }

        // 패스 (항상 가능)
        actions.push({
            id: 'pass',
            name: '패스',
            description: '아무것도 하지 않습니다',
            actionPoints: 0,
            isAvailable: true,
            type: 'pass'
        });

        return actions;
    };

    // 최단 경로 계산 (BFS)
    const calculateShortestPath = (startRegion: string, targetRegion: string): number => {
        if (startRegion === targetRegion) return 0;
        
        const queue: { regionId: string; distance: number }[] = [{ regionId: startRegion, distance: 0 }];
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
        
        return Infinity; // 도달할 수 없는 경우
    };

    // 이동 가능 여부 확인
    const canMoveToRegion = (targetRegionId: string): boolean => {
        if (!currentPlayer) return false;
        
        const distance = calculateShortestPath(currentPlayer.currentRegion, targetRegionId);
        return distance <= currentPlayer.actionPoints;
    };

    // 노드 색상 결정
    const getNodeColor = (regionId: string): string => {
        if (!currentPlayer?.isCurrentTurn) {
            return selectedRegion === regionId ? '#3b82f6' : regions.find(r => r.regionId === regionId)?.color || '#4ade80';
        }

        // 현재 플레이어의 턴일 때만 색상 변경
        if (hoveredRegion === regionId) {
            if (canMoveToRegion(regionId)) {
                return '#3b82f6'; // 파란색 - 이동 가능
            } else {
                return '#ef4444'; // 빨간색 - 이동 불가능
            }
        }

        return selectedRegion === regionId ? '#3b82f6' : regions.find(r => r.regionId === regionId)?.color || '#4ade80';
    };

    const handleRegionClick = (regionId: string) => {
        setSelectedRegion(regionId);
        setShowActionMenu(true);
        console.log('선택된 지역:', regionId);
    };

    const handleRegionMouseEnter = (regionId: string) => {
        setHoveredRegion(regionId);
    };

    const handleRegionMouseLeave = () => {
        setHoveredRegion(null);
    };

    const handleActionClick = (action: IAction) => {
        console.log('선택된 행동:', action.name, '지역:', selectedRegion);
        
        if (action.type === 'transfer') {
            setShowActionMenu(false);
            setShowTransferMenu(true);
        } else if (action.type === 'watchtower_move') {
            setShowActionMenu(false);
            setShowWatchtowerMenu(true);
        } else if (action.type === 'build') {
            handleBuildWatchtower();
        } else if (action.id === 'end_turn') {
            handleEndTurn();
        } else {
            // 여기에 실제 행동 처리 로직을 추가할 수 있습니다
            // 예: 이동, 전투, 완전 소탕, 정보 보고, 패스 처리
            setShowActionMenu(false);
        }
    };

    const handleEndTurn = () => {
        // 카드 2장 뽑기
        const shuffledCards = [...availableRegionCards].sort(() => Math.random() - 0.5);
        const newCards = shuffledCards.slice(0, 2);
        setDrawnCards(newCards);
        setShowCardDrawMenu(true);
    };

    const handleConfirmCardDraw = () => {
        if (!currentPlayer) return;

        // 뽑은 카드를 플레이어에게 추가
        setPlayers(prevPlayers => 
            prevPlayers.map(player => {
                if (player.id === currentPlayer.id) {
                    return {
                        ...player,
                        regionCards: [...player.regionCards, ...drawnCards],
                        actionPoints: 5, // 새로운 턴 시작
                        isCurrentTurn: false // 턴 종료
                    };
                }
                return player;
            })
        );

        // 다음 플레이어로 턴 넘기기
        setPlayers(prevPlayers => {
            const currentIndex = prevPlayers.findIndex(p => p.id === currentPlayer.id);
            const nextIndex = (currentIndex + 1) % prevPlayers.length;
            
            return prevPlayers.map((player, index) => ({
                ...player,
                isCurrentTurn: index === nextIndex,
                actionPoints: index === nextIndex ? 5 : player.actionPoints
            }));
        });

        setShowCardDrawMenu(false);
        setDrawnCards([]);
        setShowActionMenu(false);
        setSelectedRegion(null);
    };

    const handleBuildWatchtower = () => {
        if (!selectedRegion || !currentPlayer) return;

        const regionCard = currentPlayer.regionCards.find(card => card.regionId === selectedRegion);
        if (!regionCard) return;

        // 망루 설치
        setWatchtowers(prev => [...prev, { regionId: selectedRegion, isActive: true }]);

        // 지역 카드 제거
        setPlayers(prevPlayers => 
            prevPlayers.map(player => {
                if (player.id === currentPlayer.id) {
                    return {
                        ...player,
                        regionCards: player.regionCards.filter(card => card.id !== regionCard.id),
                        actionPoints: player.actionPoints - 1
                    };
                }
                return player;
            })
        );

        setShowActionMenu(false);
        setSelectedRegion(null);
    };

    const handleWatchtowerMove = (targetWatchtower: IWatchtower) => {
        if (!currentPlayer) return;

        // 망루 간 이동
        setPlayers(prevPlayers => 
            prevPlayers.map(player => {
                if (player.id === currentPlayer.id) {
                    return {
                        ...player,
                        currentRegion: targetWatchtower.regionId,
                        actionPoints: player.actionPoints - 1
                    };
                }
                return player;
            })
        );

        setShowWatchtowerMenu(false);
        setSelectedRegion(null);
    };

    const handleTransferAction = (transferAction: ITransferAction) => {
        console.log('정보 전달:', transferAction.name);
        
        // 실제 정보 전달 처리
        setPlayers(prevPlayers => 
            prevPlayers.map(player => {
                if (player.id === currentPlayer?.id) {
                    // 현재 플레이어에서 카드 제거
                    return {
                        ...player,
                        informationCards: {
                            ...player.informationCards,
                            [transferAction.cardType]: player.informationCards[transferAction.cardType] - 1
                        },
                        actionPoints: player.actionPoints - 1
                    };
                } else if (player.id === transferAction.targetPlayer.id) {
                    // 대상 플레이어에게 카드 추가
                    return {
                        ...player,
                        informationCards: {
                            ...player.informationCards,
                            [transferAction.cardType]: player.informationCards[transferAction.cardType] + 1
                        }
                    };
                }
                return player;
            })
        );
        
        setShowTransferMenu(false);
        setSelectedRegion(null);
    };

    const handleCloseActionMenu = () => {
        setShowActionMenu(false);
        setSelectedRegion(null);
    };

    const handleCloseTransferMenu = () => {
        setShowTransferMenu(false);
        setSelectedRegion(null);
    };

    const handleCloseWatchtowerMenu = () => {
        setShowWatchtowerMenu(false);
        setSelectedRegion(null);
    };

    const handleCloseCardDrawMenu = () => {
        setShowCardDrawMenu(false);
        setDrawnCards([]);
        setShowActionMenu(false);
        setSelectedRegion(null);
    };

    // 현재 표시할 지역 정보 (호버 또는 선택된 지역)
    const displayRegion = hoveredRegion || selectedRegion;

    return (
        <div className="flex h-screen bg-gray-900 text-white border-8 border-blue-600 m-4">
            {/* 좌측 패널 - 게임 정보, 참가자, 채팅 */}
            <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
                {/* 게임 세션 정보 */}
                <div className="p-4 border-b border-gray-700">
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="text-lg font-bold">게임 세션</h2>
                        <button 
                            onClick={onExitGame}
                            className="text-red-400 hover:text-red-300 text-sm"
                        >
                            게임 나가기
                        </button>
                    </div>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span>게임 코드:</span>
                            <span className="font-mono">{gameId}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>턴:</span>
                            <span>3 / 20</span>
                        </div>
                        <div className="flex justify-between">
                            <span>상태:</span>
                            <span className="text-green-400">진행 중</span>
                        </div>
                    </div>
                </div>

                {/* 지역 정보 - 호버 또는 선택된 지역 */}
                {displayRegion && (
                    <div className="p-4 border-b border-gray-700">
                        <h2 className="text-lg font-bold mb-3">
                            {hoveredRegion ? '지역 미리보기' : '지역 정보'}
                        </h2>
                        <div className="space-y-2 text-sm">
                            {(() => {
                                const region = regions.find(r => r.regionId === displayRegion);
                                const enemies = getEnemiesInRegion(displayRegion);
                                const playersInRegion = getPlayersInRegion(displayRegion);
                                return region ? (
                                    <>
                                        <div className="font-bold text-blue-400">{region.regionName}</div>
                                        <div className="text-gray-300">{region.regionDescription}</div>
                                        
                                        {/* 체류 중인 플레이어 정보 */}
                                        {playersInRegion.length > 0 && (
                                            <div className="mt-3 p-2 bg-blue-900 bg-opacity-50 rounded">
                                                <div className="text-xs text-blue-300 mb-2 font-bold">
                                                    체류 중인 플레이어 ({playersInRegion.length}명)
                                                </div>
                                                {playersInRegion.map((player) => (
                                                    <div key={player.id} className="text-xs mb-1">
                                                        <div className="flex items-center space-x-2">
                                                            <div className={`w-2 h-2 rounded-full ${player.isCurrentTurn ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                                                            <span className="text-blue-200">{player.name}</span>
                                                            {player.isCurrentTurn && (
                                                                <span className="text-xs text-yellow-400">(현재 턴)</span>
                                                            )}
                                                            <span className="text-xs text-gray-400 ml-auto">
                                                                {player.actionPoints}AP
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        
                                        {/* 적군 정보 */}
                                        {enemies.length > 0 && (
                                            <div className="mt-3 p-2 bg-red-900 bg-opacity-50 rounded">
                                                <div className="text-xs text-red-300 mb-2 font-bold">
                                                    적군 ({enemies.reduce((sum, enemy) => sum + enemy.count, 0)}팀)
                                                </div>
                                                {enemies.map((enemy) => {
                                                    const enemyType = enemyTypes.find(e => e.id === enemy.type);
                                                    return (
                                                        <div key={enemy.type} className="text-xs mb-1">
                                                            <div className="flex items-center space-x-2">
                                                                <div 
                                                                    className="w-2 h-2 rounded-full" 
                                                                    style={{ backgroundColor: enemyType?.color }}
                                                                ></div>
                                                                <span className="text-red-200">{enemyType?.name}</span>
                                                                <span className="text-gray-400">({enemy.count}팀)</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                        
                                        {/* 이동 정보 (현재 플레이어의 턴일 때만) */}
                                        {currentPlayer?.isCurrentTurn && (
                                            <div className="mt-2 p-2 bg-gray-700 rounded">
                                                <div className="text-xs text-gray-300 mb-1">이동 정보:</div>
                                                <div className="text-xs">
                                                    거리: {calculateShortestPath(currentPlayer.currentRegion, displayRegion)}칸
                                                </div>
                                                <div className={`text-xs ${canMoveToRegion(displayRegion) ? 'text-green-400' : 'text-red-400'}`}>
                                                    {canMoveToRegion(displayRegion) ? '이동 가능' : '이동 불가능'}
                                                </div>
                                            </div>
                                        )}

                                        {/* 연결된 지역 정보 */}
                                        <div className="mt-2 p-2 bg-gray-700 rounded">
                                            <div className="text-xs text-gray-300 mb-1">연결된 지역:</div>
                                            <div className="text-xs text-gray-400">
                                                {region.connectedRegions.map(connectedId => {
                                                    const connectedRegion = regions.find(r => r.regionId === connectedId);
                                                    return connectedRegion?.regionName;
                                                }).join(', ')}
                                            </div>
                                        </div>

                                        {/* 망루 정보 */}
                                        {hasWatchtower(displayRegion) && (
                                            <div className="mt-2 p-2 bg-purple-900 bg-opacity-50 rounded">
                                                <div className="text-xs text-purple-300 mb-1 font-bold">망루 설치됨</div>
                                                <div className="text-xs text-purple-200">
                                                    이 지역에서 망루 간 이동이 가능합니다
                                                </div>
                                            </div>
                                        )}
                                    </>
                                ) : null;
                            })()}
                        </div>
                    </div>
                )}

                {/* 참가자 정보 */}
                <div className="p-4 border-b border-gray-700 flex-1">
                    <h2 className="text-lg font-bold mb-3">참가자</h2>
                    <div className="space-y-2">
                        {players.map((player) => (
                            <div key={player.id} className={`flex items-center space-x-2 p-2 rounded ${player.isCurrentTurn ? 'bg-blue-600' : 'bg-gray-700'}`}>
                                <div className={`w-3 h-3 rounded-full ${player.isCurrentTurn ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                                <span className="text-sm">{player.name}</span>
                                {player.isCurrentTurn && <span className="text-xs text-gray-300">현재 턴</span>}
                                <span className="text-xs text-yellow-400 ml-auto">{player.actionPoints}AP</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 채팅창 */}
                <div className="p-4 flex-1 flex flex-col">
                    <h2 className="text-lg font-bold mb-3">채팅</h2>
                    <div className="flex-1 bg-gray-700 rounded p-3 mb-3 overflow-y-auto">
                        <div className="space-y-2 text-sm">
                            <div className="text-blue-400">플레이어1: 안녕하세요!</div>
                            <div className="text-green-400">플레이어2: 반갑습니다</div>
                            <div className="text-yellow-400">플레이어3: 게임 시작하죠</div>
                            <div className="text-gray-400">시스템: 게임이 시작되었습니다</div>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        <input 
                            type="text" 
                            placeholder="메시지를 입력하세요..."
                            className="flex-1 bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm"
                        />
                        <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm">
                            전송
                        </button>
                    </div>
                </div>
            </div>

            {/* 우측 게임 필드 */}
            <div className="flex-1 relative bg-green-800">
                {/* 게임 필드 배경 */}
                <div className="absolute inset-0 bg-gradient-to-b from-green-700 to-green-900">
                    {/* SVG 기반 게임 맵 */}
                    <svg className="w-full h-full" viewBox="0 0 600 400">
                        {/* 배경 */}
                        <rect width="600" height="400" fill="#1a5f1a" />
                        
                        {/* 연결선들 - 지역들보다 먼저 그려서 뒤에 위치 */}
                        {regions.map((region) => 
                            region.connectedRegions.map((connectedId) => {
                                const connectedRegion = regions.find(r => r.regionId === connectedId);
                                if (!connectedRegion) return null;
                                
                                // 중복 연결선 방지 (한 번만 그려기)
                                if (region.regionId < connectedId) {
                                    return (
                                        <line
                                            key={`${region.regionId}-${connectedId}`}
                                            x1={region.x}
                                            y1={region.y}
                                            x2={connectedRegion.x}
                                            y2={connectedRegion.y}
                                            stroke="#22c55e"
                                            strokeWidth="2"
                                            opacity="0.6"
                                            className="connection-line"
                                        />
                                    );
                                }
                                return null;
                            })
                        )}
                        
                        {/* 지역들 - 작은 노드로 자연스럽게 배치 */}
                        {regions.map((region) => (
                            <g key={region.regionId}>
                                {/* 지역 노드 (작은 원) */}
                                <circle 
                                    cx={region.x} 
                                    cy={region.y} 
                                    r={region.radius}
                                    fill={getNodeColor(region.regionId)}
                                    stroke="#22c55e" 
                                    strokeWidth="2"
                                    className="region hover:fill-blue-400 cursor-pointer transition-colors"
                                    onClick={() => handleRegionClick(region.regionId)}
                                    onMouseEnter={() => handleRegionMouseEnter(region.regionId)}
                                    onMouseLeave={handleRegionMouseLeave}
                                />
                                
                                {/* 망루 표시 - 노드 위에 작은 삼각형 */}
                                {hasWatchtower(region.regionId) && (
                                    <polygon 
                                        points={`${region.x - 6},${region.y - region.radius - 8} ${region.x + 6},${region.y - region.radius - 8} ${region.x},${region.y - region.radius - 2}`}
                                        fill="#a855f7"
                                        stroke="#7c3aed"
                                        strokeWidth="1"
                                        className="watchtower-indicator"
                                    />
                                )}
                                
                                {/* 지역 이름 - 노드 상단에 표시 */}
                                <text 
                                    x={region.x} 
                                    y={region.y - region.radius - 5} 
                                    textAnchor="middle" 
                                    fill="white" 
                                    fontSize="9"
                                    fontWeight="bold"
                                    className="pointer-events-none"
                                >
                                    {region.regionName}
                                </text>
                                
                                {/* 지역 번호 - 노드 중앙에 표시 */}
                                <text 
                                    x={region.x} 
                                    y={region.y + 2} 
                                    textAnchor="middle" 
                                    fill="white" 
                                    fontSize="8"
                                    fontWeight="bold"
                                    className="pointer-events-none"
                                >
                                    {region.regionId}
                                </text>

                                {/* 적군 표시 - 노드 주변에 작은 원으로 표시 */}
                                {getEnemiesInRegion(region.regionId).map((enemy, enemyIndex) => {
                                    const enemyType = enemyTypes.find(e => e.id === enemy.type);
                                    const angle = (enemyIndex * 120) * (Math.PI / 180); // 120도씩 분산
                                    const distance = 15; // 노드에서의 거리
                                    const enemyX = region.x + Math.cos(angle) * distance;
                                    const enemyY = region.y + Math.sin(angle) * distance;
                                    
                                    return (
                                        <g key={enemy.type}>
                                            <circle 
                                                cx={enemyX} 
                                                cy={enemyY} 
                                                r="4" 
                                                fill={enemyType?.color || '#666'}
                                                stroke="white" 
                                                strokeWidth="1"
                                                className="enemy-indicator"
                                            />
                                            {/* 적군 수량 표시 */}
                                            {enemy.count > 1 && (
                                                <text 
                                                    x={enemyX} 
                                                    y={enemyY + 1} 
                                                    textAnchor="middle" 
                                                    fill="white" 
                                                    fontSize="6"
                                                    fontWeight="bold"
                                                    className="pointer-events-none"
                                                >
                                                    {enemy.count}
                                                </text>
                                            )}
                                        </g>
                                    );
                                })}
                            </g>
                        ))}
                        
                        {/* 플레이어 위치 표시 - 노드 하단에 별도 배치 */}
                        {players.map((player) => {
                            const region = regions.find(r => r.regionId === player.currentRegion);
                            if (!region) return null;
                            
                            // 같은 지역에 있는 플레이어들을 수직으로 배치
                            const playersInRegion = players.filter(p => p.currentRegion === player.currentRegion);
                            const playerIndexInRegion = playersInRegion.findIndex(p => p.id === player.id);
                            const totalPlayersInRegion = playersInRegion.length;
                            
                            // 플레이어 말 위치 계산 (노드 하단에 수직 배치)
                            const baseY = region.y + region.radius + 15; // 노드 하단에서 15px 아래
                            const spacing = 12; // 플레이어 말 간격
                            const startY = baseY - (totalPlayersInRegion - 1) * spacing / 2;
                            const playerY = startY + playerIndexInRegion * spacing;
                            
                            return (
                                <g key={player.id}>
                                    {/* 플레이어 말 (원형) */}
                                    <circle 
                                        cx={region.x} 
                                        cy={playerY} 
                                        r="6" 
                                        fill={player.isCurrentTurn ? '#ef4444' : '#10b981'} 
                                        stroke="white" 
                                        strokeWidth="2" 
                                    />
                                    
                                    {/* 플레이어 번호 표시 */}
                                    <text 
                                        x={region.x} 
                                        y={playerY + 2} 
                                        textAnchor="middle" 
                                        fill="white" 
                                        fontSize="6"
                                        fontWeight="bold"
                                        className="pointer-events-none"
                                    >
                                        {playerIndexInRegion + 1}
                                    </text>
                                    
                                    {/* 현재 턴 표시 (작은 별 모양) */}
                                    {player.isCurrentTurn && (
                                        <text 
                                            x={region.x + 8} 
                                            y={playerY - 4} 
                                            textAnchor="middle" 
                                            fill="#fbbf24" 
                                            fontSize="8"
                                            className="pointer-events-none"
                                        >
                                            ★
                                        </text>
                                    )}
                                </g>
                            );
                        })}
                    </svg>
                </div>

                {/* 행동 선택 메뉴 - 중앙에 표시 */}
                {showActionMenu && selectedRegion && currentPlayer?.isCurrentTurn && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                        <div className="bg-gray-800 border border-gray-600 rounded-lg p-6 max-w-md w-full mx-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-white">
                                    {regions.find(r => r.regionId === selectedRegion)?.regionName}에서 할 행동
                                </h3>
                                <button 
                                    onClick={handleCloseActionMenu}
                                    className="text-gray-400 hover:text-white text-xl"
                                >
                                    ×
                                </button>
                            </div>
                            
                            <div className="space-y-3">
                                {getAvailableActions(selectedRegion).map((action) => (
                                    <button
                                        key={action.id}
                                        onClick={() => handleActionClick(action)}
                                        disabled={!action.isAvailable}
                                        className={`w-full p-3 rounded-lg text-left transition-colors ${
                                            action.isAvailable 
                                                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                                                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                        }`}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="font-bold">{action.name}</div>
                                                <div className="text-sm opacity-75">{action.description}</div>
                                            </div>
                                            <div className="text-yellow-400 font-bold">
                                                {action.actionPoints}AP
                                            </div>
                                        </div>
                                    </button>
                                ))}
                                
                                {getAvailableActions(selectedRegion).length === 0 && (
                                    <div className="text-center text-gray-400 py-4">
                                        이 지역에서 할 수 있는 행동이 없습니다.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* 정보 전달 메뉴 - 중앙에 표시 */}
                {showTransferMenu && selectedRegion && currentPlayer?.isCurrentTurn && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                        <div className="bg-gray-800 border border-gray-600 rounded-lg p-6 max-w-md w-full mx-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-white">
                                    정보 카드 전달
                                </h3>
                                <button 
                                    onClick={handleCloseTransferMenu}
                                    className="text-gray-400 hover:text-white text-xl"
                                >
                                    ×
                                </button>
                            </div>
                            
                            <div className="space-y-3">
                                {getTransferActions(selectedRegion).map((transferAction) => (
                                    <button
                                        key={transferAction.id}
                                        onClick={() => handleTransferAction(transferAction)}
                                        disabled={!transferAction.isAvailable}
                                        className={`w-full p-3 rounded-lg text-left transition-colors ${
                                            transferAction.isAvailable 
                                                ? 'bg-green-600 hover:bg-green-700 text-white' 
                                                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                        }`}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="font-bold">{transferAction.name}</div>
                                                <div className="text-sm opacity-75">{transferAction.description}</div>
                                            </div>
                                            <div className="text-yellow-400 font-bold">
                                                {transferAction.actionPoints}AP
                                            </div>
                                        </div>
                                    </button>
                                ))}
                                
                                {getTransferActions(selectedRegion).length === 0 && (
                                    <div className="text-center text-gray-400 py-4">
                                        전달할 수 있는 정보 카드가 없습니다.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* 망루 간 이동 메뉴 - 중앙에 표시 */}
                {showWatchtowerMenu && selectedRegion && currentPlayer?.isCurrentTurn && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                        <div className="bg-gray-800 border border-gray-600 rounded-lg p-6 max-w-md w-full mx-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-white">
                                    망루 간 이동
                                </h3>
                                <button 
                                    onClick={handleCloseWatchtowerMenu}
                                    className="text-gray-400 hover:text-white text-xl"
                                >
                                    ×
                                </button>
                            </div>
                            
                            <div className="space-y-3">
                                {getWatchtowerMoveTargets().map((watchtower) => (
                                    <button
                                        key={watchtower.regionId}
                                        onClick={() => handleWatchtowerMove(watchtower)}
                                        disabled={!watchtower.isActive}
                                        className={`w-full p-3 rounded-lg text-left transition-colors ${
                                            watchtower.isActive 
                                                ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                                                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                        }`}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="font-bold">
                                                    {regions.find(r => r.regionId === watchtower.regionId)?.regionName}로 이동
                                                </div>
                                                <div className="text-sm opacity-75">
                                                    현재 위치: {regions.find(r => r.regionId === currentPlayer?.currentRegion)?.regionName}
                                                </div>
                                            </div>
                                            <div className="text-yellow-400 font-bold">
                                                1 AP
                                            </div>
                                        </div>
                                    </button>
                                ))}
                                
                                {getWatchtowerMoveTargets().length === 0 && (
                                    <div className="text-center text-gray-400 py-4">
                                        이동할 수 있는 망루가 없습니다.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* 카드 뽑기 메뉴 - 중앙에 표시 */}
                {showCardDrawMenu && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                        <div className="bg-gray-800 border border-gray-600 rounded-lg p-6 max-w-md w-full mx-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-white">
                                    카드 뽑기
                                </h3>
                                <button 
                                    onClick={handleCloseCardDrawMenu}
                                    className="text-gray-400 hover:text-white text-xl"
                                >
                                    ×
                                </button>
                            </div>
                            
                            <div className="space-y-3">
                                <div className="text-center text-white font-bold text-xl">
                                    카드 2장을 뽑았습니다!
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                                                         {drawnCards.map((card) => (
                                         <div key={card.id} className="bg-blue-600 border border-blue-400 rounded-lg p-3 text-center text-white">
                                             <div className="font-bold">{card.regionName}</div>
                                             <div className="text-sm">지역 카드</div>
                                         </div>
                                     ))}
                                </div>
                                <button
                                    onClick={handleConfirmCardDraw}
                                    className="w-full p-3 rounded-lg bg-green-600 hover:bg-green-700 text-white text-lg font-bold"
                                >
                                    턴 종료 및 카드 확인
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* 플레이어 행동 정보 - 하단 좌측 */}
                {currentPlayer && (
                    <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 rounded-lg p-4 text-white">
                        <div className="mb-3">
                            <h3 className="text-sm font-bold mb-2">{currentPlayer.name}</h3>
                            <div className="flex items-center space-x-2 mb-2">
                                <span className="text-xs">행동 포인트:</span>
                                <span className="text-lg font-bold text-yellow-400">{currentPlayer.actionPoints}</span>
                                <span className="text-xs text-gray-300">/ {currentPlayer.maxActionPoints}</span>
                            </div>
                        </div>
                        
                        <div className="space-y-2 text-xs">
                            <div className="flex justify-between">
                                <span>이동 (1 AP):</span>
                                <span className="text-green-400">가능</span>
                            </div>
                            <div className="flex justify-between">
                                <span>망루 건설 (1 AP):</span>
                                <span className="text-green-400">가능</span>
                            </div>
                            <div className="flex justify-between">
                                <span>망루 간 이동 (1 AP):</span>
                                <span className="text-green-400">가능</span>
                            </div>
                            <div className="flex justify-between">
                                <span>전투 (1 AP):</span>
                                <span className="text-green-400">가능</span>
                            </div>
                            <div className="flex justify-between">
                                <span>완전 소탕 (1 AP):</span>
                                <span className="text-green-400">가능</span>
                            </div>
                            <div className="flex justify-between">
                                <span>정보 보고 (1 AP):</span>
                                <span className="text-green-400">가능</span>
                            </div>
                            <div className="flex justify-between">
                                <span>정보 전달 (1 AP):</span>
                                <span className="text-green-400">가능</span>
                            </div>
                            <div className="flex justify-between">
                                <span>턴 종료 (0 AP):</span>
                                <span className="text-green-400">가능</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* 정보 카드 패널 - 하단 우측 */}
                {currentPlayer && (
                    <div className="absolute bottom-4 right-4 bg-black bg-opacity-70 rounded-lg p-4 text-white">
                        <h3 className="text-sm font-bold mb-3">정보 카드</h3>
                        <div className="space-y-2 text-xs">
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 rounded-full bg-red-600"></div>
                                <span>반란군 정보</span>
                                <span className="text-red-400 ml-auto">{currentPlayer.informationCards.rebel}개</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                                <span>침략군 정보</span>
                                <span className="text-blue-400 ml-auto">{currentPlayer.informationCards.invader}개</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 rounded-full bg-amber-700"></div>
                                <span>무법자 정보</span>
                                <span className="text-amber-400 ml-auto">{currentPlayer.informationCards.outlaw}개</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* 지역 카드 패널 - 상단 우측 */}
                {currentPlayer && (
                    <div className="absolute top-4 right-4 bg-black bg-opacity-70 rounded-lg p-4 text-white">
                        <h3 className="text-sm font-bold mb-3">지역 카드</h3>
                        <div className="space-y-2 text-xs">
                            {currentPlayer.regionCards.length > 0 ? (
                                currentPlayer.regionCards.map((card) => (
                                    <div key={card.id} className="flex items-center space-x-2">
                                        <div 
                                            className="w-3 h-3 rounded-full" 
                                            style={{ backgroundColor: card.color }}
                                        ></div>
                                        <span>{card.regionName}</span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-gray-400 text-xs">보유한 지역 카드가 없습니다</div>
                            )}
                        </div>
                    </div>
                )}

                {/* 망루 정보 패널 - 상단 좌측 */}
                <div className="absolute top-4 left-4 bg-black bg-opacity-70 rounded-lg p-4 text-white">
                    <h3 className="text-sm font-bold mb-3">망루 현황</h3>
                    <div className="space-y-2 text-xs">
                        {watchtowers.length > 0 ? (
                            watchtowers.map((watchtower) => {
                                const region = regions.find(r => r.regionId === watchtower.regionId);
                                return (
                                    <div key={watchtower.regionId} className="flex items-center space-x-2">
                                        <div className="w-3 h-3 rounded-full bg-purple-600"></div>
                                        <span>{region?.regionName}</span>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-gray-400 text-xs">설치된 망루가 없습니다</div>
                        )}
                    </div>
                </div>

                {/* 플레이어 카드덱 - 필드 위에 겹쳐서 표시 */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1">
                    {/* 지역 정보 카드들 */}
                    <div className="w-16 h-24 bg-blue-600 border-2 border-blue-400 rounded shadow-lg transform rotate-12 hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">브라이우드</div>
                        <div className="text-xs text-center text-blue-200">고블린</div>
                    </div>
                    <div className="w-16 h-24 bg-red-600 border-2 border-red-400 rounded shadow-lg transform rotate-6 hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">카르모라</div>
                        <div className="text-xs text-center text-red-200">오크</div>
                    </div>
                    <div className="w-16 h-24 bg-green-600 border-2 border-green-400 rounded shadow-lg hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">크레이번</div>
                        <div className="text-xs text-center text-green-200">트롤</div>
                    </div>
                    <div className="w-16 h-24 bg-purple-600 border-2 border-purple-400 rounded shadow-lg transform -rotate-6 hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">특수 이벤트</div>
                        <div className="text-xs text-center text-purple-200">폭풍</div>
                    </div>
                    <div className="w-16 h-24 bg-yellow-600 border-2 border-yellow-400 rounded shadow-lg transform -rotate-12 hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">특수 이벤트</div>
                        <div className="text-xs text-center text-yellow-200">지진</div>
                    </div>
                </div>

                {/* 게임 상태 표시 */}
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-black bg-opacity-50 px-4 py-2 rounded">
                        <span className="text-white font-bold">
                            턴 3 - {currentPlayer?.name}의 차례
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}