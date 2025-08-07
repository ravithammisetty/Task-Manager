import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { 
  Layout, 
  Navigation, 
  Header, 
  StatsCard, 
  LoadingSpinner,
  TaskIcon,
  CheckIcon,
  ClockIcon,
  ProjectIcon
} from './Components';
import { 
  EnhancedMoodCurator,
  AdvancedHabitTracker,
  FocusStreakMode,
  MoodHistoryHeatmap,
  ProgressSpiritAnimal
} from './AdvancedGameFeatures';
import { DynamicAchievementSystem } from './GameFeatures';
import FuturisticBackground from './FuturisticBackground';
import { API } from './App';

const IntelligentDashboard = ({ theme, setTheme }) => {
  const [stats, setStats] = useState(null);
  const [allTasks, setAllTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [habits, setHabits] = useState({});
  const [achievements, setAchievements] = useState([]);
  const [moodHistory, setMoodHistory] = useState([]);
  const [focusMode, setFocusMode] = useState(false);
  const [currentMood, setCurrentMood] = useState('neutral');
  const [backgroundIntensity, setBackgroundIntensity] = useState(0.7);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activePanel, setActivePanel] = useState('overview');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    loadMoodHistory();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, tasksResponse] = await Promise.all([
        axios.get(`${API}/dashboard/stats`),
        axios.get(`${API}/tasks`)
      ]);
      setStats(statsResponse.data);
      setAllTasks(tasksResponse.data);
      setFilteredTasks(tasksResponse.data);
      analyzeHabits(tasksResponse.data);
    } catch (error) {
      setError('Failed to load dashboard data');
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMoodHistory = () => {
    const saved = localStorage.getItem(`moodHistory_${user?.id}`);
    if (saved) {
      setMoodHistory(JSON.parse(saved));
    }
  };

  const saveMoodHistory = (history) => {
    localStorage.setItem(`moodHistory_${user?.id}`, JSON.stringify(history));
    setMoodHistory(history);
  };

  const analyzeHabits = (tasks) => {
    const habitKeywords = ['daily', 'weekly', 'morning', 'evening', 'exercise', 'meditation', 'reading', 'journal'];
    const habitTasks = tasks.filter(task => {
      const text = (task.title + ' ' + (task.description || '')).toLowerCase();
      return habitKeywords.some(keyword => text.includes(keyword));
    });

    const habitAnalysis = habitTasks.reduce((acc, task) => {
      const habitKey = task.title.split(' ').slice(0, 2).join(' ').toLowerCase();
      if (!acc[habitKey]) {
        acc[habitKey] = {
          tasks: [],
          currentStreak: 0,
          completedCount: 0
        };
      }
      acc[habitKey].tasks.push(task);
      if (task.status === 'completed') {
        acc[habitKey].completedCount++;
        // Simple streak calculation
        acc[habitKey].currentStreak = acc[habitKey].completedCount;
      }
      return acc;
    }, {});

    setHabits(habitAnalysis);
  };

  const handleNavigation = (tab) => {
    if (tab === 'dashboard') return;
    navigate(`/${tab}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleMoodFiltered = (filtered) => {
    setFilteredTasks(filtered);
  };

  const handleMoodChange = (newMood) => {
    setCurrentMood(newMood);
    // Adjust background intensity based on mood energy
    const moodIntensities = {
      energetic: 0.9,
      focused: 0.6,
      creative: 0.8,
      social: 0.7,
      learning: 0.5,
      maintenance: 0.4,
      neutral: 0.7
    };
    setBackgroundIntensity(moodIntensities[newMood] || 0.7);
  };

  const handleMoodHistoryUpdate = (newEntry) => {
    const updated = [newEntry, ...moodHistory.slice(0, 49)]; // Keep last 50
    saveMoodHistory(updated);
    // Update current mood based on most recent entry
    if (newEntry.mood) {
      handleMoodChange(newEntry.mood);
    }
  };

  const handleFocusComplete = (focusSession) => {
    // You could integrate this with achievements or stats
    console.log('Focus session completed:', focusSession);
    // Briefly reduce background intensity after focus session
    setBackgroundIntensity(0.3);
    setTimeout(() => setBackgroundIntensity(0.7), 3000);
  };

  const handleAchievementUnlocked = (achievement) => {
    // Show celebration or save to profile
    console.log('Achievement unlocked:', achievement.title);
  };

  if (loading) {
    return (
      <Layout theme={theme} setTheme={setTheme}>
        <LoadingSpinner text="Initializing AI Dashboard..." />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout theme={theme} setTheme={setTheme}>
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="btn-primary px-6 py-2 rounded-xl"
          >
            Retry
          </button>
        </div>
      </Layout>
    );
  }

  const panels = [
    { key: 'overview', label: 'Overview', icon: '📊' },
    { key: 'mood', label: 'Mood AI', icon: '🧠' },
    { key: 'habits', label: 'Habits', icon: '🌱' },
    { key: 'achievements', label: 'Achievements', icon: '🏆' },
    { key: 'analytics', label: 'Analytics', icon: '📈' },
    { key: 'companion', label: 'Spirit Companion', icon: '🦉' }
  ];

  return (
    <FuturisticBackground 
      moodState={currentMood}
      intensity={backgroundIntensity}
      theme={theme.includes('dark') ? 'dark' : 'light'}
      focusMode={focusMode}
    >
      <Layout theme={theme} setTheme={setTheme}>
        <Navigation 
          activeTab="dashboard" 
          onTabChange={handleNavigation}
          user={user}
          onLogout={handleLogout}
        />
        
        <Header 
          title="🚀 Intelligent Productivity Hub" 
          subtitle="AI-powered emotional intelligence meets gamified productivity"
          actions={
            <div className="flex gap-2">
              {panels.map((panel) => (
                <button
                  key={panel.key}
                  onClick={() => setActivePanel(panel.key)}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-all backdrop-filter backdrop-blur-lg ${
                    activePanel === panel.key
                      ? 'bg-white bg-opacity-30 text-white shadow-lg scale-105 border border-white border-opacity-30'
                      : 'bg-white bg-opacity-20 text-gray-800 hover:bg-opacity-30 hover:shadow-md border border-white border-opacity-20'
                  }`}
                >
                  {panel.icon} {panel.label}
                </button>
              ))}
            </div>
          }
        />

      {/* Dynamic Panel Content */}
      <div className="space-y-6">
        {activePanel === 'overview' && (
          <>
            {/* Enhanced Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <StatsCard
                title="Total Tasks"
                value={stats?.total_tasks || 0}
                icon={TaskIcon}
                variant="default"
                onClick={() => navigate('/tasks')}
              />
              <StatsCard
                title="Completed"
                value={stats?.completed_tasks || 0}
                icon={CheckIcon}
                variant="completed"
                onClick={() => navigate('/tasks')}
              />
              <StatsCard
                title="In Progress"
                value={stats?.in_progress_tasks || 0}
                icon={ClockIcon}
                variant="in_progress"
                onClick={() => navigate('/tasks')}
              />
              <StatsCard
                title="To Do"
                value={stats?.todo_tasks || 0}
                icon={TaskIcon}
                variant="todo"
                onClick={() => navigate('/tasks')}
              />
              <StatsCard
                title="Overdue"
                value={stats?.overdue_tasks || 0}
                icon={ClockIcon}
                variant="overdue"
                onClick={() => navigate('/tasks')}
              />
              <StatsCard
                title="Projects"
                value={stats?.total_projects || 0}
                icon={ProjectIcon}
                variant="projects"
                onClick={() => navigate('/projects')}
              />
            </div>

            {/* Quick Access Panel */}
            <div className="bg-white bg-opacity-95 backdrop-filter backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white border-opacity-20">
              <h2 className="text-xl font-bold text-gray-900 mb-6">🎯 Intelligent Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setActivePanel('mood')}
                  className="p-6 border-2 border-dashed border-purple-300 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all text-left group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className="text-2xl">🧠</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Mood-Based Tasks</h3>
                      <p className="text-gray-600 text-sm">Let AI match tasks to your feelings</p>
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setActivePanel('habits')}
                  className="p-6 border-2 border-dashed border-green-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all text-left group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className="text-2xl">🌱</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Build Habits</h3>
                      <p className="text-gray-600 text-sm">Visualize streaks and momentum</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setFocusMode(true)}
                  className="p-6 border-2 border-dashed border-blue-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-left group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className="text-2xl">🎯</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Focus Mode</h3>
                      <p className="text-gray-600 text-sm">Track deep work sessions</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </>
        )}

        {activePanel === 'mood' && (
          <EnhancedMoodCurator 
            tasks={allTasks} 
            onTasksFiltered={handleMoodFiltered}
            onMoodChange={handleMoodChange}
            onMoodHistoryUpdate={handleMoodHistoryUpdate}
            user={user}
          />
        )}

        {activePanel === 'habits' && (
          <AdvancedHabitTracker 
            tasks={allTasks} 
            userId={user?.id}
          />
        )}

        {activePanel === 'achievements' && (
          <DynamicAchievementSystem 
            tasks={allTasks}
            user={user}
            onAchievementUnlocked={handleAchievementUnlocked}
          />
        )}

        {activePanel === 'analytics' && (
          <MoodHistoryHeatmap 
            moodHistory={moodHistory}
            tasks={allTasks}
          />
        )}

        {activePanel === 'companion' && (
          <ProgressSpiritAnimal 
            tasks={allTasks}
            moodHistory={moodHistory}
            habits={habits}
            achievements={achievements}
          />
        )}

        {/* Enhanced Welcome Experience for New Users */}
        {stats && (stats.total_tasks === 0 && stats.total_projects === 0) && (
          <div className="bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg rounded-2xl p-8 border border-white border-opacity-30 shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="text-6xl animate-bounce">🚀</div>
                <div>
                  <h2 className="text-3xl font-bold mb-2 text-white">Welcome to the Future of Productivity!</h2>
                  <p className="text-white text-opacity-90 text-lg">
                    This isn't just a task manager - it's your AI-powered productivity companion with emotional intelligence, 
                    habit tracking, and gamified achievements that evolve with you!
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-filter backdrop-blur-sm border border-white border-opacity-30">
                  <h3 className="font-bold text-lg mb-2 text-white">🧠 Emotional AI</h3>
                  <p className="text-white text-opacity-80 text-sm">
                    Select your mood and watch AI curate perfect tasks for your emotional state
                  </p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-filter backdrop-blur-sm border border-white border-opacity-30">
                  <h3 className="font-bold text-lg mb-2 text-white">🌱 Habit Evolution</h3>
                  <p className="text-white text-opacity-80 text-sm">
                    Build visual streak chains and unlock productivity boosts through momentum energy
                  </p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-filter backdrop-blur-sm border border-white border-opacity-30">
                  <h3 className="font-bold text-lg mb-2 text-white">🏆 Dynamic Achievements</h3>
                  <p className="text-white text-opacity-80 text-sm">
                    Earn personalized badges that adapt to your unique work patterns
                  </p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-xl p-4 backdrop-filter backdrop-blur-sm border border-white border-opacity-30">
                  <h3 className="font-bold text-lg mb-2 text-white">🦉 Spirit Companion</h3>
                  <p className="text-white text-opacity-80 text-sm">
                    Watch your productivity spirit animal evolve as you grow and achieve
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-4 justify-center">
                <button
                  onClick={() => navigate('/tasks')}
                  className="bg-white bg-opacity-30 backdrop-filter backdrop-blur-lg text-white px-8 py-3 rounded-xl font-bold hover:bg-opacity-40 transition-all transform hover:scale-105 shadow-lg border border-white border-opacity-30"
                >
                  🎯 Create Smart Task
                </button>
                <button
                  onClick={() => setActivePanel('mood')}
                  className="bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg border-2 border-white border-opacity-30 text-white px-8 py-3 rounded-xl font-bold hover:bg-opacity-30 transition-all transform hover:scale-105"
                >
                  🧠 Try Mood AI
                </button>
                <button
                  onClick={() => setActivePanel('companion')}
                  className="bg-transparent border-2 border-white border-opacity-50 text-white px-8 py-3 rounded-xl font-bold hover:bg-white hover:bg-opacity-20 transition-all transform hover:scale-105"
                >
                  🦉 Meet Your Spirit Animal
                </button>
              </div>
            </div>
            
            {/* Animated Background Elements */}
            <div className="absolute top-0 right-0 opacity-10 text-9xl transform rotate-12 animate-pulse text-white">
              🧠⚡🎮🏆🌱🎯
            </div>
            <div className="absolute bottom-0 left-0 opacity-5 text-6xl transform -rotate-12 animate-bounce text-white">
              🦉🔥💫✨
            </div>
          </div>
        )}
      </div>

      {/* Focus Streak Mode */}
      <FocusStreakMode
        isActive={focusMode}
        onToggle={() => setFocusMode(!focusMode)}
        onFocusComplete={handleFocusComplete}
      />
    </Layout>
  </FuturisticBackground>
  );
};

export default IntelligentDashboard;