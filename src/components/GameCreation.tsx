import React, { useState } from 'react';
import { useGameCreation } from '../hooks/useGameCreation';

interface GameCreationProps {
  onGameCreated?: (sessionId: string, playerId: string, playerName: string) => void;
}

export const GameCreation: React.FC<GameCreationProps> = ({ onGameCreated }) => {
  const { isLoading, error, createGameSession, clearError } = useGameCreation();
  
  const [formData, setFormData] = useState({
    gameName: '',
    maxPlayers: 4,
    isPrivate: false,
    hostPlayerName: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) : type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.gameName.trim() || !formData.hostPlayerName.trim()) {
      alert('게임명과 호스트 플레이어명을 입력해주세요.');
      return;
    }

    try {
      const result = await createGameSession({
        gameName: formData.gameName,
        maxPlayers: formData.maxPlayers,
        isPrivate: formData.isPrivate,
        hostPlayer: {
          playerName: formData.hostPlayerName,
        },
      });

      if (result) {
        // 성공 시 콜백 호출
        onGameCreated?.(result.sessionId, result.hostPlayer.playerId, result.hostPlayer.playerName);
        
        // 폼 초기화
        setFormData({
          gameName: '',
          maxPlayers: 4,
          isPrivate: false,
          hostPlayerName: '',
        });
      }
    } catch (error) {
      console.error('게임 생성 실패:', error);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">새 게임 생성</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          <strong>에러:</strong> {error}
          <button
            onClick={clearError}
            className="ml-2 text-red-500 hover:text-red-700"
          >
            ✕
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 게임명 */}
        <div>
          <label htmlFor="gameName" className="block text-sm font-medium text-gray-700 mb-1">
            게임명 *
          </label>
          <input
            type="text"
            id="gameName"
            name="gameName"
            value={formData.gameName}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="게임명을 입력하세요"
            required
          />
        </div>

        {/* 호스트 플레이어명 */}
        <div>
          <label htmlFor="hostPlayerName" className="block text-sm font-medium text-gray-700 mb-1">
            호스트 플레이어명 *
          </label>
          <input
            type="text"
            id="hostPlayerName"
            name="hostPlayerName"
            value={formData.hostPlayerName}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="플레이어명을 입력하세요"
            required
          />
        </div>

        {/* 최대 플레이어 수 */}
        <div>
          <label htmlFor="maxPlayers" className="block text-sm font-medium text-gray-700 mb-1">
            최대 플레이어 수
          </label>
          <select
            id="maxPlayers"
            name="maxPlayers"
            value={formData.maxPlayers}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={2}>2명</option>
            <option value={3}>3명</option>
            <option value={4}>4명</option>
            <option value={5}>5명</option>
            <option value={6}>6명</option>
          </select>
        </div>

        {/* 비공개 게임 */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="isPrivate"
            name="isPrivate"
            checked={formData.isPrivate}
            onChange={handleInputChange}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="isPrivate" className="ml-2 block text-sm text-gray-700">
            비공개 게임
          </label>
        </div>

        {/* 생성 버튼 */}
        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-2 px-4 rounded-md font-medium ${
            isLoading
              ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'
          }`}
        >
          {isLoading ? '생성 중...' : '게임 생성'}
        </button>
      </form>

      {/* 서버 정보 */}
      <div className="mt-4 p-3 bg-gray-100 rounded-md">
        <p className="text-sm text-gray-600">
          <strong>서버:</strong> localhost:3000
        </p>
      </div>
    </div>
  );
}; 