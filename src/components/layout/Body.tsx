import React from 'react';
import { GameplayDisplay } from '../GameplayDisplay';

export function Body() {
    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">Body</h1>
                <div className="flex justify-center">
                    <img 
                        src="/img/assets/castle/castle01.svg" 
                        alt="castle" 
                        className="w-64 h-64 object-contain shadow-lg rounded-lg"
                    />
                </div>
                <GameplayDisplay />
            </div>
        </div>
    )
}