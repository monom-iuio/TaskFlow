import { defineStore } from 'pinia';
import type { Task, Category, AppState, FilterOptions } from './types';
import { generateId } from './utils';

const STORAGE_KEY = 'taskflow-data';

export const useTaskStore = defineStore('tasks', {
  state: (): AppState => ({
    tasks: [],
    categories: [
      { id: '1', name: '学习', color: '#3b82f6', icon: '📚' },
      { id: '2', name: '工作', color: '#10b981', icon: '💼' },
      { id: '3', name: '生活', color: '#f59e0b', icon: '🏠' },
      { id: '4', name: '健康', color: '#ef4444', icon: '❤️' },
    ],
    currentView: 'board',
    filter: {},
    theme: 'auto',
  }),

  getters: {
    tasksByStatus: (state) => {
      return (status: string) => state.tasks.filter(t => t.status === status);
    },
    
    tasksByCategory: (state) => {
      return (categoryId: string) => state.tasks.filter(t => t.category === categoryId);
    },
    
    completedTasksCount: (state) => {
      return state.tasks.filter(t => t.status === 'completed').length;
    },
    
    urgentTasks: (state) => {
      return state.tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed');
    },
  },

  actions: {
    addTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) {
      const newTask: Task = {
        ...task,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.tasks.push(newTask);
      this.saveToStorage();
    },

    updateTask(id: string, updates: Partial<Task>) {
      const index = this.tasks.findIndex(t => t.id === id);
      if (index !== -1) {
        this.tasks[index] = {
          ...this.tasks[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        this.saveToStorage();
      }
    },

    deleteTask(id: string) {
      this.tasks = this.tasks.filter(t => t.id !== id);
      this.saveToStorage();
    },

    moveTask(id: string, newStatus: Task['status']) {
      this.updateTask(id, { status: newStatus });
    },

    addCategory(category: Omit<Category, 'id'>) {
      const newCategory: Category = {
        ...category,
        id: generateId(),
      };
      this.categories.push(newCategory);
      this.saveToStorage();
    },

    updateFilter(filter: Partial<FilterOptions>) {
      this.filter = { ...this.filter, ...filter };
    },

    clearFilter() {
      this.filter = {};
    },

    setView(view: AppState['currentView']) {
      this.currentView = view;
    },

    setTheme(theme: AppState['theme']) {
      this.theme = theme;
      this.saveToStorage();
    },

    saveToStorage() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tasks: this.tasks,
        categories: this.categories,
        theme: this.theme,
      }));
    },

    loadFromStorage() {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          this.tasks = parsed.tasks || [];
          this.categories = parsed.categories || this.categories;
          this.theme = parsed.theme || 'auto';
        } catch (error) {
          console.error('加载数据失败:', error);
        }
      }
    },

    exportData() {
      return {
        tasks: this.tasks,
        categories: this.categories,
        exportDate: new Date().toISOString(),
      };
    },

    importData(data: any) {
      if (data.tasks) this.tasks = data.tasks;
      if (data.categories) this.categories = data.categories;
      this.saveToStorage();
    },
  },
});
