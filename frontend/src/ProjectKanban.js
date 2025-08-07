import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
          placeholder="Enter task title"
          value={formData.title}
          onChange={(value) => setFormData({ ...formData, title: value })}
          required
        />
      </FormField>

      <FormField label="Description">
        <Textarea
          placeholder="Enter task description"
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

      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" loading={loading}>
          {task ? 'Update Task' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
};

const KanbanCard = ({ task, onEdit, onDelete, onDragStart }) => {
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';

  return (
    <div
      className={`kanban-card ${isOverdue ? 'border-red-300 bg-red-50' : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, task)}
    >
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-medium text-gray-900 flex-1 leading-snug">{task.title}</h4>
        <div className="flex gap-1 ml-2">
          <button
            onClick={() => onEdit(task)}
            className="p-1 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
          >
            <EditIcon size={14} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
          >
            <DeleteIcon size={14} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-gray-600 text-xs mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center gap-2 mb-3">
        <PriorityBadge priority={task.priority} />
        {task.due_date && (
          <span className={`text-xs px-2 py-1 rounded-full ${
            isOverdue ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
          }`}>
            {formatDate(task.due_date)}
          </span>
        )}
      </div>
    </div>
  );
};

const KanbanColumn = ({ title, tasks, status, onTaskDrop, onEdit, onDelete, onDragStart }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskData = JSON.parse(e.dataTransfer.getData('task'));
    if (taskData.status !== status) {
      onTaskDrop(taskData.id, status);
    }
  };

  const statusColors = {
    todo: 'bg-blue-50 border-blue-200',
    in_progress: 'bg-yellow-50 border-yellow-200',
    completed: 'bg-green-50 border-green-200'
  };

  const statusTitles = {
    todo: 'To Do',
    in_progress: 'In Progress',
    completed: 'Completed'
  };

  return (
    <div
      className={`kanban-column ${statusColors[status]} ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">{statusTitles[status]}</h3>
        <span className="bg-white px-2 py-1 rounded-full text-sm font-medium text-gray-600">
          {tasks.length}
        </span>
      </div>

      <div className="space-y-3">
        {tasks.map((task) => (
          <KanbanCard
            key={task.id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
            onDragStart={onDragStart}
          />
        ))}
        
        {tasks.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <TaskIcon size={32} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">No tasks</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ProjectKanban = ({ theme, setTheme }) => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjectAndTasks();
  }, [projectId]);

  const fetchProjectAndTasks = async () => {
    try {
      const [projectResponse, tasksResponse] = await Promise.all([
        axios.get(`${API}/projects/${projectId}`),
        axios.get(`${API}/tasks?project_id=${projectId}`)
      ]);
      
      setProject(projectResponse.data);
      setTasks(tasksResponse.data);
    } catch (error) {
      console.error('Error fetching project data:', error);
      if (error.response?.status === 404) {
        navigate('/projects');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (taskData) => {
    setSubmitLoading(true);
    try {
      const response = await axios.post(`${API}/tasks`, {
        ...taskData,
        project_id: projectId
      });
      setTasks([...tasks, response.data]);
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
      setTasks(tasks.map(task => task.id === editingTask.id ? response.data : task));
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
      setTasks(tasks.filter(task => task.id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleTaskDrop = async (taskId, newStatus) => {
    try {
      const response = await axios.put(`${API}/tasks/${taskId}`, { status: newStatus });
      setTasks(tasks.map(task => task.id === taskId ? response.data : task));
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowModal(true);
  };

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('task', JSON.stringify(task));
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingTask(null);
  };

  // Group tasks by status
  const tasksByStatus = {
    todo: tasks.filter(task => task.status === 'todo'),
    in_progress: tasks.filter(task => task.status === 'in_progress'),
    completed: tasks.filter(task => task.status === 'completed')
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Loading project..." />
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">Project not found</p>
          <Button variant="secondary" onClick={() => navigate('/projects')}>
            Back to Projects
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout theme={theme} setTheme={setTheme}>
      <Navigation 
        activeTab="projects" 
        onTabChange={(tab) => navigate(`/${tab}`)}
        user={user}
        onLogout={() => { logout(); navigate('/login'); }}
      />
      
      <Header 
        title={project.name}
        subtitle={project.description || 'Project kanban board - drag and drop tasks between columns'}
        actions={
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => navigate('/projects')}
            >
              ← Back to Projects
            </Button>
            <Button
              variant="primary"
              onClick={() => setShowModal(true)}
            >
              <PlusIcon size={18} />
              Add Task
            </Button>
          </div>
        }
      />

      {/* Project Stats */}
      <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{tasks.length}</div>
            <div className="text-sm text-gray-600">Total Tasks</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{tasksByStatus.todo.length}</div>
            <div className="text-sm text-gray-600">To Do</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{tasksByStatus.in_progress.length}</div>
            <div className="text-sm text-gray-600">In Progress</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{tasksByStatus.completed.length}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      {tasks.length === 0 ? (
        <EmptyState
          icon={TaskIcon}
          title="No tasks in this project"
          description="Start by creating your first task. You can drag and drop tasks between columns to update their status."
          action={
            <Button variant="primary" onClick={() => setShowModal(true)}>
              <PlusIcon size={18} />
              Create First Task
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {Object.entries(tasksByStatus).map(([status, statusTasks]) => (
            <KanbanColumn
              key={status}
              title={status}
              tasks={statusTasks}
              status={status}
              onTaskDrop={handleTaskDrop}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onDragStart={handleDragStart}
            />
          ))}
        </div>
      )}

      {/* Task Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleModalClose}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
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

export default ProjectKanban;