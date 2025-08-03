import React, { useState, useEffect } from 'react';

interface GameSession {
    id: string;
    name: string;
    players: number;
    maxPlayers: number;
    status: 'waiting' | 'playing' | 'finished';
    createdAt: string;
    mapName: string;
    hostPlayer: string;
}

interface GameMenuProps {
    onStartGame: (gameId: string) => void;
}

export function GameMenu({ onStartGame }: GameMenuProps) {
    const [activeTab, setActiveTab] = useState<'create' | 'find' | 'join'>('create');
    const [availableGames, setAvailableGames] = useState<GameSession[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // 게임 생성 폼 상태
    const [createGameForm, setCreateGameForm] = useState({
        gameName: '',
        maxPlayers: 2,
        isPrivate: false,
        password: ''
    });

    // 게임 참여 폼 상태
    const [joinGameForm, setJoinGameForm] = useState({
        gameId: '',
        password: ''
    });

    useEffect(() => {
        if (activeTab === 'find') {
            loadAvailableGames();
        }
    }, [activeTab]);

    // 게임 생성 기능
    const handleCreateGame = async () => {
        if (!createGameForm.gameName.trim()) {
            setError('게임 이름을 입력해주세요.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/games', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(createGameForm),
            });

            if (response.ok) {
                const newGame = await response.json();
                onStartGame(newGame.id);
            } else {
                const errorData = await response.json();
                setError(errorData.message || '게임 생성에 실패했습니다.');
            }
        } catch (error) {
            setError('서버 연결에 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    // 게임 찾기 기능
    const loadAvailableGames = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/games/available');
            if (response.ok) {
                const games = await response.json();
                setAvailableGames(games);
            } else {
                setError('게임 목록을 불러올 수 없습니다.');
            }
        } catch (error) {
            setError('서버 연결에 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    // 게임 참여 기능
    const handleJoinGame = async (gameId: string, password?: string) => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/games/${gameId}/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ password }),
            });

            if (response.ok) {
                onStartGame(gameId);
            } else {
                const errorData = await response.json();
                setError(errorData.message || '게임 참여에 실패했습니다.');
            }
        } catch (error) {
            setError('서버 연결에 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const handleJoinByCode = async () => {
        if (!joinGameForm.gameId.trim()) {
            setError('게임 코드를 입력해주세요.');
            return;
        }

        await handleJoinGame(joinGameForm.gameId, joinGameForm.password);
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                                         {/* 헤더 */}
                     <div className="text-center mb-8">
                         <h1 className="text-4xl font-bold text-white mb-4">
                             Defenders 게임 메뉴
                         </h1>
                         <p className="text-gray-300 text-lg">
                             전략적 보드게임의 새로운 경험을 시작하세요
                         </p>
                         
                         {/* 임시 게임화면 보기 버튼 */}
                         <div className="mt-6">
                             <button
                                 onClick={() => onStartGame('temp-game-123')}
                                 className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                             >
                                 🎮 임시 게임화면 보기 (개발용)
                             </button>
                         </div>
                     </div>

                    {/* 탭 네비게이션 */}
                    <div className="flex justify-center mb-8">
                        <div className="bg-gray-800 rounded-lg p-1 flex">
                            <button
                                onClick={() => setActiveTab('create')}
                                className={`px-6 py-3 rounded-md transition-colors ${
                                    activeTab === 'create'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-gray-300 hover:text-white'
                                }`}
                            >
                                게임 생성
                            </button>
                            <button
                                onClick={() => setActiveTab('find')}
                                className={`px-6 py-3 rounded-md transition-colors ${
                                    activeTab === 'find'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-gray-300 hover:text-white'
                                }`}
                            >
                                게임 찾기
                            </button>
                            <button
                                onClick={() => setActiveTab('join')}
                                className={`px-6 py-3 rounded-md transition-colors ${
                                    activeTab === 'join'
                                        ? 'bg-blue-600 text-white'
                                        : 'text-gray-300 hover:text-white'
                                }`}
                            >
                                게임 참여
                            </button>
                        </div>
                    </div>

                    {/* 에러 메시지 */}
                    {error && (
                        <div className="bg-red-600 text-white p-4 rounded-lg mb-6">
                            {error}
                        </div>
                    )}

                    {/* 게임 생성 탭 */}
                    {activeTab === 'create' && (
                        <div className="bg-gray-800 rounded-lg p-6">
                            <h2 className="text-2xl font-bold mb-6">새 게임 생성</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        게임 이름
                                    </label>
                                    <input
                                        type="text"
                                        value={createGameForm.gameName}
                                        onChange={(e) => setCreateGameForm({
                                            ...createGameForm,
                                            gameName: e.target.value
                                        })}
                                        className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                        placeholder="게임 이름을 입력하세요"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        최대 플레이어 수
                                    </label>
                                    <select
                                        value={createGameForm.maxPlayers}
                                        onChange={(e) => setCreateGameForm({
                                            ...createGameForm,
                                            maxPlayers: parseInt(e.target.value)
                                        })}
                                        className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                    >
                                        <option value={1}>1명</option>
                                        <option value={2}>2명</option>
                                        <option value={3}>3명</option>
                                        <option value={4}>4명</option>
                                    </select>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <input
                                        type="checkbox"
                                        id="isPrivate"
                                        checked={createGameForm.isPrivate}
                                        onChange={(e) => setCreateGameForm({
                                            ...createGameForm,
                                            isPrivate: e.target.checked
                                        })}
                                        className="rounded"
                                    />
                                    <label htmlFor="isPrivate" className="text-sm">
                                        비공개 게임
                                    </label>
                                </div>

                                {createGameForm.isPrivate && (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            비밀번호
                                        </label>
                                        <input
                                            type="password"
                                            value={createGameForm.password}
                                            onChange={(e) => setCreateGameForm({
                                                ...createGameForm,
                                                password: e.target.value
                                            })}
                                            className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                            placeholder="비밀번호를 입력하세요"
                                        />
                                    </div>
                                )}

                                <button
                                    onClick={handleCreateGame}
                                    disabled={loading}
                                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-colors"
                                >
                                    {loading ? '게임 생성 중...' : '게임 생성'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* 게임 찾기 탭 */}
                    {activeTab === 'find' && (
                        <div className="bg-gray-800 rounded-lg p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold">사용 가능한 게임</h2>
                                <button
                                    onClick={loadAvailableGames}
                                    disabled={loading}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-2 rounded transition-colors"
                                >
                                    새로고침
                                </button>
                            </div>

                            {loading ? (
                                <div className="text-center py-8">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                                    <p>게임 목록을 불러오는 중...</p>
                                </div>
                            ) : availableGames.length === 0 ? (
                                <div className="text-center py-8 text-gray-400">
                                    사용 가능한 게임이 없습니다.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {availableGames.map(game => (
                                        <div key={game.id} className="bg-gray-700 rounded-lg p-4">
                                            <div className="flex justify-between items-start mb-3">
                                                <h3 className="text-lg font-semibold">{game.name}</h3>
                                                <span className={`px-2 py-1 rounded text-xs ${
                                                    game.status === 'waiting' ? 'bg-yellow-600' : 'bg-green-600'
                                                }`}>
                                                    {game.status === 'waiting' ? '대기 중' : '진행 중'}
                                                </span>
                                            </div>
                                            
                                            <div className="space-y-1 text-sm text-gray-300 mb-3">
                                                <div>플레이어: {game.players}/{game.maxPlayers}</div>
                                                <div>맵: {game.mapName}</div>
                                                <div>호스트: {game.hostPlayer}</div>
                                            </div>
                                            
                                            <button
                                                onClick={() => handleJoinGame(game.id)}
                                                disabled={game.status !== 'waiting' || game.players >= game.maxPlayers}
                                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 py-2 rounded transition-colors"
                                            >
                                                참가하기
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* 게임 참여 탭 */}
                    {activeTab === 'join' && (
                        <div className="bg-gray-800 rounded-lg p-6">
                            <h2 className="text-2xl font-bold mb-6">게임 코드로 참여</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        게임 코드
                                    </label>
                                    <input
                                        type="text"
                                        value={joinGameForm.gameId}
                                        onChange={(e) => setJoinGameForm({
                                            ...joinGameForm,
                                            gameId: e.target.value
                                        })}
                                        className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                        placeholder="게임 코드를 입력하세요"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        비밀번호 (필요시)
                                    </label>
                                    <input
                                        type="password"
                                        value={joinGameForm.password}
                                        onChange={(e) => setJoinGameForm({
                                            ...joinGameForm,
                                            password: e.target.value
                                        })}
                                        className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                        placeholder="비밀번호를 입력하세요"
                                    />
                                </div>

                                <button
                                    onClick={handleJoinByCode}
                                    disabled={loading}
                                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-colors"
                                >
                                    {loading ? '참여 중...' : '게임 참여'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

