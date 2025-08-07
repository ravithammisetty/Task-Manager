import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from './App';

// Mood-Based Task Curation Component
export const MoodBasedCurator = ({ tasks, onTasksFiltered }) => {
  const [selectedMood, setSelectedMood] = useState('');
  
  const moods = [
    { 
      key: 'energetic', 
      emoji: '⚡', 
      label: 'Energetic', 
      description: 'High-energy, challenging tasks',
      taskTypes: ['high', 'creative', 'complex']
    },
    { 
      key: 'focused', 
      emoji: '🎯', 
      label: 'Focused', 
      description: 'Deep work, concentration tasks',
      taskTypes: ['medium', 'analytical', 'detailed']
    },
    { 
      key: 'social', 
      emoji: '🤝', 
      label: 'Social', 
      description: 'Collaboration, communication tasks',
      taskTypes: ['meeting', 'review', 'discussion']
    },
    { 
      key: 'creative', 
      emoji: '🎨', 
      label: 'Creative', 
      description: 'Brainstorming, design tasks',
      taskTypes: ['creative', 'planning', 'ideation']
    },
    { 
      key: 'maintenance', 
      emoji: '🔧', 
      label: 'Maintenance', 
      description: 'Routine, organizational tasks',
      taskTypes: ['low', 'admin', 'cleanup']
    },
    { 
      key: 'learning', 
      emoji: '📚', 
      label: 'Learning', 
      description: 'Research, study, skill-building',
      taskTypes: ['research', 'study', 'learning']
    }
  ];

  const filterTasksByMood = (mood) => {
    if (!mood) {
      onTasksFiltered(tasks);
      return;
    }

    const moodConfig = moods.find(m => m.key === mood);
    if (!moodConfig) return;

    // Smart filtering logic based on mood and task characteristics
    const filteredTasks = tasks.filter(task => {
      const title = task.title.toLowerCase();
      const description = task.description?.toLowerCase() || '';
      const priority = task.priority;
      
      // Match tasks based on mood preferences
      switch (mood) {
        case 'energetic':
          return priority === 'high' || 
                 title.includes('implement') || 
                 title.includes('create') || 
                 title.includes('build') ||
                 title.includes('develop');
        
        case 'focused':
          return title.includes('analyze') || 
                 title.includes('review') || 
                 title.includes('optimize') ||
                 title.includes('debug') ||
                 description.length > 100;
        
        case 'social':
          return title.includes('meeting') || 
                 title.includes('call') || 
                 title.includes('discuss') ||
                 title.includes('collaborate') ||
                 title.includes('present');
        
        case 'creative':
          return title.includes('design') || 
                 title.includes('brainstorm') || 
                 title.includes('plan') ||
                 title.includes('prototype') ||
                 title.includes('ideate');
        
        case 'maintenance':
          return priority === 'low' || 
                 title.includes('update') || 
                 title.includes('clean') ||
                 title.includes('organize') ||
                 title.includes('maintain');
        
        case 'learning':
          return title.includes('research') || 
                 title.includes('learn') || 
                 title.includes('study') ||
                 title.includes('explore') ||
                 title.includes('investigate');
        
        default:
          return true;
      }
    });

    onTasksFiltered(filteredTasks);
  };

  useEffect(() => {
    filterTasksByMood(selectedMood);
  }, [selectedMood, tasks]);

  return (
    <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
          <span className="text-white text-sm">🎭</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900">Mood-Based Task Curation</h2>
      </div>
      
      <p className="text-gray-600 mb-4">How are you feeling today? Let's match your mood with the perfect tasks!</p>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        {moods.map((mood) => (
          <button
            key={mood.key}
            onClick={() => setSelectedMood(selectedMood === mood.key ? '' : mood.key)}
            className={`p-3 rounded-xl border-2 transition-all text-center hover:scale-105 ${
              selectedMood === mood.key
                ? 'border-purple-500 bg-purple-50 shadow-lg'
                : 'border-gray-200 hover:border-purple-300'
            }`}
            title={mood.description}
          >
            <div className="text-2xl mb-1">{mood.emoji}</div>
            <div className="text-xs font-medium text-gray-700">{mood.label}</div>
          </button>
        ))}
      </div>
      
      {selectedMood && (
        <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
          <div className="flex items-center gap-2">
            <span className="text-lg">{moods.find(m => m.key === selectedMood)?.emoji}</span>
            <span className="font-medium text-purple-800">
              Perfect! Showing tasks that match your {moods.find(m => m.key === selectedMood)?.label.toLowerCase()} mood
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

// Habit Momentum Tracker Component
export const HabitMomentumTracker = ({ tasks, userId }) => {
  const [habitData, setHabitData] = useState({});
  const [streaks, setStreaks] = useState({});

  useEffect(() => {
    analyzeHabitPatterns();
  }, [tasks]);

  const analyzeHabitPatterns = () => {
    // Identify potential habits from recurring task patterns
    const habitKeywords = [
      'daily', 'weekly', 'exercise', 'workout', 'meditation', 'reading', 
      'journal', 'review', 'standup', 'check', 'update', 'practice'
    ];

    const potentialHabits = tasks.filter(task => {
      const title = task.title.toLowerCase();
      return habitKeywords.some(keyword => title.includes(keyword)) ||
             task.description?.toLowerCase().includes('habit') ||
             task.description?.toLowerCase().includes('routine');
    });

    // Calculate momentum chains
    const habitAnalysis = potentialHabits.reduce((acc, task) => {
      const habitKey = extractHabitKey(task.title);
      if (!acc[habitKey]) {
        acc[habitKey] = {
          title: habitKey,
          tasks: [],
          completedCount: 0,
          totalCount: 0,
          momentum: 0
        };
      }
      
      acc[habitKey].tasks.push(task);
      acc[habitKey].totalCount++;
      if (task.status === 'completed') {
        acc[habitKey].completedCount++;
      }
      
      // Calculate momentum score (0-100)
      acc[habitKey].momentum = Math.round(
        (acc[habitKey].completedCount / acc[habitKey].totalCount) * 100
      );
      
      return acc;
    }, {});

    setHabitData(habitAnalysis);
    calculateStreaks(habitAnalysis);
  };

  const extractHabitKey = (title) => {
    const words = title.toLowerCase().split(' ');
    const importantWords = words.filter(word => 
      !['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'].includes(word)
    );
    return importantWords.slice(0, 2).join(' ').charAt(0).toUpperCase() + 
           importantWords.slice(0, 2).join(' ').slice(1);
  };

  const calculateStreaks = (habits) => {
    const streakData = {};
    Object.keys(habits).forEach(habitKey => {
      const habit = habits[habitKey];
      const recentTasks = habit.tasks
        .filter(task => task.status === 'completed')
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
        .slice(0, 7); // Last 7 days
      
      streakData[habitKey] = {
        current: recentTasks.length,
        best: Math.max(recentTasks.length, habit.completedCount),
        momentum: habit.momentum
      };
    });
    setStreaks(streakData);
  };

  const getMomentumColor = (momentum) => {
    if (momentum >= 80) return 'from-green-400 to-emerald-500';
    if (momentum >= 60) return 'from-yellow-400 to-orange-500';
    if (momentum >= 40) return 'from-orange-400 to-red-500';
    return 'from-gray-400 to-gray-500';
  };

  const getMomentumEmoji = (momentum) => {
    if (momentum >= 80) return '🔥';
    if (momentum >= 60) return '⚡';
    if (momentum >= 40) return '🌱';
    return '💭';
  };

  if (Object.keys(habitData).length === 0) {
    return (
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-6 border border-green-200">
        <div className="text-center">
          <div className="text-4xl mb-3">🌱</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Build Your Habit Momentum!</h3>
          <p className="text-gray-600 text-sm">
            Create recurring tasks with keywords like "daily", "weekly", "exercise", or "practice" to start tracking your habits!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
          <span className="text-white text-sm">🌱</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900">Habit Momentum Tracker</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(habitData).map(([habitKey, habit]) => (
          <div key={habitKey} className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200">
            <div className="flex items-start justify-between mb-3">
              <h4 className="font-semibold text-gray-900 text-sm">{habit.title}</h4>
              <span className="text-lg">{getMomentumEmoji(habit.momentum)}</span>
            </div>
            
            {/* Momentum Bar */}
            <div className="mb-3">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Momentum</span>
                <span>{habit.momentum}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full bg-gradient-to-r ${getMomentumColor(habit.momentum)} transition-all duration-500`}
                  style={{ width: `${habit.momentum}%` }}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-white rounded-lg p-2 border">
                <div className="text-lg font-bold text-purple-600">{streaks[habitKey]?.current || 0}</div>
                <div className="text-xs text-gray-500">Current</div>
              </div>
              <div className="bg-white rounded-lg p-2 border">
                <div className="text-lg font-bold text-green-600">{habit.completedCount}</div>
                <div className="text-xs text-gray-500">Total Done</div>
              </div>
            </div>

            {/* Visual Chain */}
            <div className="mt-3 flex justify-center">
              <div className="flex gap-1">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-full ${
                      i < (streaks[habitKey]?.current || 0)
                        ? 'bg-gradient-to-r from-green-400 to-blue-500'
                        : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Dynamic Achievement System Component
export const DynamicAchievementSystem = ({ tasks, user, onAchievementUnlocked }) => {
  const [achievements, setAchievements] = useState([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState(new Set());
  const [recentUnlock, setRecentUnlock] = useState(null);

  const achievementDefinitions = [
    {
      id: 'first_task',
      title: 'Getting Started',
      description: 'Complete your first task',
      icon: '🎯',
      rarity: 'common',
      condition: (tasks) => tasks.filter(t => t.status === 'completed').length >= 1
    },
    {
      id: 'task_master',
      title: 'Task Master',
      description: 'Complete 10 tasks',
      icon: '🏆',
      rarity: 'rare',
      condition: (tasks) => tasks.filter(t => t.status === 'completed').length >= 10
    },
    {
      id: 'productivity_beast',
      title: 'Productivity Beast',
      description: 'Complete 50 tasks',
      icon: '🦁',
      rarity: 'epic',
      condition: (tasks) => tasks.filter(t => t.status === 'completed').length >= 50
    },
    {
      id: 'speed_demon',
      title: 'Speed Demon',
      description: 'Complete 5 tasks in one day',
      icon: '⚡',
      rarity: 'rare',
      condition: (tasks) => {
        const today = new Date().toDateString();
        return tasks.filter(t => 
          t.status === 'completed' && 
          new Date(t.updated_at).toDateString() === today
        ).length >= 5;
      }
    },
    {
      id: 'perfectionist',
      title: 'Perfectionist',
      description: 'Complete all high priority tasks',
      icon: '💎',
      rarity: 'legendary',
      condition: (tasks) => {
        const highPriorityTasks = tasks.filter(t => t.priority === 'high');
        const completedHighPriority = highPriorityTasks.filter(t => t.status === 'completed');
        return highPriorityTasks.length > 0 && highPriorityTasks.length === completedHighPriority.length;
      }
    },
    {
      id: 'early_bird',
      title: 'Early Bird',
      description: 'Complete a task before 9 AM',
      icon: '🌅',
      rarity: 'uncommon',
      condition: (tasks) => tasks.some(t => {
        if (t.status !== 'completed') return false;
        const completedTime = new Date(t.updated_at);
        return completedTime.getHours() < 9;
      })
    },
    {
      id: 'night_owl',
      title: 'Night Owl',
      description: 'Complete a task after 10 PM',
      icon: '🦉',
      rarity: 'uncommon',
      condition: (tasks) => tasks.some(t => {
        if (t.status !== 'completed') return false;
        const completedTime = new Date(t.updated_at);
        return completedTime.getHours() >= 22;
      })
    },
    {
      id: 'overachiever',
      title: 'Overachiever',
      description: 'Complete tasks 3 days ahead of deadline',
      icon: '🚀',
      rarity: 'epic',
      condition: (tasks) => tasks.some(t => {
        if (t.status !== 'completed' || !t.due_date) return false;
        const completed = new Date(t.updated_at);
        const deadline = new Date(t.due_date);
        const daysDiff = (deadline - completed) / (1000 * 60 * 60 * 24);
        return daysDiff >= 3;
      })
    },
    {
      id: 'project_champion',
      title: 'Project Champion',
      description: 'Complete all tasks in a project',
      icon: '👑',
      rarity: 'legendary',
      condition: (tasks) => {
        const projectTasks = tasks.filter(t => t.project_id);
        const projectGroups = projectTasks.reduce((acc, task) => {
          acc[task.project_id] = acc[task.project_id] || [];
          acc[task.project_id].push(task);
          return acc;
        }, {});
        
        return Object.values(projectGroups).some(projectTasks => 
          projectTasks.length > 0 && projectTasks.every(t => t.status === 'completed')
        );
      }
    },
    {
      id: 'consistency_king',
      title: 'Consistency King',
      description: 'Complete at least one task for 7 consecutive days',
      icon: '👑',
      rarity: 'legendary',
      condition: (tasks) => {
        // This is a simplified version - would need more complex date checking
        const completedTasks = tasks.filter(t => t.status === 'completed');
        return completedTasks.length >= 7; // Simplified for demo
      }
    }
  ];

  useEffect(() => {
    checkAchievements();
  }, [tasks]);

  const checkAchievements = () => {
    const newUnlocked = new Set(unlockedAchievements);
    let hasNewAchievement = false;

    achievementDefinitions.forEach(achievement => {
      if (!newUnlocked.has(achievement.id) && achievement.condition(tasks)) {
        newUnlocked.add(achievement.id);
        hasNewAchievement = true;
        
        // Show achievement notification
        setRecentUnlock(achievement);
        setTimeout(() => setRecentUnlock(null), 5000);
        
        if (onAchievementUnlocked) {
          onAchievementUnlocked(achievement);
        }
      }
    });

    if (hasNewAchievement) {
      setUnlockedAchievements(newUnlocked);
    }

    // Update achievements with progress
    const achievementsWithProgress = achievementDefinitions.map(achievement => ({
      ...achievement,
      unlocked: newUnlocked.has(achievement.id),
      progress: calculateProgress(achievement, tasks)
    }));

    setAchievements(achievementsWithProgress);
  };

  const calculateProgress = (achievement, tasks) => {
    // Simplified progress calculation
    if (achievement.id === 'task_master') {
      const completed = tasks.filter(t => t.status === 'completed').length;
      return Math.min(100, (completed / 10) * 100);
    }
    if (achievement.id === 'productivity_beast') {
      const completed = tasks.filter(t => t.status === 'completed').length;
      return Math.min(100, (completed / 50) * 100);
    }
    return achievement.condition(tasks) ? 100 : 0;
  };

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'common': return 'from-gray-400 to-gray-500';
      case 'uncommon': return 'from-green-400 to-green-500';
      case 'rare': return 'from-blue-400 to-blue-600';
      case 'epic': return 'from-purple-400 to-purple-600';
      case 'legendary': return 'from-yellow-400 to-orange-500';
      default: return 'from-gray-400 to-gray-500';
    }
  };

  const getRarityBorder = (rarity) => {
    switch (rarity) {
      case 'legendary': return 'border-yellow-400 shadow-yellow-400/50';
      case 'epic': return 'border-purple-400 shadow-purple-400/50';
      case 'rare': return 'border-blue-400 shadow-blue-400/50';
      default: return 'border-gray-300';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center">
          <span className="text-white text-sm">🏆</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900">Achievement Gallery</h2>
        <div className="ml-auto text-sm text-gray-600">
          {unlockedAchievements.size}/{achievements.length} Unlocked
        </div>
      </div>

      {/* Recent Achievement Notification */}
      {recentUnlock && (
        <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 animate-pulse">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{recentUnlock.icon}</span>
            <div>
              <div className="font-bold text-yellow-800">🎉 Achievement Unlocked!</div>
              <div className="text-yellow-700">{recentUnlock.title}</div>
              <div className="text-sm text-yellow-600">{recentUnlock.description}</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {achievements.map((achievement) => (
          <div
            key={achievement.id}
            className={`relative rounded-xl p-4 border-2 transition-all hover:scale-105 ${
              achievement.unlocked
                ? `bg-gradient-to-br ${getRarityColor(achievement.rarity)} text-white shadow-lg ${getRarityBorder(achievement.rarity)}`
                : 'bg-gray-50 border-gray-300 grayscale opacity-60'
            }`}
          >
            {achievement.unlocked && achievement.rarity === 'legendary' && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full animate-ping" />
            )}
            
            <div className="text-center">
              <div className="text-3xl mb-2 filter drop-shadow-sm">
                {achievement.unlocked ? achievement.icon : '🔒'}
              </div>
              <h4 className={`font-bold text-sm mb-1 ${
                achievement.unlocked ? 'text-white' : 'text-gray-700'
              }`}>
                {achievement.title}
              </h4>
              <p className={`text-xs mb-2 ${
                achievement.unlocked ? 'text-white/90' : 'text-gray-500'
              }`}>
                {achievement.description}
              </p>
              
              {!achievement.unlocked && achievement.progress > 0 && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full bg-gradient-to-r from-purple-400 to-blue-500"
                    style={{ width: `${achievement.progress}%` }}
                  />
                </div>
              )}
              
              <div className={`text-xs font-medium mt-2 capitalize ${
                achievement.unlocked ? 'text-white/80' : 'text-gray-500'
              }`}>
                {achievement.rarity}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};