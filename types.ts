export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  tags: string[];
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  assignee?: string;
  attachments: Attachment[];
  subtasks: SubTask[];
  comments: Comment[];
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface FilterOptions {
  status?: string[];
  priority?: string[];
  category?: string[];
  searchTerm?: string;
  dateRange?: [string, string];
}

export interface AppState {
  tasks: Task[];
  categories: Category[];
  currentView: 'board' | 'list' | 'calendar';
  filter: FilterOptions;
  theme: 'light' | 'dark' | 'auto';
}
