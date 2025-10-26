import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Flag, List, Save } from 'lucide-react';
import { useCalendar } from '../contexts/CalendarContext';
import { Task, TaskFormData } from '../types/task';
import './TaskModal.css';

const TaskModal: React.FC = () => {
  const { state, addTask, updateTask, setShowTaskModal, setSelectedTask } = useCalendar();
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    dueDate: null,
    priority: 'medium',
    category: '',
  });

  useEffect(() => {
    if (state.selectedTask) {
      setFormData({
        title: state.selectedTask.title,
        description: state.selectedTask.description || '',
        dueDate: state.selectedTask.dueDate || null,
        priority: state.selectedTask.priority,
        category: state.selectedTask.category || '',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        dueDate: null,
        priority: 'medium',
        category: '',
      });
    }
  }, [state.selectedTask]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) return;

    const taskData: Task = {
      id: state.selectedTask?.id || Date.now().toString(),
      title: formData.title.trim(),
      description: formData.description.trim(),
      dueDate: formData.dueDate || undefined,
      completed: state.selectedTask?.completed || false,
      priority: formData.priority,
      category: formData.category || undefined,
      color: state.selectedTask?.color || getPriorityColor(formData.priority),
      createdAt: state.selectedTask?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    if (state.selectedTask) {
      updateTask(state.selectedTask.id, taskData);
    } else {
      addTask(taskData);
    }

    handleClose();
  };

  const handleClose = () => {
    setSelectedTask(null);
    setShowTaskModal(false);
  };

  const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high': return '#ea4335';
      case 'medium': return '#fbbc04';
      case 'low': return '#34a853';
      default: return '#34a853';
    }
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  if (!state.showTaskModal) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content task-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-tabs">
            <div className="tab active">
              <List size={16} />
              Task
            </div>
          </div>
          <button className="close-btn" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <input
              type="text"
              placeholder="Add title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="title-input"
              autoFocus
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <div className="input-label">
                <Calendar size={16} />
                <span>Due date</span>
              </div>
              <input
                type="date"
                value={formData.dueDate ? formatDate(formData.dueDate) : ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  dueDate: e.target.value ? new Date(e.target.value) : null 
                })}
                className="date-input"
              />
            </div>

            <div className="form-group">
              <div className="input-label">
                <Flag size={16} />
                <span>Priority</span>
              </div>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  priority: e.target.value as 'low' | 'medium' | 'high' 
                })}
                className="priority-select"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <div className="input-label">
              <List size={16} />
              <span>Category</span>
            </div>
            <input
              type="text"
              placeholder="Add category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="category-input"
            />
          </div>

          <div className="form-group">
            <div className="input-label">
              <span>Description</span>
            </div>
            <textarea
              placeholder="Add description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="description-textarea"
              rows={3}
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={handleClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="save-btn">
              <Save size={16} />
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
