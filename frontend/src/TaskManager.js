import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from './AuthContext';
import {
  Layout,
  Navigation,
  Header,
  Modal,
  FormField,
  Input,
  Textarea,
  Select,
  Button,
  PriorityBadge,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
  formatDate,
  PlusIcon,
  EditIcon,
  DeleteIcon,
  TaskIcon
} from './Components';
import { MoodBasedCurator } from './GameFeatures';
import { API } from './App';

const TaskForm = ({ task, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    due_date: task?.due_date ? new Date(task.due_date).toISOString().split('T')[0] : ''
  });

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      due_date: formData.due_date ? new Date(formData.due_date).toISOString() : null
    };
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <FormField label="Task Title" required>
        <Input
          placeholder="Enter task title (try: daily exercise, weekly review, design mockup)"
          value={formData.title}
          onChange={(value) => setFormData({ ...formData, title: value })}
          required
        />
      </FormField>

      <FormField label="Description">
        <Textarea
          placeholder="Describe your task in detail for better AI insights..."
          value={formData.description}
          onChange={(value) => setFormData({ ...formData, description: value })}
          rows={4}
        />
      </FormField>

      <FormField label="Priority">
        <Select
          value={formData.priority}
          onChange={(value) => setFormData({ ...formData, priority: value })}
          options={priorityOptions}
        />
      </FormField>

      <FormField label="Due Date">
        <Input
          type="date"
          value={formData.due_date}
          onChange={(value) => setFormData({ ...formData, due_date: value })}
        />
      </FormField>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
        <div className="text-sm text-blue-800">
          <strong>💡 Smart Tip:</strong> Use keywords like "daily", "weekly", "exercise", or "review" to enable habit tracking and mood-based suggestions!
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" loading={loading}>
          {task ? 'Update Task' : 'Create Smart Task'}
        </Button>
      </div>
    </form>
  );
};

const TaskCard = ({ task, onEdit, onDelete, onStatusChange }) => {
  const [loading, setLoading] = useState(false);

  const statusOptions = [
    { value: 'todo', label: 'To Do' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' }
  ];

  const handleStatusChange = async (newStatus) => {
    setLoading(true);
    await onStatusChange(task.id, newStatus);
    setLoading(false);
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';
  const isHabitTask = task.title.toLowerCase().includes('daily') || 
                     task.title.toLowerCase().includes('weekly') ||
                     task.description?.toLowerCase().includes('habit');

  return (
    <div className={`task-card relative ${isOverdue ? 'border-red-300 bg-red-50' : ''}`}>
      {isHabitTask && (
        <div className="absolute top-2 right-2 bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full flex items-center gap-1">
          🌱 <span>Habit</span>
        </div>
      )}
      
      <div className="flex justify-between items-start mb-4">
        <h3 className="font-semibold text-gray-900 flex-1 pr-2">{task.title}</h3>
        <div className="flex gap-2 ml-4">
          <button
            onClick={() => onEdit(task)}
            className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
          >
            <EditIcon size={16} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <DeleteIcon size={16} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <PriorityBadge priority={task.priority} />
        <StatusBadge status={task.status} />
        {task.due_date && (
          <span className={`text-xs px-2 py-1 rounded-full ${
            isOverdue ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
          }`}>
            Due: {formatDate(task.due_date)}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-500">Status:</span>
        <Select
          value={task.status}
          onChange={handleStatusChange}
          options={statusOptions}
          disabled={loading}
        />
      </div>
    </div>
  );
};

const TaskManager = ({ theme, setTheme }) => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [displayTasks, setDisplayTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [showMoodCurator, setShowMoodCurator] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [filteredTasks, filter, sortBy]);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`);
      const tasksData = response.data;
      setTasks(tasksData);
      setFilteredTasks(tasksData);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...filteredTasks];

    // Apply filters
    if (filter !== 'all') {
      if (filter === 'overdue') {
        const now = new Date();
        filtered = filtered.filter(task => 
          task.due_date && 
          new Date(task.due_date) < now && 
          task.status !== 'completed'
        );
      } else if (filter === 'habits') {
        filtered = filtered.filter(task => 
          task.title.toLowerCase().includes('daily') || 
          task.title.toLowerCase().includes('weekly') ||
          task.description?.toLowerCase().includes('habit')
        );
      } else {
        filtered = filtered.filter(task => task.status === filter);
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'due_date':
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(a.due_date) - new Date(b.due_date);
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });

    setDisplayTasks(filtered);
  };

  const handleCreateTask = async (taskData) => {
    setSubmitLoading(true);
    try {
      const response = await axios.post(`${API}/tasks`, taskData);
      const newTasks = [response.data, ...tasks];
      setTasks(newTasks);
      setFilteredTasks(newTasks);
      setShowModal(false);
    } catch (error) {
      console.error('Error creating task:', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleUpdateTask = async (taskData) => {
    setSubmitLoading(true);
    try {
      const response = await axios.put(`${API}/tasks/${editingTask.id}`, taskData);
      const updatedTasks = tasks.map(task => task.id === editingTask.id ? response.data : task);
      setTasks(updatedTasks);
      setFilteredTasks(updatedTasks);
      setShowModal(false);
      setEditingTask(null);
    } catch (error) {
      console.error('Error updating task:', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await axios.delete(`${API}/tasks/${taskId}`);
      const updatedTasks = tasks.filter(task => task.id !== taskId);
      setTasks(updatedTasks);
      setFilteredTasks(updatedTasks);
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await axios.put(`${API}/tasks/${taskId}`, { status: newStatus });
      const updatedTasks = tasks.map(task => task.id === taskId ? response.data : task);
      setTasks(updatedTasks);
      setFilteredTasks(updatedTasks);
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingTask(null);
  };

  const handleMoodFiltered = (moodFilteredTasks) => {
    setFilteredTasks(moodFilteredTasks);
  };

  const filterOptions = [
    { value: 'all', label: 'All Tasks' },
    { value: 'todo', label: 'To Do' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'habits', label: '🌱 Habit Tasks' }
  ];

  const sortOptions = [
    { value: 'created_at', label: 'Created Date' },
    { value: 'due_date', label: 'Due Date' },
    { value: 'priority', label: 'Priority' },
    { value: 'title', label: 'Title' }
  ];

  if (loading) {
    return (
      <Layout theme={theme} setTheme={setTheme}>
        <LoadingSpinner text="Loading tasks..." />
      </Layout>
    );
  }

  return (
    <Layout theme={theme} setTheme={setTheme}>
      <Navigation 
        activeTab="tasks" 
        onTabChange={(tab) => navigate(`/${tab}`)}
        user={user}
        onLogout={() => { logout(); navigate('/login'); }}
      />
      
      <Header 
        title="Smart Task Manager" 
        subtitle="AI-powered task organization with mood curation"
        actions={
          <div className="flex gap-3">
            <button
              onClick={() => setShowMoodCurator(!showMoodCurator)}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                showMoodCurator 
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg' 
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-purple-400'
              }`}
            >
              {showMoodCurator ? '🎭 Hide Mood' : '🎭 Mood Mode'}
            </button>
            <Button
              variant="primary"
              onClick={() => setShowModal(true)}
            >
              <PlusIcon size={18} />
              Add Smart Task
            </Button>
          </div>
        }
      />

      {/* Mood-Based Curation */}
      {showMoodCurator && (
        <MoodBasedCurator 
          tasks={tasks} 
          onTasksFiltered={handleMoodFiltered}
        />
      )}

      {/* Filters */}
      <div className="bg-white bg-opacity-95 backdrop-filter backdrop-blur-lg rounded-2xl p-6 mb-6 shadow-lg border border-white border-opacity-20">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex gap-4 flex-1">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter</label>
              <Select
                value={filter}
                onChange={setFilter}
                options={filterOptions}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort by</label>
              <Select
                value={sortBy}
                onChange={setSortBy}
                options={sortOptions}
              />
            </div>
          </div>
          <div className="text-sm text-gray-600 pt-6">
            Showing {displayTasks.length} of {tasks.length} tasks
          </div>
        </div>
      </div>

      {/* Tasks Grid */}
      {displayTasks.length === 0 ? (
        <EmptyState
          icon={TaskIcon}
          title="No tasks found"
          description={
            filter === 'all' 
              ? "Create your first smart task! Use keywords like 'daily exercise' or 'weekly review' to unlock habit tracking and mood suggestions."
              : `No tasks match your current filter: ${filterOptions.find(opt => opt.value === filter)?.label}`
          }
          action={
            filter === 'all' ? (
              <Button variant="primary" onClick={() => setShowModal(true)}>
                <PlusIcon size={18} />
                Create Your First Smart Task
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setFilter('all')}>
                Clear Filter
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {/* Enhanced Task Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleModalClose}
        title={editingTask ? 'Edit Smart Task' : 'Create New Smart Task'}
        size="lg"
      >
        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onCancel={handleModalClose}
          loading={submitLoading}
        />
      </Modal>
    </Layout>
  );
};

export default TaskManager;