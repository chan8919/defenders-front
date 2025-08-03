import React, { useState, useEffect } from 'react';
import { GameplayDisplay } from '../GameplayDisplay';
import { GameMenu } from '../GameMenu';

type AppState = 'menu' | 'game' | 'loading';

export function Body() {
    const [appState, setAppState] = useState<AppState>('menu');
    const [currentGameId, setCurrentGameId] = useState<string | null>(null);

    // 세션 복구 시도
    useEffect(() => {
        const savedGameId = localStorage.getItem('currentGameId');
        if (savedGameId) {
            // 서버에 세션 복구 요청
            restoreGameSession(savedGameId);
        }
    }, []);

    const restoreGameSession = async (gameId: string) => {
        try {
            setAppState('loading');
            // 실제 구현에서는 서버 API 호출
            // const session = await fetchGameSession(gameId);
            // if (session && session.isActive) {
            //     setGameSession(session);
            //     setCurrentGameId(gameId);
            //     setAppState('game');
            // } else {
            //     localStorage.removeItem('currentGameId');
            //     setAppState('menu');
            // }
            
            // 임시로 바로 게임으로 이동 (실제로는 세션 확인 후)
            setCurrentGameId(gameId);
            setAppState('game');
        } catch (error) {
            console.error('세션 복구 실패:', error);
            localStorage.removeItem('currentGameId');
            setAppState('menu');
        }
    };

    const startGame = (gameId: string) => {
        setCurrentGameId(gameId);
        localStorage.setItem('currentGameId', gameId);
        setAppState('game');
    };

    const exitGame = () => {
        setCurrentGameId(null);
        localStorage.removeItem('currentGameId');
        setAppState('menu');
    };

    const goToMenu = () => {
        setAppState('menu');
    };

    return (
        <div className="min-h-screen bg-gray-900">
            {/* 로딩 상태 */}
            {appState === 'loading' && (
                <div className="flex items-center justify-center h-screen">
                    <div className="text-white text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                        <p>게임 세션 복구 중...</p>
                    </div>
                </div>
            )}

            {/* 게임 메뉴 */}
            {appState === 'menu' && (
                <GameMenu onStartGame={startGame} />
            )}

            {/* 게임 플레이 */}
            {appState === 'game' && currentGameId && (
                <GameplayDisplay 
                    gameId={currentGameId}
                    onExitGame={exitGame}
                    onGoToMenu={goToMenu}
                />
            )}
        </div>
    );
}