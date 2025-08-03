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
}

// 지역 데이터 - 노드 크기 축소 및 자연스러운 배치
const regions: IRegion[] = [
    {
        regionId: '1',
        regionName: '브라이우드',
        regionDescription: '고용한 숲속 마을입니다.',
        regionImageUrl: '',
        x: 80, y: 60, radius: 8, color: '#4ade80'
    },
    {
        regionId: '2',
        regionName: '스톤헤이븐',
        regionDescription: '바위 절벽 근처 항구 마을입니다.',
        regionImageUrl: '',
        x: 180, y: 80, radius: 8, color: '#4ade80'
    },
    {
        regionId: '3',
        regionName: '에덴브룩',
        regionDescription: '낙원 같은 계곡과 시냇물이 흐르는 마을입니다.',
        regionImageUrl: '',
        x: 280, y: 50, radius: 8, color: '#4ade80'
    },
    {
        regionId: '4',
        regionName: '그레인할로우',
        regionDescription: '곡식이 자라는 넓은 평야 마을입니다.',
        regionImageUrl: '',
        x: 380, y: 70, radius: 8, color: '#4ade80'
    },
    {
        regionId: '5',
        regionName: '델름리스',
        regionDescription: '습지대와 연못이 많은 마을입니다.',
        regionImageUrl: '',
        x: 480, y: 90, radius: 8, color: '#4ade80'
    },
    {
        regionId: '6',
        regionName: '하이로크',
        regionDescription: '산악 고지대 요새 마을입니다.',
        regionImageUrl: '',
        x: 120, y: 140, radius: 8, color: '#4ade80'
    },
    {
        regionId: '7',
        regionName: '카르모라',
        regionDescription: '광산이 번창한 고산 지대 마을입니다.',
        regionImageUrl: '',
        x: 220, y: 160, radius: 8, color: '#4ade80'
    },
    {
        regionId: '8',
        regionName: '드라켄리치',
        regionDescription: '용의 전설이 내려오는 고산 마을입니다.',
        regionImageUrl: '',
        x: 320, y: 130, radius: 8, color: '#4ade80'
    },
    {
        regionId: '9',
        regionName: '윈드그라스',
        regionDescription: '바람이 센 고원지대의 목초지 마을입니다.',
        regionImageUrl: '',
        x: 420, y: 150, radius: 8, color: '#4ade80'
    },
    {
        regionId: '10',
        regionName: '레드스파인',
        regionDescription: '붉은 산맥 기슭의 전초 마을입니다.',
        regionImageUrl: '',
        x: 520, y: 170, radius: 8, color: '#4ade80'
    },
    {
        regionId: '11',
        regionName: '페인헐름',
        regionDescription: '과거 전쟁터였던 마을입니다.',
        regionImageUrl: '',
        x: 90, y: 220, radius: 8, color: '#4ade80'
    },
    {
        regionId: '12',
        regionName: '크레이번',
        regionDescription: '대장간과 무기 제작으로 유명한 마을입니다.',
        regionImageUrl: '',
        x: 190, y: 240, radius: 8, color: '#4ade80'
    },
    {
        regionId: '13',
        regionName: '에버로스',
        regionDescription: '오래된 유적과 수도원이 있는 마을입니다.',
        regionImageUrl: '',
        x: 290, y: 210, radius: 8, color: '#4ade80'
    },
    {
        regionId: '14',
        regionName: '벨로윈',
        regionDescription: '오래된 가문이 지배하는 마을입니다.',
        regionImageUrl: '',
        x: 390, y: 230, radius: 8, color: '#4ade80'
    },
    {
        regionId: '15',
        regionName: '그리모어',
        regionDescription: '마법사나 연금술사가 많았던 마을입니다.',
        regionImageUrl: '',
        x: 490, y: 250, radius: 8, color: '#4ade80'
    },
    {
        regionId: '16',
        regionName: '블랙할로우',
        regionDescription: '안개가 자욱한 음침한 마을입니다.',
        regionImageUrl: '',
        x: 110, y: 300, radius: 8, color: '#4ade80'
    },
    {
        regionId: '17',
        regionName: '섀도우펠',
        regionDescription: '실종 사건이 잦은 으스스한 마을입니다.',
        regionImageUrl: '',
        x: 210, y: 320, radius: 8, color: '#4ade80'
    },
    {
        regionId: '18',
        regionName: '모어그렌',
        regionDescription: '오래된 저주가 있다는 전설의 마을입니다.',
        regionImageUrl: '',
        x: 310, y: 290, radius: 8, color: '#4ade80'
    },
    {
        regionId: '19',
        regionName: '다스크랜치',
        regionDescription: '해질녘이 유난히 오래 머무는 마을입니다.',
        regionImageUrl: '',
        x: 410, y: 310, radius: 8, color: '#4ade80'
    },
    {
        regionId: '20',
        regionName: '레일로렌',
        regionDescription: '옛 요정 숲의 경계에 있는 마을입니다.',
        regionImageUrl: '',
        x: 510, y: 330, radius: 8, color: '#4ade80'
    }
];

interface GameplayDisplayProps {
    gameId: string;
    onExitGame: () => void;
    onGoToMenu: () => void;
}

export function GameplayDisplay({ gameId, onExitGame, onGoToMenu }: GameplayDisplayProps) {
    const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

    const handleRegionClick = (regionId: string) => {
        setSelectedRegion(regionId);
        console.log('선택된 지역:', regionId);
    };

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

                {/* 선택된 지역 정보 */}
                {selectedRegion && (
                    <div className="p-4 border-b border-gray-700">
                        <h2 className="text-lg font-bold mb-3">지역 정보</h2>
                        <div className="space-y-2 text-sm">
                            {(() => {
                                const region = regions.find(r => r.regionId === selectedRegion);
                                return region ? (
                                    <>
                                        <div className="font-bold text-blue-400">{region.regionName}</div>
                                        <div className="text-gray-300">{region.regionDescription}</div>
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
                        <div className="flex items-center space-x-2 p-2 bg-blue-600 rounded">
                            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                            <span className="text-sm">플레이어1 (전사)</span>
                            <span className="text-xs text-gray-300">현재 턴</span>
                        </div>
                        <div className="flex items-center space-x-2 p-2 bg-gray-700 rounded">
                            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                            <span className="text-sm">플레이어2 (마법사)</span>
                        </div>
                        <div className="flex items-center space-x-2 p-2 bg-gray-700 rounded">
                            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                            <span className="text-sm">플레이어3 (궁수)</span>
                        </div>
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
                        
                        {/* 지역들 - 작은 노드로 자연스럽게 배치 */}
                        {regions.map((region) => (
                            <g key={region.regionId}>
                                {/* 지역 노드 (작은 원) */}
                                <circle 
                                    cx={region.x} 
                                    cy={region.y} 
                                    r={region.radius}
                                    fill={selectedRegion === region.regionId ? '#3b82f6' : region.color}
                                    stroke="#22c55e" 
                                    strokeWidth="2"
                                    className="region hover:fill-blue-400 cursor-pointer transition-colors"
                                    onClick={() => handleRegionClick(region.regionId)}
                                />
                                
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
                            </g>
                        ))}
                        
                        {/* 플레이어 위치 표시 - 노드와 같은 크기 */}
                        <circle cx="80" cy="60" r="8" fill="#ef4444" stroke="white" strokeWidth="2" />
                        <circle cx="220" cy="160" r="8" fill="#10b981" stroke="white" strokeWidth="2" />
                        <circle cx="390" cy="230" r="8" fill="#f59e0b" stroke="white" strokeWidth="2" />
                    </svg>
                </div>

                {/* 손패 카드들 - 필드 위에 겹쳐서 표시 */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1">
                    {/* 카드들을 겹쳐서 표시 */}
                    <div className="w-16 h-24 bg-blue-600 border-2 border-blue-400 rounded shadow-lg transform rotate-12 hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">공격</div>
                    </div>
                    <div className="w-16 h-24 bg-red-600 border-2 border-red-400 rounded shadow-lg transform rotate-6 hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">방어</div>
                    </div>
                    <div className="w-16 h-24 bg-green-600 border-2 border-green-400 rounded shadow-lg hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">이동</div>
                    </div>
                    <div className="w-16 h-24 bg-purple-600 border-2 border-purple-400 rounded shadow-lg transform -rotate-6 hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">마법</div>
                    </div>
                    <div className="w-16 h-24 bg-yellow-600 border-2 border-yellow-400 rounded shadow-lg transform -rotate-12 hover:rotate-0 transition-transform cursor-pointer">
                        <div className="text-xs text-center mt-1">특수</div>
                    </div>
                </div>

                {/* 게임 상태 표시 */}
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-black bg-opacity-50 px-4 py-2 rounded">
                        <span className="text-white font-bold">턴 3 - 플레이어1의 차례</span>
                    </div>
                </div>
            </div>
        </div>
    );
}