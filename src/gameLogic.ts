// 게임 데이터 타입 정의
export interface IRegion {
    regionId: string;
    regionName: string;
    regionDescription: string;
    regionImageUrl: string;
    x: number;
    y: number;
    radius: number;
    color: string;
    connectedRegions: string[];
}

export interface IEnemy {
    id: string;
    type: 'rebel' | 'invader' | 'outlaw';
    name: string;
    description: string;
    color: string;
}

export interface IWatchtower {
    regionId: string;
    isActive: boolean;
}

export interface IRegionCard {
    id: string;
    regionId: string;
    regionName: string;
    color: string;
}

export interface IPlayer {
    id: string;
    name: string;
    currentRegion: string;
    actionPoints: number;
    maxActionPoints: number;
    isCurrentTurn: boolean;
    informationCards: {
        rebel: number;
        invader: number;
        outlaw: number;
    };
    regionCards: IRegionCard[];
}

export interface IRegionEnemies {
    regionId: string;
    enemies: { type: string; count: number }[];
}

export interface IAction {
    id: string;
    name: string;
    description: string;
    actionPoints: number;
    isAvailable: boolean;
    type: 'move' | 'build' | 'eradicate' | 'combat' | 'share' | 'pass' | 'transfer' | 'watchtower_move' | 'end_turn';
}

export interface ITransferAction {
    id: string;
    name: string;
    description: string;
    actionPoints: number;
    isAvailable: boolean;
    type: 'transfer';
    targetPlayer: IPlayer;
    cardType: 'rebel' | 'invader' | 'outlaw';
}

export interface IGameState {
    gameId: string;
    players: IPlayer[];
    watchtowers: IWatchtower[];
    regionEnemies: IRegionEnemies[];
    currentTurn: number;
    maxTurns: number;
    gameStatus: 'waiting' | 'playing' | 'finished';
    winner?: string;
}

// 게임 데이터 상수
export const ENEMY_TYPES: IEnemy[] = [
    {
        id: 'rebel',
        type: 'rebel',
        name: '반란군',
        description: '지역 통치에 반발하는 무장 세력',
        color: '#dc2626'
    },
    {
        id: 'invader',
        type: 'invader',
        name: '침략군',
        description: '외부에서 침입한 전사들',
        color: '#1d4ed8'
    },
    {
        id: 'outlaw',
        type: 'outlaw',
        name: '무법자',
        description: '길을 지키는 무법자들',
        color: '#7c2d12'
    }
];

export const REGIONS: IRegion[] = [
    {
        regionId: '1',
        regionName: '브라이우드',
        regionDescription: '고용한 숲속 마을입니다.',
        regionImageUrl: '',
        x: 80, y: 60, radius: 8, color: '#4ade80',
        connectedRegions: ['2', '6']
    },
    // ... 나머지 지역들도 동일한 형식으로 정의
];

export const AVAILABLE_REGION_CARDS: IRegionCard[] = [
    { id: 'card_2', regionId: '2', regionName: '스톤헤이븐', color: '#4ade80' },
    { id: 'card_4', regionId: '4', regionName: '그레인할로우', color: '#4ade80' },
    // ... 나머지 카드들도 동일한 형식으로 정의
];

// 게임 로직 함수들
export class GameLogic {
    // 최단 경로 계산 (BFS)
    static calculateShortestPath(startRegion: string, targetRegion: string, regions: IRegion[]): number {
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
        
        return Infinity;
    }

    // 이동 가능 여부 확인
    static canMoveToRegion(player: IPlayer, targetRegionId: string, regions: IRegion[]): boolean {
        const distance = this.calculateShortestPath(player.currentRegion, targetRegionId, regions);
        return distance <= player.actionPoints;
    }

    // 전체 이동 가능 지역 찾기
    static getMovableRegions(player: IPlayer, regions: IRegion[]): IRegion[] {
        return regions.filter(region => 
            region.regionId !== player.currentRegion && 
            this.canMoveToRegion(player, region.regionId, regions)
        );
    }

    // 이동 비용 계산
    static getMoveCost(player: IPlayer, targetRegionId: string, regions: IRegion[]): number {
        return this.calculateShortestPath(player.currentRegion, targetRegionId, regions);
    }

    // 특정 지역의 적군 정보 가져오기
    static getEnemiesInRegion(regionId: string, regionEnemies: IRegionEnemies[]): { type: string; count: number }[] {
        const regionEnemy = regionEnemies.find(re => re.regionId === regionId);
        return regionEnemy ? regionEnemy.enemies : [];
    }

    // 특정 지역에 있는 플레이어들 가져오기
    static getPlayersInRegion(regionId: string, players: IPlayer[]): IPlayer[] {
        return players.filter(player => player.currentRegion === regionId);
    }

    // 특정 지역에 망루가 있는지 확인
    static hasWatchtower(regionId: string, watchtowers: IWatchtower[]): boolean {
        return watchtowers.some(wt => wt.regionId === regionId && wt.isActive);
    }

    // 망루 간 이동 가능한 지역들 가져오기
    static getWatchtowerMoveTargets(currentPlayer: IPlayer, watchtowers: IWatchtower[]): IWatchtower[] {
        return watchtowers.filter(wt => wt.isActive && wt.regionId !== currentPlayer.currentRegion);
    }

    // 사용 가능한 행동들 계산
    static getAvailableActions(
        regionId: string, 
        currentPlayer: IPlayer, 
        regions: IRegion[], 
        regionEnemies: IRegionEnemies[], 
        watchtowers: IWatchtower[],
        gameState: IGameState
    ): IAction[] {
        const actions: IAction[] = [];
        const enemies = this.getEnemiesInRegion(regionId, regionEnemies);
        const isCurrentRegion = currentPlayer.currentRegion === regionId;
        const canMoveTo = this.canMoveToRegion(currentPlayer, regionId, regions);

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

        // 망루 건설 행동
        if (isCurrentRegion) {
            const hasRegionCard = currentPlayer.regionCards.some(card => card.regionId === regionId);
            const hasWatchtowerAlready = this.hasWatchtower(regionId, watchtowers);
            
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

        // 망루 간 이동
        if (isCurrentRegion && this.hasWatchtower(regionId, watchtowers)) {
            const otherWatchtowers = this.getWatchtowerMoveTargets(currentPlayer, watchtowers);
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

        // 전투 행동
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

        // 적 완전 소탕
        if (isCurrentRegion) {
            enemies.forEach(enemy => {
                if (currentPlayer.informationCards[enemy.type as keyof typeof currentPlayer.informationCards] >= 4) {
                    actions.push({
                        id: `eradicate_${enemy.type}`,
                        name: `${ENEMY_TYPES.find(e => e.id === enemy.type)?.name} 완전 소탕`,
                        description: `${ENEMY_TYPES.find(e => e.id === enemy.type)?.name}을 완전히 소탕합니다`,
                        actionPoints: 1,
                        isAvailable: currentPlayer.actionPoints >= 1,
                        type: 'eradicate'
                    });
                }
            });
        }

        // 정보 보고
        if (isCurrentRegion) {
            const playersInRegion = gameState.players.filter((p: IPlayer) => p.currentRegion === regionId && p.id !== currentPlayer.id);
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

        // 정보 전달
        if (isCurrentRegion) {
            const hasCards = Object.values(currentPlayer.informationCards).some(count => count > 0);
            const otherPlayersInRegion = gameState.players.filter((p: IPlayer) => p.currentRegion === regionId && p.id !== currentPlayer.id);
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

        // 턴 종료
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

        // 패스
        actions.push({
            id: 'pass',
            name: '패스',
            description: '아무것도 하지 않습니다',
            actionPoints: 0,
            isAvailable: true,
            type: 'pass'
        });

        return actions;
    }

    // 정보 전달 가능한 행동들 계산
    static getTransferActions(regionId: string, currentPlayer: IPlayer, players: IPlayer[]): ITransferAction[] {
        const transferActions: ITransferAction[] = [];
        const playersInRegion = this.getPlayersInRegion(regionId, players);
        const otherPlayersInRegion = playersInRegion.filter(p => p.id !== currentPlayer.id);

        if (otherPlayersInRegion.length === 0) return transferActions;

        otherPlayersInRegion.forEach(targetPlayer => {
            Object.entries(currentPlayer.informationCards).forEach(([cardType, count]) => {
                if (count > 0) {
                    transferActions.push({
                        id: `transfer_${targetPlayer.id}_${cardType}`,
                        name: `${targetPlayer.name}에게 ${ENEMY_TYPES.find(e => e.id === cardType)?.name} 정보 전달`,
                        description: `${ENEMY_TYPES.find(e => e.id === cardType)?.name} 정보 카드를 전달합니다`,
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
    }

    // 카드 뽑기
    static drawCards(count: number, availableCards: IRegionCard[]): IRegionCard[] {
        const shuffledCards = [...availableCards].sort(() => Math.random() - 0.5);
        return shuffledCards.slice(0, count);
    }

    // 턴 넘기기
    static endTurn(gameState: IGameState): IGameState {
        const currentPlayerIndex = gameState.players.findIndex(p => p.isCurrentTurn);
        const nextPlayerIndex = (currentPlayerIndex + 1) % gameState.players.length;
        
        // 카드 2장 뽑기
        const drawnCards = this.drawCards(2, AVAILABLE_REGION_CARDS);
        
        const updatedPlayers = gameState.players.map((player, index) => {
            if (index === currentPlayerIndex) {
                return {
                    ...player,
                    regionCards: [...player.regionCards, ...drawnCards],
                    actionPoints: 5,
                    isCurrentTurn: false
                };
            } else if (index === nextPlayerIndex) {
                return {
                    ...player,
                    isCurrentTurn: true,
                    actionPoints: 5
                };
            }
            return player;
        });

        return {
            ...gameState,
            players: updatedPlayers,
            currentTurn: gameState.currentTurn + 1
        };
    }

    // 행동 실행
    static executeAction(
        action: IAction,
        gameState: IGameState,
        targetRegionId?: string,
        targetPlayerId?: string,
        cardType?: string
    ): IGameState {
        const currentPlayer = gameState.players.find(p => p.isCurrentTurn);
        if (!currentPlayer) return gameState;

        let updatedPlayers = [...gameState.players];
        const updatedWatchtowers = [...gameState.watchtowers];
        let updatedRegionEnemies = [...gameState.regionEnemies];

        switch (action.type) {
            case 'move':
                if (targetRegionId) {
                    updatedPlayers = updatedPlayers.map(player => 
                        player.id === currentPlayer.id 
                            ? { ...player, currentRegion: targetRegionId, actionPoints: player.actionPoints - 1 }
                            : player
                    );
                }
                break;

            case 'build':
                if (targetRegionId) {
                    // 망루 설치
                    updatedWatchtowers.push({ regionId: targetRegionId, isActive: true });
                    
                    // 지역 카드 제거
                    const regionCard = currentPlayer.regionCards.find(card => card.regionId === targetRegionId);
                    if (regionCard) {
                        updatedPlayers = updatedPlayers.map(player => 
                            player.id === currentPlayer.id 
                                ? { 
                                    ...player, 
                                    regionCards: player.regionCards.filter(card => card.id !== regionCard.id),
                                    actionPoints: player.actionPoints - 1 
                                }
                                : player
                        );
                    }
                }
                break;

            case 'watchtower_move':
                if (targetRegionId) {
                    updatedPlayers = updatedPlayers.map(player => 
                        player.id === currentPlayer.id 
                            ? { ...player, currentRegion: targetRegionId, actionPoints: player.actionPoints - 1 }
                            : player
                    );
                }
                break;

            case 'combat':
                if (targetRegionId) {
                    const enemies = this.getEnemiesInRegion(targetRegionId, updatedRegionEnemies);
                    if (enemies.length > 0) {
                        // 첫 번째 적군 제거
                        updatedRegionEnemies = updatedRegionEnemies.map(re => 
                            re.regionId === targetRegionId 
                                ? { ...re, enemies: re.enemies.slice(1) }
                                : re
                        );
                        
                        updatedPlayers = updatedPlayers.map(player => 
                            player.id === currentPlayer.id 
                                ? { ...player, actionPoints: player.actionPoints - 1 }
                                : player
                        );
                    }
                }
                break;

            case 'eradicate':
                if (targetRegionId && cardType) {
                    // 해당 타입의 모든 적군 제거
                    updatedRegionEnemies = updatedRegionEnemies.map(re => 
                        re.regionId === targetRegionId 
                            ? { ...re, enemies: re.enemies.filter(e => e.type !== cardType) }
                            : re
                    );
                    
                    updatedPlayers = updatedPlayers.map(player => 
                        player.id === currentPlayer.id 
                            ? { ...player, actionPoints: player.actionPoints - 1 }
                            : player
                    );
                }
                break;

            case 'transfer':
                if (targetPlayerId && cardType) {
                    const targetPlayer = updatedPlayers.find(p => p.id === targetPlayerId);
                    if (targetPlayer) {
                        updatedPlayers = updatedPlayers.map(player => {
                            if (player.id === currentPlayer.id) {
                                return {
                                    ...player,
                                    informationCards: {
                                        ...player.informationCards,
                                        [cardType as keyof typeof player.informationCards]: player.informationCards[cardType as keyof typeof player.informationCards] - 1
                                    },
                                    actionPoints: player.actionPoints - 1
                                };
                            } else if (player.id === targetPlayerId) {
                                return {
                                    ...player,
                                    informationCards: {
                                        ...player.informationCards,
                                        [cardType as keyof typeof player.informationCards]: player.informationCards[cardType as keyof typeof player.informationCards] + 1
                                    }
                                };
                            }
                            return player;
                        });
                    }
                }
                break;

            case 'end_turn':
                return this.endTurn(gameState);

            case 'pass':
            default:
                // 아무것도 하지 않음
                break;
        }

        return {
            ...gameState,
            players: updatedPlayers,
            watchtowers: updatedWatchtowers,
            regionEnemies: updatedRegionEnemies
        };
    }

    // 게임 상태 검증
    static validateGameState(gameState: IGameState): boolean {
        // 최소 1명의 플레이어가 있어야 함
        if (gameState.players.length === 0) return false;

        // 정확히 1명의 플레이어만 현재 턴이어야 함
        const currentTurnPlayers = gameState.players.filter(p => p.isCurrentTurn);
        if (currentTurnPlayers.length !== 1) return false;

        // 모든 플레이어의 행동 포인트가 0 이상이어야 함
        if (gameState.players.some(p => p.actionPoints < 0)) return false;

        return true;
    }

    // 게임 종료 조건 확인
    static checkGameEnd(gameState: IGameState): { isEnded: boolean; winner?: string; reason?: string } {
        // 모든 적군이 제거되었는지 확인
        const totalEnemies = gameState.regionEnemies.reduce((sum, re) => 
            sum + re.enemies.reduce((regionSum, enemy) => regionSum + enemy.count, 0), 0
        );

        if (totalEnemies === 0) {
            return { isEnded: true, winner: 'players', reason: '모든 적군을 제거했습니다!' };
        }

        // 최대 턴 수에 도달했는지 확인
        if (gameState.currentTurn >= gameState.maxTurns) {
            return { isEnded: true, winner: 'enemies', reason: '최대 턴 수에 도달했습니다.' };
        }

        // 특정 지역에 너무 많은 적군이 있는지 확인 (게임 오버 조건)
        const maxEnemiesInRegion = Math.max(...gameState.regionEnemies.map(re => 
            re.enemies.reduce((sum, enemy) => sum + enemy.count, 0)
        ));

        if (maxEnemiesInRegion >= 8) {
            return { isEnded: true, winner: 'enemies', reason: '한 지역에 너무 많은 적군이 모였습니다.' };
        }

        return { isEnded: false };
    }
}

// 서버에서 사용할 게임 이벤트 타입들
export interface IGameEvent {
    type: 'player_joined' | 'player_left' | 'action_executed' | 'turn_ended' | 'game_ended';
    playerId?: string;
    action?: IAction;
    gameState: IGameState;
    timestamp: number;
}

// 게임 설정
export const GAME_CONFIG = {
    MAX_ACTION_POINTS: 5,
    CARDS_PER_TURN: 2,
    MAX_TURNS: 20,
    MAX_ENEMIES_PER_REGION: 8,
    WATCHTOWER_COST: 1,
    MOVE_COST: 1,
    COMBAT_COST: 1,
    ERADICATE_COST: 1,
    TRANSFER_COST: 1,
    SHARE_COST: 1
}; 