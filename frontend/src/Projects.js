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
  Button,
  LoadingSpinner,
  EmptyState,
  formatDate,
  PlusIcon,
  EditIcon,
  DeleteIcon,
  ProjectIcon
} from './Components';
import { API } from './App';

const ProjectForm = ({ project, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    name: project?.name || '',
    description: project?.description || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <FormField label="Project Name" required>
        <Input
          placeholder="Enter project name"
          value={formData.name}
          onChange={(value) => setFormData({ ...formData, name: value })}
          required
        />
      </FormField>

      <FormField label="Description">
        <Textarea
          placeholder="Enter project description"
          value={formData.description}
          onChange={(value) => setFormData({ ...formData, description: value })}
          rows={4}
        />
      </FormField>

      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" loading={loading}>
          {project ? 'Update Project' : 'Create Project'}
        </Button>
      </div>
    </form>
  );
};

const ProjectCard = ({ project, taskCount, onEdit, onDelete, onView }) => {
  return (
    <div className="task-card group">
      <div className="flex justify-between items-start mb-4">
        <h3 className="font-semibold text-gray-900 flex-1">{project.name}</h3>
        <div className="flex gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(project)}
            className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
          >
            <EditIcon size={16} />
          </button>
          <button
            onClick={() => onDelete(project.id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <DeleteIcon size={16} />
          </button>
        </div>
      </div>

      {project.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">{project.description}</p>
      )}

      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
        <span>{taskCount} tasks</span>
        <span>Created {formatDate(project.created_at)}</span>
      </div>

      <Button
        variant="primary"
        size="sm"
        onClick={() => onView(project.id)}
        className="w-full"
      >
        View Project Board
      </Button>
    </div>
  );
};

const Projects = ({ theme, setTheme }) => {
  const [projects, setProjects] = useState([]);
  const [projectTasks, setProjectTasks] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const [projectsResponse, tasksResponse] = await Promise.all([
        axios.get(`${API}/projects`),
        axios.get(`${API}/tasks`)
      ]);
      
      setProjects(projectsResponse.data);
      
      // Group tasks by project
      const tasksByProject = {};
      tasksResponse.data.forEach(task => {
        if (task.project_id) {
          if (!tasksByProject[task.project_id]) {
            tasksByProject[task.project_id] = [];
          }
          tasksByProject[task.project_id].push(task);
        }
      });
      setProjectTasks(tasksByProject);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (projectData) => {
    setSubmitLoading(true);
    try {
      const response = await axios.post(`${API}/projects`, projectData);
      setProjects([response.data, ...projects]);
      setShowModal(false);
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleUpdateProject = async (projectData) => {
    setSubmitLoading(true);
    try {
      const response = await axios.put(`${API}/projects/${editingProject.id}`, projectData);
      setProjects(projects.map(project => 
        project.id === editingProject.id ? response.data : project
      ));
      setShowModal(false);
      setEditingProject(null);
    } catch (error) {
      console.error('Error updating project:', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    const project = projects.find(p => p.id === projectId);
    const taskCount = projectTasks[projectId]?.length || 0;
    
    const confirmMessage = taskCount > 0 
      ? `Are you sure you want to delete "${project.name}"? This will also delete ${taskCount} associated tasks.`
      : `Are you sure you want to delete "${project.name}"?`;

    if (!window.confirm(confirmMessage)) return;

    try {
      await axios.delete(`${API}/projects/${projectId}`);
      setProjects(projects.filter(project => project.id !== projectId));
      setProjectTasks({ ...projectTasks, [projectId]: undefined });
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setShowModal(true);
  };

  const handleViewProject = (projectId) => {
    navigate(`/projects/${projectId}`);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingProject(null);
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Loading projects..." />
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
        title="Projects" 
        subtitle="Organize your tasks by projects with kanban boards"
        actions={
          <Button
            variant="primary"
            onClick={() => setShowModal(true)}
          >
            <PlusIcon size={18} />
            New Project
          </Button>
        }
      />

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <EmptyState
          icon={ProjectIcon}
          title="No projects yet"
          description="Create your first project to organize tasks with kanban boards. Projects help you manage complex workflows and collaborate better."
          action={
            <Button variant="primary" onClick={() => setShowModal(true)}>
              <PlusIcon size={18} />
              Create Your First Project
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              taskCount={projectTasks[project.id]?.length || 0}
              onEdit={handleEditProject}
              onDelete={handleDeleteProject}
              onView={handleViewProject}
            />
          ))}
        </div>
      )}

      {/* Project Statistics */}
      {projects.length > 0 && (
        <div className="bg-white rounded-2xl p-6 mt-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{projects.length}</div>
              <div className="text-sm text-gray-600">Total Projects</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {Object.values(projectTasks).reduce((total, tasks) => total + (tasks?.length || 0), 0)}
              </div>
              <div className="text-sm text-gray-600">Project Tasks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {Object.values(projectTasks).reduce((total, tasks) => 
                  total + (tasks?.filter(task => task.status === 'completed')?.length || 0), 0)}
              </div>
              <div className="text-sm text-gray-600">Completed Tasks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {Object.values(projectTasks).reduce((total, tasks) => 
                  total + (tasks?.filter(task => task.status === 'in_progress')?.length || 0), 0)}
              </div>
              <div className="text-sm text-gray-600">In Progress</div>
            </div>
          </div>
        </div>
      )}

      {/* Project Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleModalClose}
        title={editingProject ? 'Edit Project' : 'Create New Project'}
        size="lg"
      >
        <ProjectForm
          project={editingProject}
          onSubmit={editingProject ? handleUpdateProject : handleCreateProject}
          onCancel={handleModalClose}
          loading={submitLoading}
        />
      </Modal>
    </Layout>
  );
};

export default Projects;