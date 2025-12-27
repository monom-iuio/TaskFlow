import dayjs from 'dayjs';
import type { Task, FilterOptions } from './types';

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const formatDate = (date: string, format: string = 'YYYY-MM-DD'): string => {
  return dayjs(date).format(format);
};

export const isOverdue = (dueDate: string): boolean => {
  return dayjs(dueDate).isBefore(dayjs(), 'day');
};

export const getDaysUntilDue = (dueDate: string): number => {
  return dayjs(dueDate).diff(dayjs(), 'day');
};

export const filterTasks = (tasks: Task[], filter: FilterOptions): Task[] => {
  return tasks.filter(task => {
    if (filter.status?.length && !filter.status.includes(task.status)) {
      return false;
    }
    if (filter.priority?.length && !filter.priority.includes(task.priority)) {
      return false;
    }
    if (filter.category?.length && !filter.category.includes(task.category)) {
      return false;
    }
    if (filter.searchTerm) {
      const term = filter.searchTerm.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(term);
      const matchDesc = task.description.toLowerCase().includes(term);
      const matchTags = task.tags.some(tag => tag.toLowerCase().includes(term));
      if (!matchTitle && !matchDesc && !matchTags) {
        return false;
      }
    }
    if (filter.dateRange) {
      const [start, end] = filter.dateRange;
      const taskDate = dayjs(task.dueDate);
      if (taskDate.isBefore(start) || taskDate.isAfter(end)) {
        return false;
      }
    }
    return true;
  });
};

export const sortTasks = (tasks: Task[], sortBy: 'date' | 'priority' | 'title'): Task[] => {
  const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };
  
  return [...tasks].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return dayjs(a.dueDate).diff(dayjs(b.dueDate));
      case 'priority':
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      case 'title':
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });
};

export const exportToJSON = (data: any, filename: string): void => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export const importFromJSON = (file: File): Promise<any> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        resolve(data);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

export const getTaskStats = (tasks: Task[]) => {
  return {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    overdue: tasks.filter(t => isOverdue(t.dueDate) && t.status !== 'completed').length,
  };
};
