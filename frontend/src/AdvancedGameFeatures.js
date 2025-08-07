import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { API } from './App';

// Enhanced Mood-Based Task Curation with AI Intelligence
export const EnhancedMoodCurator = ({ tasks, onTasksFiltered, onMoodChange, user }) => {
  const [selectedMood, setSelectedMood] = useState('');
  const [moodHistory, setMoodHistory] = useState([]);
  const [aiInsight, setAiInsight] = useState('');
  
  const moods = [
    { 
      key: 'energetic', 
      emoji: '⚡', 
      label: 'Energetic',
      color: 'from-red-400 to-orange-500',
      description: 'High-energy, challenging tasks',
      energyLevel: 90,
      complexityPreference: 'high',
      taskTypes: ['implementation', 'creative', 'physical', 'problem-solving'],
      timePreference: 'short-burst'
    },
    { 
      key: 'focused', 
      emoji: '🎯', 
      label: 'Focused',
      color: 'from-blue-500 to-purple-600', 
      description: 'Deep work, concentration tasks',
      energyLevel: 85,
      complexityPreference: 'complex',
      taskTypes: ['analytical', 'detailed', 'strategic', 'research'],
      timePreference: 'long-session'
    },
    { 
      key: 'creative', 
      emoji: '🎨', 
      label: 'Creative',
      color: 'from-pink-400 to-purple-500',
      description: 'Brainstorming, design, innovation',
      energyLevel: 75,
      complexityPreference: 'medium',
      taskTypes: ['design', 'brainstorm', 'ideation', 'planning', 'writing'],
      timePreference: 'flexible'
    },
    { 
      key: 'social', 
      emoji: '🤝', 
      label: 'Social',
      color: 'from-green-400 to-teal-500',
      description: 'Collaboration, communication',
      energyLevel: 70,
      complexityPreference: 'medium',
      taskTypes: ['meeting', 'collaboration', 'presentation', 'discussion'],
      timePreference: 'scheduled'
    },
    { 
      key: 'learning', 
      emoji: '📚', 
      label: 'Learning',
      color: 'from-indigo-400 to-blue-500',
      description: 'Research, study, skill-building',
      energyLevel: 65,
      complexityPreference: 'progressive',
      taskTypes: ['research', 'study', 'tutorial', 'exploration'],
      timePreference: 'structured'
    },
    { 
      key: 'maintenance', 
      emoji: '🔧', 
      label: 'Maintenance',
      color: 'from-gray-400 to-slate-500',
      description: 'Routine, organizational tasks',
      energyLevel: 50,
      complexityPreference: 'low',
      taskTypes: ['admin', 'cleanup', 'organization', 'routine'],
      timePreference: 'batch'
    }
  ];

  const intelligentTaskFilter = (mood, tasks) => {
    if (!mood || !tasks.length) return tasks;
    
    const moodConfig = moods.find(m => m.key === mood);
    if (!moodConfig) return tasks;

    // Advanced AI scoring system
    const scoredTasks = tasks.map(task => {
      let score = 0;
      const title = task.title.toLowerCase();
      const description = (task.description || '').toLowerCase();
      const priority = task.priority;
      
      // Keyword matching with weights
      moodConfig.taskTypes.forEach(type => {
        if (title.includes(type) || description.includes(type)) {
          score += 3;
        }
      });
      
      // Priority alignment
      if (moodConfig.complexityPreference === 'high' && priority === 'high') score += 2;
      if (moodConfig.complexityPreference === 'medium' && priority === 'medium') score += 2;
      if (moodConfig.complexityPreference === 'low' && priority === 'low') score += 2;
      
      // Time-based preferences
      const now = new Date();
      const hour = now.getHours();
      
      if (moodConfig.timePreference === 'short-burst' && !description.includes('long')) score += 1;
      if (moodConfig.timePreference === 'long-session' && (description.includes('detailed') || description.includes('complex'))) score += 1;
      
      // Due date urgency factor
      if (task.due_date) {
        const dueDate = new Date(task.due_date);
        const daysUntilDue = (dueDate - now) / (1000 * 60 * 60 * 24);
        if (daysUntilDue <= 1 && moodConfig.energyLevel >= 70) score += 2;
      }
      
      // Status consideration
      if (task.status === 'in_progress' && moodConfig.energyLevel >= 70) score += 1;
      
      return { ...task, moodScore: score };
    });

    // Sort by mood score and return top matches
    const filtered = scoredTasks
      .filter(task => task.moodScore > 0)
      .sort((a, b) => b.moodScore - a.moodScore);
    
    // Generate AI insight
    const topTask = filtered[0];
    if (topTask) {
      setAiInsight(`Perfect match! "${topTask.title}" aligns with your ${moodConfig.label.toLowerCase()} mood (${topTask.moodScore} compatibility points)`);
    } else {
      setAiInsight(`No perfect matches found. Consider breaking down complex tasks or creating new ${moodConfig.label.toLowerCase()} activities.`);
    }
    
    return filtered.length > 0 ? filtered : tasks;
  };

  const handleMoodSelect = (mood) => {
    const newMood = selectedMood === mood ? '' : mood;
    setSelectedMood(newMood);
    
    // Communicate mood change to parent component
    if (onMoodChange) {
      onMoodChange(newMood || 'neutral');
    }
    
    // Record mood history
    if (newMood) {
      const moodEntry = {
        mood: newMood,
        timestamp: new Date(),
        tasksAvailable: tasks.length
      };
      setMoodHistory(prev => [moodEntry, ...prev.slice(0, 9)]); // Keep last 10
      
      // Store in localStorage for persistence
      if (user?.id) {
        const existingHistory = JSON.parse(localStorage.getItem(`moodHistory_${user.id}`) || '[]');
        const updatedHistory = [moodEntry, ...existingHistory.slice(0, 49)];
        localStorage.setItem(`moodHistory_${user.id}`, JSON.stringify(updatedHistory));
      }
    }
    
    const filteredTasks = newMood ? intelligentTaskFilter(newMood, tasks) : tasks;
    onTasksFiltered(filteredTasks);
  };

  return (
    <div className="bg-white bg-opacity-95 backdrop-filter backdrop-blur-lg rounded-2xl p-6 mb-6 shadow-lg border border-white border-opacity-20">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
          <span className="text-white text-lg">🧠</span>
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">AI Mood-Based Curation</h2>
          <p className="text-sm text-gray-600">Emotional intelligence meets productivity</p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        {moods.map((mood) => (
          <button
            key={mood.key}
            onClick={() => handleMoodSelect(mood.key)}
            className={`p-4 rounded-xl border-2 transition-all duration-300 text-center hover:scale-105 transform ${
              selectedMood === mood.key
                ? `border-transparent bg-gradient-to-br ${mood.color} text-white shadow-lg scale-105`
                : 'border-gray-200 bg-white hover:border-purple-300 hover:shadow-md'
            }`}
            title={`${mood.description} (Energy: ${mood.energyLevel}%)`}
          >
            <div className="text-3xl mb-2 filter drop-shadow-sm">{mood.emoji}</div>
            <div className="text-xs font-semibold">{mood.label}</div>
            <div className="text-xs opacity-75 mt-1">{mood.energyLevel}%</div>
          </button>
        ))}
      </div>
      
      {selectedMood && aiInsight && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🤖</span>
            <div>
              <div className="font-semibold text-blue-800 mb-1">AI Insight</div>
              <div className="text-blue-700 text-sm">{aiInsight}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Advanced Habit Momentum Tracker with Energy System
export const AdvancedHabitTracker = ({ tasks, userId }) => {
  const [habitData, setHabitData] = useState({});
  const [momentumEnergy, setMomentumEnergy] = useState(0);
  const [productivityBoosts, setProductivityBoosts] = useState([]);
  const [streakAnimations, setStreakAnimations] = useState({});

  useEffect(() => {
    analyzeAdvancedHabits();
  }, [tasks]);

  const analyzeAdvancedHabits = () => {
    const habitKeywords = [
      'daily', 'weekly', 'morning', 'evening', 'exercise', 'workout', 
      'meditation', 'reading', 'journal', 'review', 'standup', 'practice'
    ];

    const habitTasks = tasks.filter(task => {
      const text = (task.title + ' ' + (task.description || '')).toLowerCase();
      return habitKeywords.some(keyword => text.includes(keyword));
    });

    const habitAnalysis = habitTasks.reduce((acc, task) => {
      const habitKey = extractHabitKey(task.title);
      if (!acc[habitKey]) {
        acc[habitKey] = {
          title: habitKey,
          tasks: [],
          streakData: [],
          momentum: 0,
          energy: 0,
          lastCompleted: null,
          perfectDays: 0
        };
      }
      
      acc[habitKey].tasks.push(task);
      
      if (task.status === 'completed') {
        acc[habitKey].streakData.push({
          date: new Date(task.updated_at),
          completed: true
        });
        acc[habitKey].lastCompleted = new Date(task.updated_at);
      }
      
      return acc;
    }, {});

    // Calculate advanced metrics
    Object.keys(habitAnalysis).forEach(key => {
      const habit = habitAnalysis[key];
      const streak = calculateStreak(habit.streakData);
      const momentum = calculateMomentum(streak, habit.streakData);
      const energy = calculateEnergy(streak, momentum);
      
      habit.currentStreak = streak;
      habit.momentum = momentum;
      habit.energy = energy;
      
      // Animate streak changes
      if (streak > (streakAnimations[key] || 0)) {
        setStreakAnimations(prev => ({ ...prev, [key]: streak }));
        setTimeout(() => {
          setStreakAnimations(prev => ({ ...prev, [key]: 0 }));
        }, 2000);
      }
    });

    setHabitData(habitAnalysis);
    
    // Calculate total momentum energy
    const totalEnergy = Object.values(habitAnalysis).reduce((sum, habit) => sum + habit.energy, 0);
    setMomentumEnergy(totalEnergy);
    
    // Generate productivity boosts
    generateProductivityBoosts(habitAnalysis);
  };

  const extractHabitKey = (title) => {
    return title.split(' ').slice(0, 2).join(' ').toLowerCase();
  };

  const calculateStreak = (streakData) => {
    if (!streakData.length) return 0;
    
    const sortedData = streakData.sort((a, b) => b.date - a.date);
    let streak = 0;
    let currentDate = new Date();
    
    for (let entry of sortedData) {
      const diffDays = Math.floor((currentDate - entry.date) / (1000 * 60 * 60 * 24));
      if (diffDays <= streak + 1) {
        streak++;
        currentDate = entry.date;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const calculateMomentum = (streak, streakData) => {
    const baseScore = Math.min(streak * 10, 100);
    const consistencyBonus = streakData.length > 7 ? 20 : 0;
    return Math.min(baseScore + consistencyBonus, 100);
  };

  const calculateEnergy = (streak, momentum) => {
    return Math.floor(streak * momentum / 10);
  };

  const generateProductivityBoosts = (habits) => {
    const boosts = [];
    
    Object.values(habits).forEach(habit => {
      if (habit.currentStreak >= 3) {
        boosts.push({
          type: 'streak_power',
          title: `${habit.title} Streak Power`,
          description: `${habit.currentStreak}-day streak unlocks focused work boost!`,
          energy: habit.energy,
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });
      }
      
      if (habit.momentum >= 80) {
        boosts.push({
          type: 'momentum_surge',
          title: 'Momentum Surge',
          description: 'High momentum grants priority task completion bonus!',
          energy: Math.floor(habit.momentum / 10),
          expires: new Date(Date.now() + 12 * 60 * 60 * 1000)
        });
      }
    });
    
    setProductivityBoosts(boosts);
  };

  const getMomentumColor = (momentum) => {
    if (momentum >= 90) return 'from-purple-400 via-pink-400 to-red-400';
    if (momentum >= 70) return 'from-green-400 to-blue-500';
    if (momentum >= 50) return 'from-yellow-400 to-orange-500';
    if (momentum >= 30) return 'from-orange-400 to-red-500';
    return 'from-gray-300 to-gray-400';
  };

  const getEnergyEmoji = (energy) => {
    if (energy >= 50) return '🔥';
    if (energy >= 30) return '⚡';
    if (energy >= 15) return '🌟';
    if (energy >= 5) return '✨';
    return '💫';
  };

  if (Object.keys(habitData).length === 0) {
    return (
      <div className="bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 rounded-2xl p-8 border-2 border-dashed border-green-300">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🌱</div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">Start Your Habit Journey!</h3>
          <p className="text-gray-600 mb-4">
            Create tasks with words like "daily exercise", "morning meditation", or "weekly review" to unlock 
            the powerful habit momentum system!
          </p>
          <div className="bg-white rounded-lg p-4 border border-green-200">
            <div className="text-sm text-green-800 font-medium">🎯 Pro Tip: Consistent habits unlock productivity boosts and momentum energy!</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Momentum Energy Display */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">Momentum Energy</h2>
            <p className="text-purple-100">Powered by your habit streaks</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{momentumEnergy}</div>
            <div className="text-sm text-purple-200">Energy Points</div>
          </div>
        </div>
        
        <div className="w-full bg-white bg-opacity-20 rounded-full h-4 mb-4">
          <div 
            className="h-4 rounded-full bg-gradient-to-r from-yellow-300 to-white transition-all duration-1000"
            style={{ width: `${Math.min((momentumEnergy / 100) * 100, 100)}%` }}
          />
        </div>
        
        <div className="text-sm text-purple-100">
          {momentumEnergy >= 50 && "🔥 Super Charged! Unlock premium productivity boosts!"}
          {momentumEnergy >= 25 && momentumEnergy < 50 && "⚡ Energized! Your habits are building momentum!"}
          {momentumEnergy < 25 && "💫 Getting Started! Build streaks to increase energy!"}
        </div>
      </div>

      {/* Productivity Boosts */}
      {productivityBoosts.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-yellow-200">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">⚡</span>
            <h3 className="text-lg font-bold text-gray-900">Active Productivity Boosts</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {productivityBoosts.map((boost, index) => (
              <div key={index} className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-300">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-orange-800">{boost.title}</span>
                  <span className="text-lg">{getEnergyEmoji(boost.energy)}</span>
                </div>
                <p className="text-sm text-orange-700 mb-2">{boost.description}</p>
                <div className="text-xs text-orange-600">
                  +{boost.energy} energy • Expires in {Math.ceil((boost.expires - new Date()) / (1000 * 60 * 60))}h
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Enhanced Habit Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(habitData).map(([habitKey, habit]) => (
          <div key={habitKey} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="font-bold text-gray-900 capitalize">{habit.title}</h4>
                <p className="text-sm text-gray-600">{habit.tasks.length} total tasks</p>
              </div>
              <div className="text-right">
                <span className="text-2xl">{getEnergyEmoji(habit.energy)}</span>
                <div className="text-xs text-gray-500">+{habit.energy} energy</div>
              </div>
            </div>

            {/* Streak Visualization */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-gray-700">Current Streak</span>
                <span className={`font-bold ${streakAnimations[habitKey] ? 'animate-pulse text-green-600' : 'text-gray-900'}`}>
                  {habit.currentStreak} days
                </span>
              </div>
              
              {/* Visual Streak Chain */}
              <div className="flex gap-1 mb-3 overflow-x-auto">
                {[...Array(Math.max(habit.currentStreak, 7))].map((_, i) => (
                  <div
                    key={i}
                    className={`w-4 h-4 rounded-full flex-shrink-0 transition-all duration-300 ${
                      i < habit.currentStreak
                        ? `bg-gradient-to-r ${getMomentumColor(habit.momentum)} shadow-sm`
                        : 'bg-gray-200'
                    }`}
                    style={{
                      animationDelay: `${i * 100}ms`
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Momentum Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-gray-700">Momentum</span>
                <span className="font-bold text-gray-900">{habit.momentum}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className={`h-3 rounded-full bg-gradient-to-r ${getMomentumColor(habit.momentum)} transition-all duration-1000`}
                  style={{ width: `${habit.momentum}%` }}
                />
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-blue-600">{habit.currentStreak}</div>
                <div className="text-xs text-gray-500">Current</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-green-600">{habit.tasks.filter(t => t.status === 'completed').length}</div>
                <div className="text-xs text-gray-500">Completed</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Focus Streak Mode Component
export const FocusStreakMode = ({ onFocusComplete, isActive, onToggle }) => {
  const [focusTime, setFocusTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTask, setCurrentTask] = useState('');
  const [focusHistory, setFocusHistory] = useState([]);
  const [streakCount, setStreakCount] = useState(0);
  const intervalRef = useRef();

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setFocusTime(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const startFocusSession = () => {
    if (!currentTask.trim()) {
      alert('Please enter what you\'ll focus on!');
      return;
    }
    setIsRunning(true);
    setFocusTime(0);
  };

  const completeFocusSession = () => {
    setIsRunning(false);
    
    const session = {
      task: currentTask,
      duration: focusTime,
      completedAt: new Date(),
      quality: focusTime >= 1500 ? 'excellent' : focusTime >= 900 ? 'good' : 'short'
    };
    
    setFocusHistory(prev => [session, ...prev.slice(0, 9)]);
    
    // Update streak
    if (focusTime >= 900) { // 15 minutes minimum for streak
      setStreakCount(prev => prev + 1);
    }
    
    // Reward calculation
    const points = Math.floor(focusTime / 60) * 2; // 2 points per minute
    const bonus = focusTime >= 1500 ? 50 : focusTime >= 900 ? 20 : 0;
    
    onFocusComplete && onFocusComplete({
      duration: focusTime,
      points: points + bonus,
      quality: session.quality
    });
    
    // Reset for next session
    setFocusTime(0);
    setCurrentTask('');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getQualityColor = (quality) => {
    switch (quality) {
      case 'excellent': return 'text-green-600 bg-green-100';
      case 'good': return 'text-blue-600 bg-blue-100';
      case 'short': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (!isActive) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-20 right-6 w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all text-white text-xl hover:scale-110"
        title="Start Focus Mode"
      >
        🎯
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 bg-white rounded-2xl p-6 shadow-2xl border border-gray-200 w-80 z-50">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎯</span>
          <h3 className="font-bold text-gray-900">Focus Streak</h3>
        </div>
        <button
          onClick={onToggle}
          className="text-gray-400 hover:text-gray-600 text-xl"
        >
          ×
        </button>
      </div>

      {!isRunning ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What will you focus on?
            </label>
            <input
              type="text"
              value={currentTask}
              onChange={(e) => setCurrentTask(e.target.value)}
              placeholder="e.g., Complete project proposal"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          
          <button
            onClick={startFocusSession}
            className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-purple-600 hover:to-indigo-700 transition-all"
          >
            🚀 Start Focus Session
          </button>

          {/* Streak Display */}
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Current Streak:</span>
            <span className="font-bold text-purple-600">{streakCount} sessions</span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-4xl font-bold text-purple-600 mb-2">
              {formatTime(focusTime)}
            </div>
            <div className="text-sm text-gray-600">Focusing on:</div>
            <div className="font-medium text-gray-900">{currentTask}</div>
          </div>

          {/* Progress Ring */}
          <div className="relative w-20 h-20 mx-auto">
            <svg className="w-20 h-20 transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="35"
                stroke="currentColor"
                strokeWidth="6"
                fill="transparent"
                className="text-gray-200"
              />
              <circle
                cx="40"
                cy="40"
                r="35"
                stroke="currentColor"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={219.9}
                strokeDashoffset={219.9 - (focusTime / 1800) * 219.9}
                className="text-purple-500 transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-medium text-gray-600">
                {Math.floor((focusTime / 1800) * 100)}%
              </span>
            </div>
          </div>

          <button
            onClick={completeFocusSession}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-lg font-medium hover:from-green-600 hover:to-emerald-700 transition-all"
          >
            ✅ Complete Session
          </button>
        </div>
      )}

      {/* Recent Sessions */}
      {focusHistory.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Sessions</h4>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {focusHistory.slice(0, 3).map((session, index) => (
              <div key={index} className="flex justify-between items-center text-xs">
                <span className="text-gray-600 truncate flex-1 mr-2">{session.task}</span>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full ${getQualityColor(session.quality)}`}>
                    {session.quality}
                  </span>
                  <span className="text-gray-500">{formatTime(session.duration)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Mood History Heatmap Component  
export const MoodHistoryHeatmap = ({ moodHistory, tasks }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [heatmapData, setHeatmapData] = useState([]);

  useEffect(() => {
    generateHeatmapData();
  }, [moodHistory, tasks, selectedPeriod]);

  const generateHeatmapData = () => {
    const days = selectedPeriod === 'week' ? 7 : 30;
    const data = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Find mood entries for this day
      const dayMoods = moodHistory.filter(entry => {
        const entryDate = new Date(entry.timestamp);
        return entryDate.toDateString() === date.toDateString();
      });
      
      // Find completed tasks for this day
      const dayTasks = tasks.filter(task => {
        if (task.status !== 'completed') return false;
        const taskDate = new Date(task.updated_at);
        return taskDate.toDateString() === date.toDateString();
      });
      
      // Calculate productivity score
      const productivityScore = Math.min(dayTasks.length * 20, 100);
      
      // Most frequent mood
      const moodCounts = dayMoods.reduce((acc, entry) => {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1;
        return acc;
      }, {});
      
      const dominantMood = Object.keys(moodCounts).reduce((a, b) => 
        moodCounts[a] > moodCounts[b] ? a : b, Object.keys(moodCounts)[0]);
      
      data.unshift({
        date,
        moods: dayMoods,
        tasks: dayTasks,
        productivityScore,
        dominantMood,
        moodChanges: dayMoods.length
      });
    }
    
    setHeatmapData(data);
  };

  const getMoodColor = (mood, intensity = 0.6) => {
    const colors = {
      energetic: `rgba(239, 68, 68, ${intensity})`,
      focused: `rgba(59, 130, 246, ${intensity})`,
      creative: `rgba(236, 72, 153, ${intensity})`,
      social: `rgba(34, 197, 94, ${intensity})`,
      learning: `rgba(99, 102, 241, ${intensity})`,
      maintenance: `rgba(107, 114, 128, ${intensity})`
    };
    return colors[mood] || `rgba(156, 163, 175, ${intensity})`;
  };

  const getProductivityColor = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    if (score >= 20) return 'bg-red-400';
    return 'bg-gray-300';
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📊</span>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Mood & Productivity Heatmap</h3>
            <p className="text-sm text-gray-600">Discover your patterns</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedPeriod('week')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedPeriod === 'week' 
                ? 'bg-purple-500 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Week
          </button>
          <button
            onClick={() => setSelectedPeriod('month')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedPeriod === 'month' 
                ? 'bg-purple-500 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Month
          </button>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="grid grid-cols-7 gap-2 mb-6">
        {heatmapData.map((day, index) => (
          <div key={index} className="space-y-2">
            <div className="text-center">
              <div className="text-xs text-gray-500 mb-1">
                {day.date.toLocaleDateString('en', { weekday: 'short' })}
              </div>
              <div className="text-xs font-medium text-gray-700">
                {day.date.getDate()}
              </div>
            </div>
            
            {/* Mood Indicator */}
            <div 
              className="w-full h-8 rounded-lg border-2 border-white shadow-sm relative overflow-hidden"
              style={{ 
                backgroundColor: day.dominantMood ? getMoodColor(day.dominantMood, 0.8) : '#f3f4f6'
              }}
              title={`${day.dominantMood ? day.dominantMood.charAt(0).toUpperCase() + day.dominantMood.slice(1) : 'No mood'} - ${day.tasks.length} tasks completed`}
            >
              {day.moodChanges > 1 && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30" />
              )}
            </div>
            
            {/* Productivity Bar */}
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${getProductivityColor(day.productivityScore)}`}
                style={{ width: `${day.productivityScore}%` }}
              />
            </div>
            
            <div className="text-xs text-center text-gray-600">
              {day.tasks.length}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-4 text-xs">
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Mood Colors</h4>
          <div className="space-y-1">
            {['energetic', 'focused', 'creative', 'social', 'learning', 'maintenance'].map(mood => (
              <div key={mood} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: getMoodColor(mood) }}
                />
                <span className="capitalize text-gray-600">{mood}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Productivity Scale</h4>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-green-500" />
              <span className="text-gray-600">High (4+ tasks)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-yellow-500" />
              <span className="text-gray-600">Good (3 tasks)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-orange-500" />
              <span className="text-gray-600">Fair (2 tasks)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-red-400" />
              <span className="text-gray-600">Low (1 task)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      {heatmapData.length > 0 && (
        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
          <h4 className="font-semibold text-blue-800 mb-2">🧠 AI Insights</h4>
          <div className="text-sm text-blue-700">
            {(() => {
              const avgProductivity = heatmapData.reduce((sum, day) => sum + day.productivityScore, 0) / heatmapData.length;
              const bestMood = Object.entries(
                heatmapData.reduce((acc, day) => {
                  if (day.dominantMood) {
                    acc[day.dominantMood] = (acc[day.dominantMood] || 0) + day.productivityScore;
                  }
                  return acc;
                }, {})
              ).sort(([,a], [,b]) => b - a)[0];

              return (
                <div>
                  <p className="mb-1">
                    Your average productivity is <strong>{Math.round(avgProductivity)}%</strong> this {selectedPeriod}.
                  </p>
                  {bestMood && (
                    <p>
                      You're most productive in <strong>{bestMood[0]}</strong> mood. 
                      Try scheduling important tasks during these periods!
                    </p>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

// Progress Spirit Animal System
export const ProgressSpiritAnimal = ({ tasks, moodHistory, habits, achievements }) => {
  const [currentAnimal, setCurrentAnimal] = useState(null);
  const [animalStats, setAnimalStats] = useState({});
  const [evolution, setEvolution] = useState(1);
  const [animalMood, setAnimalMood] = useState('happy');

  const spiritAnimals = {
    1: {
      name: 'Sprout Seedling',
      emoji: '🌱',
      description: 'Just beginning your productivity journey',
      requirements: { completedTasks: 0, habitStreak: 0, achievements: 0 },
      personality: 'curious and eager to grow'
    },
    2: {
      name: 'Busy Bee',
      emoji: '🐝',
      description: 'Building momentum with consistent work',
      requirements: { completedTasks: 5, habitStreak: 3, achievements: 1 },
      personality: 'hardworking and focused'
    },
    3: {
      name: 'Wise Owl',
      emoji: '🦉',
      description: 'Developing smart work patterns',
      requirements: { completedTasks: 15, habitStreak: 7, achievements: 3 },
      personality: 'thoughtful and strategic'
    },
    4: {
      name: 'Swift Eagle',
      emoji: '🦅',
      description: 'Soaring through challenges with grace',
      requirements: { completedTasks: 30, habitStreak: 14, achievements: 5 },
      personality: 'confident and ambitious'
    },
    5: {
      name: 'Majestic Phoenix',
      emoji: '🔥',
      description: 'Master of productivity and transformation',
      requirements: { completedTasks: 60, habitStreak: 30, achievements: 8 },
      personality: 'inspiring and transformative'
    }
  };

  useEffect(() => {
    calculateAnimalEvolution();
  }, [tasks, habits, achievements]);

  const calculateAnimalEvolution = () => {
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const maxHabitStreak = Math.max(...Object.values(habits).map(h => h.currentStreak || 0), 0);
    const unlockedAchievements = achievements.filter(a => a.unlocked).length;

    const stats = {
      completedTasks,
      habitStreak: maxHabitStreak,
      achievements: unlockedAchievements,
      totalEnergy: Math.floor((completedTasks * 2) + (maxHabitStreak * 5) + (unlockedAchievements * 10))
    };

    setAnimalStats(stats);

    // Determine evolution level
    let newEvolution = 1;
    for (let level = 5; level >= 1; level--) {
      const reqs = spiritAnimals[level].requirements;
      if (stats.completedTasks >= reqs.completedTasks && 
          stats.habitStreak >= reqs.habitStreak && 
          stats.achievements >= reqs.achievements) {
        newEvolution = level;
        break;
      }
    }

    if (newEvolution > evolution) {
      // Evolution animation/celebration
      setTimeout(() => {
        setAnimalMood('celebrating');
        setTimeout(() => setAnimalMood('happy'), 3000);
      }, 500);
    }

    setEvolution(newEvolution);
    setCurrentAnimal(spiritAnimals[newEvolution]);

    // Update animal mood based on recent activity
    updateAnimalMood(stats);
  };

  const updateAnimalMood = (stats) => {
    const recentTasks = tasks.filter(t => {
      const taskDate = new Date(t.updated_at);
      const daysDiff = (new Date() - taskDate) / (1000 * 60 * 60 * 24);
      return daysDiff <= 1 && t.status === 'completed';
    }).length;

    const recentMoodChanges = moodHistory.filter(entry => {
      const entryDate = new Date(entry.timestamp);
      const daysDiff = (new Date() - entryDate) / (1000 * 60 * 60 * 24);
      return daysDiff <= 1;
    }).length;

    if (recentTasks >= 3) {
      setAnimalMood('energetic');
    } else if (recentTasks >= 1) {
      setAnimalMood('happy');
    } else if (recentMoodChanges > 0) {
      setAnimalMood('thinking');
    } else {
      setAnimalMood('sleepy');
    }
  };

  const getAnimalAnimation = () => {
    switch (animalMood) {
      case 'celebrating': return 'animate-bounce';
      case 'energetic': return 'animate-pulse';
      case 'thinking': return 'animate-ping';
      case 'sleepy': return '';
      default: return 'hover:animate-bounce';
    }
  };

  const getAnimalMessage = () => {
    const messages = {
      celebrating: "🎉 Evolution complete! I'm so proud of your progress!",
      energetic: "⚡ You're on fire today! Keep up the amazing work!",
      happy: "😊 Great job staying productive! I believe in you!",
      thinking: "🤔 I sense you're exploring new moods. Interesting patterns!",
      sleepy: "😴 It's been quiet lately. Ready for our next adventure?"
    };
    return messages[animalMood] || "Let's achieve great things together!";
  };

  const getNextEvolutionProgress = () => {
    if (evolution === 5) return 100;
    
    const next = spiritAnimals[evolution + 1];
    const current = animalStats;
    
    const progressMetrics = [
      {
        label: 'Tasks',
        current: current.completedTasks,
        required: next.requirements.completedTasks,
        progress: Math.min((current.completedTasks / next.requirements.completedTasks) * 100, 100)
      },
      {
        label: 'Habit Streak',
        current: current.habitStreak,
        required: next.requirements.habitStreak,
        progress: Math.min((current.habitStreak / next.requirements.habitStreak) * 100, 100)
      },
      {
        label: 'Achievements',
        current: current.achievements,
        required: next.requirements.achievements,
        progress: Math.min((current.achievements / next.requirements.achievements) * 100, 100)
      }
    ];

    return progressMetrics;
  };

  if (!currentAnimal) return null;

  return (
    <div className="bg-gradient-to-br from-purple-100 via-pink-50 to-indigo-100 rounded-2xl p-6 shadow-lg border-2 border-purple-200">
      <div className="text-center mb-6">
        <div className={`text-8xl mb-4 ${getAnimalAnimation()} transition-all duration-300`}>
          {currentAnimal.emoji}
        </div>
        <h3 className="text-2xl font-bold text-purple-900 mb-2">{currentAnimal.name}</h3>
        <p className="text-purple-700 text-sm mb-2">{currentAnimal.description}</p>
        <div className="text-xs text-purple-600 italic">"{currentAnimal.personality}"</div>
      </div>

      {/* Animal Message */}
      <div className="bg-white bg-opacity-80 rounded-xl p-4 mb-6 border border-purple-300">
        <div className="text-center">
          <div className="text-sm font-medium text-purple-800 mb-2">Your Spirit Animal says:</div>
          <div className="text-purple-900 italic">"{getAnimalMessage()}"</div>
        </div>
      </div>

      {/* Current Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center bg-white bg-opacity-60 rounded-lg p-3">
          <div className="text-2xl font-bold text-purple-900">{animalStats.completedTasks}</div>
          <div className="text-xs text-purple-700">Tasks Done</div>
        </div>
        <div className="text-center bg-white bg-opacity-60 rounded-lg p-3">
          <div className="text-2xl font-bold text-purple-900">{animalStats.habitStreak}</div>
          <div className="text-xs text-purple-700">Best Streak</div>
        </div>
        <div className="text-center bg-white bg-opacity-60 rounded-lg p-3">
          <div className="text-2xl font-bold text-purple-900">{animalStats.achievements}</div>
          <div className="text-xs text-purple-700">Achievements</div>
        </div>
      </div>

      {/* Evolution Progress */}
      {evolution < 5 && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-purple-800">Evolution Progress</span>
            <span className="text-xs text-purple-600">Next: {spiritAnimals[evolution + 1].name}</span>
          </div>
          
          {getNextEvolutionProgress().map((metric, index) => (
            <div key={index} className="space-y-1">
              <div className="flex justify-between text-xs text-purple-700">
                <span>{metric.label}</span>
                <span>{metric.current}/{metric.required}</span>
              </div>
              <div className="w-full bg-purple-200 rounded-full h-2">
                <div 
                  className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                  style={{ width: `${metric.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {evolution === 5 && (
        <div className="text-center bg-gradient-to-r from-gold-100 to-yellow-100 rounded-xl p-4 border border-yellow-300">
          <div className="text-lg font-bold text-yellow-800 mb-2">🏆 Master Level Achieved!</div>
          <div className="text-sm text-yellow-700">
            You've reached the pinnacle of productivity mastery. Your Phoenix spirit burns bright with wisdom and achievement!
          </div>
        </div>
      )}

      {/* Animal Care Actions */}
      <div className="mt-6 flex justify-center gap-3">
        <button
          onClick={() => setAnimalMood('happy')}
          className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-all"
          title="Encourage your spirit animal"
        >
          💚 Encourage
        </button>
        <button
          onClick={() => setAnimalMood('energetic')}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm hover:bg-orange-600 transition-all"
          title="Energize your spirit animal"
        >
          ⚡ Energize
        </button>
        <button
          onClick={() => {
            const facts = [
              "Your spirit animal evolves based on your real productivity patterns!",
              "Each evolution unlocks new personality traits and wisdom.",
              "The Phoenix represents the ultimate mastery of productivity transformation.",
              "Your animal's mood reflects your recent activity patterns.",
              "Spirit animals provide encouragement during challenging productivity periods."
            ];
            alert(facts[Math.floor(Math.random() * facts.length)]);
          }}
          className="px-4 py-2 bg-purple-500 text-white rounded-lg text-sm hover:bg-purple-600 transition-all"
          title="Learn about your spirit animal"
        >
          🔮 Wisdom
        </button>
      </div>
    </div>
  );
};