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
import { API } from './App';

const Dashboard = ({ theme, setTheme }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      setError('Failed to load dashboard stats');
      console.error('Error fetching stats:', error);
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

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Loading dashboard..." />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchStats}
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
        title="Dashboard" 
        subtitle="Overview of your tasks and projects"
      />

      {/* Stats Grid */}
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
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/tasks')}
            className="p-6 border border-gray-200 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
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
            className="p-6 border border-gray-200 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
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
      
      {/* Welcome Message */}
      {stats && (stats.total_tasks === 0 && stats.total_projects === 0) && (
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl p-8 mt-6 text-white">
          <h2 className="text-2xl font-bold mb-4">Welcome to Task Manager! 🎉</h2>
          <p className="text-purple-100 mb-6">
            Get started by creating your first task or project. Stay organized and boost your productivity!
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/tasks')}
              className="bg-white text-purple-600 px-6 py-2 rounded-xl font-medium hover:bg-purple-50 transition-colors"
            >
              Create First Task
            </button>
            <button
              onClick={() => navigate('/projects')}
              className="bg-purple-600 bg-opacity-30 text-white px-6 py-2 rounded-xl font-medium hover:bg-opacity-40 transition-colors"
            >
              Create First Project
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Dashboard;