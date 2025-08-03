import React from 'react';
import { GameplayDisplay } from '../GameplayDisplay';

export function Body() {
    return (
        <div className="h-screen bg-gray-100">
            <GameplayDisplay />
        </div>
    )
}