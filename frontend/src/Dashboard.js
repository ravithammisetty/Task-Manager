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
  ProjectIcon,
  DashboardIcon
} from './Components';
import { 
  MoodBasedCurator, 
  HabitMomentumTracker, 
  DynamicAchievementSystem 
} from './GameFeatures';
import { API } from './App';

const Dashboard = ({ theme, setTheme }) => {
  const [stats, setStats] = useState(null);
  const [allTasks, setAllTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showGameFeatures, setShowGameFeatures] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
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
    } catch (error) {
      setError('Failed to load dashboard data');
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigation = (tab) => {
    if (tab === 'dashboard') return;
    navigate(`/${tab}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAchievementUnlocked = (achievement) => {
    // You could add analytics tracking here
    console.log('Achievement unlocked:', achievement.title);
  };

  if (loading) {
    return (
      <Layout theme={theme} setTheme={setTheme}>
        <LoadingSpinner text="Loading dashboard..." />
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

  return (
    <Layout theme={theme} setTheme={setTheme}>
      <Navigation 
        activeTab="dashboard" 
        onTabChange={handleNavigation}
        user={user}
        onLogout={handleLogout}
      />
      
      <Header 
        title="Intelligent Dashboard" 
        subtitle="Your AI-powered productivity companion"
        actions={
          <button
            onClick={() => setShowGameFeatures(!showGameFeatures)}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              showGameFeatures 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' 
                : 'bg-white text-gray-700 border border-gray-300 hover:border-purple-400'
            }`}
          >
            {showGameFeatures ? '📊 Standard View' : '🚀 Smart Features'}
          </button>
        }
      />

      {/* Smart Features Section */}
      {showGameFeatures && (
        <div className="space-y-6 mb-8">
          {/* Mood-Based Task Curation */}
          <MoodBasedCurator 
            tasks={allTasks} 
            onTasksFiltered={setFilteredTasks}
          />

          {/* Habit Momentum Tracker */}
          <HabitMomentumTracker 
            tasks={allTasks} 
            userId={user?.id}
          />

          {/* Dynamic Achievement System */}
          <DynamicAchievementSystem 
            tasks={allTasks}
            user={user}
            onAchievementUnlocked={handleAchievementUnlocked}
          />
        </div>
      )}

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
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

      {/* Quick Actions */}
      <div className="bg-white bg-opacity-95 backdrop-filter backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white border-opacity-20 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/tasks')}
            className="p-6 border border-gray-200 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all text-left group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <TaskIcon size={24} className="text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Manage Tasks</h3>
                <p className="text-gray-600 text-sm">View and manage your personal tasks</p>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/projects')}
            className="p-6 border border-gray-200 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all text-left group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <ProjectIcon size={24} className="text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Manage Projects</h3>
                <p className="text-gray-600 text-sm">Organize tasks by projects</p>
              </div>
            </div>
          </button>
        </div>
      </div>
      
      {/* Enhanced Welcome Message */}
      {stats && (stats.total_tasks === 0 && stats.total_projects === 0) && (
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-4">🎉 Welcome to Your Smart Task Manager!</h2>
            <p className="text-purple-100 mb-6">
              This isn't just another todo app - it's your AI-powered productivity companion with mood-based curation, 
              habit tracking, and gamified achievements!
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => navigate('/tasks')}
                className="bg-white text-purple-600 px-6 py-3 rounded-xl font-medium hover:bg-purple-50 transition-colors"
              >
                🎯 Create Smart Task
              </button>
              <button
                onClick={() => navigate('/projects')}
                className="bg-purple-600 bg-opacity-30 text-white px-6 py-3 rounded-xl font-medium hover:bg-opacity-40 transition-colors"
              >
                🚀 Start Project
              </button>
              <button
                onClick={() => setShowGameFeatures(true)}
                className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-xl font-medium hover:bg-white hover:text-purple-600 transition-colors"
              >
                ✨ Explore Smart Features
              </button>
            </div>
          </div>
          <div className="absolute top-0 right-0 opacity-10 text-6xl transform rotate-12">
            🧠⚡🎮🏆
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Dashboard;