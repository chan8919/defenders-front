import React from 'react';

export function Header() {
    return (
        <header className="bg-gray-800 text-white shadow-lg">
            <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    {/* 좌측: 게임 로고/이름 */}
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-sm">D</span>
                        </div>
                        <h1 className="text-2xl font-bold text-white">Defenders</h1>
                    </div>
                    
                    {/* 우측: 네비게이션 메뉴 (필요시 확장 가능) */}
                    <nav className="hidden md:flex items-center space-x-6">
                        <a href="#" className="text-gray-300 hover:text-white transition-colors">
                            게임
                        </a>
                        <a href="#" className="text-gray-300 hover:text-white transition-colors">
                            랭킹
                        </a>
                        <a href="#" className="text-gray-300 hover:text-white transition-colors">
                            설정
                        </a>
                    </nav>
                    
                    {/* 모바일 메뉴 버튼 */}
                    <div className="md:hidden">
                        <button className="text-white hover:text-gray-300 transition-colors">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}