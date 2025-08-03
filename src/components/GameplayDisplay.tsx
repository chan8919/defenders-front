import React from 'react';

export function GameplayDisplay() {
    return (
        <div className="flex h-screen bg-gray-900 text-white border-8 border-blue-600 m-4">
            {/* 좌측 패널 - 게임 정보, 참가자, 채팅 */}
            <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
                {/* 게임 세션 정보 */}
                <div className="p-4 border-b border-gray-700">
                    <h2 className="text-lg font-bold mb-3">게임 세션</h2>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span>게임 코드:</span>
                            <span className="font-mono">ABC123</span>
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
                    {/* 게임 보드 그리드 */}
                    <div className="grid grid-cols-5 gap-2 p-4 h-full">
                        {Array.from({ length: 20 }, (_, i) => (
                            <div 
                                key={i}
                                className="bg-green-600 border border-green-500 rounded flex items-center justify-center text-xs"
                            >
                                지역 {i + 1}
                            </div>
                        ))}
                    </div>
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

                {/* 플레이어 캐릭터들 */}
                <div className="absolute top-4 left-4">
                    <div className="w-8 h-8 bg-blue-500 rounded-full border-2 border-white shadow-lg"></div>
                </div>
                <div className="absolute top-4 right-4">
                    <div className="w-8 h-8 bg-red-500 rounded-full border-2 border-white shadow-lg"></div>
                </div>
                <div className="absolute bottom-20 left-4">
                    <div className="w-8 h-8 bg-green-500 rounded-full border-2 border-white shadow-lg"></div>
                </div>
            </div>
        </div>
    );
}