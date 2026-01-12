// Header component with branding
import React from 'react';
import { Bot, Activity } from 'lucide-react';
import { useCrewContext } from '../../contexts/CrewContext';

const Header = () => {
  const { executionStatus } = useCrewContext();

  const statusBadge = () => {
    const badges = {
      idle: { text: 'POC', color: 'bg-badge-green-bg text-badge-green-text' },
      running: { text: 'RUNNING', color: 'bg-badge-green-bg text-badge-green-text animate-pulse' },
      completed: { text: 'COMPLETED', color: 'bg-purple-100 text-purple-800' },
      failed: { text: 'FAILED', color: 'bg-badge-red-bg text-badge-red-text' },
    };

    const badge = badges[executionStatus] || badges.idle;

    return (
      <span className={`rounded-full px-3 py-1 text-xs font-medium ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary to-prod-purple rounded-lg">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                AI Tech Scouting Architecture
              </h1>
              <p className="text-xs text-gray-500">
                CrewAI Flow-Based Multi-Agent System
              </p>
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex items-center space-x-3">
            {executionStatus === 'running' && (
              <Activity className="w-5 h-5 text-poc-green animate-pulse" />
            )}
            {statusBadge()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

