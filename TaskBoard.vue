<template>
  <div class="task-board">
    <div class="board-header">
      <div class="flex items-center gap-4">
        <h1 class="text-2xl font-bold text-gray-800">任务看板</h1>
        <button @click="showAddTask = true" class="btn-primary">
          <Plus :size="18" />
          <span>新建任务</span>
        </button>
      </div>

      <div class="flex items-center gap-3">
        <div class="search-box">
          <Search :size="18" />
          <input 
            v-model="searchTerm" 
            type="text" 
            placeholder="搜索任务..."
            class="flex-1 outline-none"
          >
        </div>
        
        <button @click="showFilter = !showFilter" class="btn-secondary">
          <Filter :size="18" />
        </button>
        
        <button @click="exportTasks" class="btn-secondary">
          <Download :size="18" />
        </button>
      </div>
    </div>

    <div v-if="showFilter" class="filter-panel">
      <div class="flex gap-4 items-center flex-wrap">
        <div>
          <label class="text-sm font-medium text-gray-700 mb-1 block">状态</label>
          <div class="flex gap-2">
            <button 
              v-for="status in statuses" 
              :key="status.value"
              @click="toggleFilter('status', status.value)"
              class="filter-chip"
              :class="{ active: filterStatus.includes(status.value) }"
            >
              {{ status.label }}
            </button>
          </div>
        </div>
        
        <div>
          <label class="text-sm font-medium text-gray-700 mb-1 block">优先级</label>
          <div class="flex gap-2">
            <button 
              v-for="priority in priorities" 
              :key="priority.value"
              @click="toggleFilter('priority', priority.value)"
              class="filter-chip"
              :class="{ active: filterPriority.includes(priority.value) }"
            >
              {{ priority.label }}
            </button>
          </div>
        </div>

        <button @click="clearAllFilters" class="btn-secondary ml-auto">
          清除筛选
        </button>
      </div>
    </div>

    <div class="stats-bar">
      <div class="stat-item">
        <span class="stat-label">总任务</span>
        <span class="stat-value">{{ stats.total }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">进行中</span>
        <span class="stat-value text-blue-600">{{ stats.inProgress }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">已完成</span>
        <span class="stat-value text-green-600">{{ stats.completed }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">逾期</span>
        <span class="stat-value text-red-600">{{ stats.overdue }}</span>
      </div>
    </div>

    <div class="board-columns">
      <div 
        v-for="column in columns" 
        :key="column.status"
        class="board-column"
        @dragover.prevent
        @drop="handleDrop($event, column.status)"
      >
        <div class="column-header">
          <div class="flex items-center gap-2">
            <component :is="column.icon" :size="20" />
            <h2 class="font-semibold">{{ column.title }}</h2>
            <span class="count-badge">{{ getTasksByStatus(column.status).length }}</span>
          </div>
        </div>

        <div class="column-content">
          <TaskCard
            v-for="task in getTasksByStatus(column.status)"
            :key="task.id"
            :task="task"
            @delete="deleteTask"
            @open="openTaskDetail"
            @drag-start="draggedTask = task"
          />
          <div v-if="!getTasksByStatus(column.status).length" class="empty-state">
            暂无任务
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="showAddTask" class="modal-overlay" @click="showAddTask = false">
        <div class="modal-content" @click.stop>
          <h2 class="text-xl font-bold mb-4">创建新任务</h2>
          <form @submit.prevent="createTask">
            <input v-model="newTask.title" placeholder="任务标题" required class="input mb-3">
            <textarea v-model="newTask.description" placeholder="任务描述" class="input mb-3" rows="3"></textarea>
            
            <div class="grid grid-cols-2 gap-3 mb-3">
              <select v-model="newTask.priority" class="input">
                <option value="low">低优先级</option>
                <option value="medium">中优先级</option>
                <option value="high">高优先级</option>
                <option value="urgent">紧急</option>
              </select>
              
              <input v-model="newTask.dueDate" type="date" class="input" required>
            </div>

            <input v-model="newTask.assignee" placeholder="分配给" class="input mb-3">
            <input v-model="tagInput" @keydown.enter.prevent="addTag" placeholder="添加标签 (按Enter)" class="input mb-3">
            
            <div v-if="newTask.tags.length" class="flex gap-2 mb-4">
              <span v-for="tag in newTask.tags" :key="tag" class="tag">
                {{ tag }}
                <button @click="removeTag(tag)" type="button">×</button>
              </span>
            </div>

            <div class="flex gap-3">
              <button type="submit" class="btn-primary flex-1">创建</button>
              <button @click="showAddTask = false" type="button" class="btn-secondary">取消</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue';
import { Plus, Search, Filter, Download, Circle, Clock, Eye, CheckCircle2 } from 'lucide-vue-next';
import TaskCard from './TaskCard.vue';
import { useTaskStore } from './store';
import { filterTasks, getTaskStats, exportToJSON } from './utils';
import type { Task } from './types';

const store = useTaskStore();

const showAddTask = ref(false);
const showFilter = ref(false);
const searchTerm = ref('');
const draggedTask = ref<Task | null>(null);
const tagInput = ref('');

const filterStatus = ref<string[]>([]);
const filterPriority = ref<string[]>([]);

const newTask = reactive({
  title: '',
  description: '',
  status: 'todo' as const,
  priority: 'medium' as const,
  category: '1',
  tags: [] as string[],
  dueDate: '',
  assignee: '',
  attachments: [],
  subtasks: [],
  comments: [],
});

const columns = [
  { status: 'todo', title: '待办', icon: Circle },
  { status: 'in-progress', title: '进行中', icon: Clock },
  { status: 'review', title: '待审核', icon: Eye },
  { status: 'completed', title: '已完成', icon: CheckCircle2 },
];

const statuses = [
  { value: 'todo', label: '待办' },
  { value: 'in-progress', label: '进行中' },
  { value: 'review', label: '待审核' },
  { value: 'completed', label: '已完成' },
];

const priorities = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' },
];

const filteredTasks = computed(() => {
  return filterTasks(store.tasks, {
    status: filterStatus.value.length ? filterStatus.value : undefined,
    priority: filterPriority.value.length ? filterPriority.value : undefined,
    searchTerm: searchTerm.value,
  });
});

const stats = computed(() => getTaskStats(filteredTasks.value));

const getTasksByStatus = (status: string) => {
  return filteredTasks.value.filter(t => t.status === status);
};

const toggleFilter = (type: 'status' | 'priority', value: string) => {
  const arr = type === 'status' ? filterStatus.value : filterPriority.value;
  const index = arr.indexOf(value);
  if (index > -1) {
    arr.splice(index, 1);
  } else {
    arr.push(value);
  }
};

const clearAllFilters = () => {
  filterStatus.value = [];
  filterPriority.value = [];
  searchTerm.value = '';
};

const createTask = () => {
  store.addTask({ ...newTask });
  showAddTask.value = false;
  resetNewTask();
};

const resetNewTask = () => {
  Object.assign(newTask, {
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    category: '1',
    tags: [],
    dueDate: '',
    assignee: '',
    attachments: [],
    subtasks: [],
    comments: [],
  });
};

const addTag = () => {
  if (tagInput.value.trim() && !newTask.tags.includes(tagInput.value.trim())) {
    newTask.tags.push(tagInput.value.trim());
    tagInput.value = '';
  }
};

const removeTag = (tag: string) => {
  newTask.tags = newTask.tags.filter(t => t !== tag);
};

const deleteTask = (id: string) => {
  if (confirm('确定要删除这个任务吗？')) {
    store.deleteTask(id);
  }
};

const openTaskDetail = (task: Task) => {
  console.log('打开任务详情:', task);
};

const handleDrop = (e: DragEvent, newStatus: Task['status']) => {
  if (draggedTask.value) {
    store.moveTask(draggedTask.value.id, newStatus);
    draggedTask.value = null;
  }
};

const exportTasks = () => {
  const data = store.exportData();
  exportToJSON(data, `taskflow-backup-${Date.now()}.json`);
};
</script>

<style scoped>
.task-board {
  @apply container mx-auto p-6 max-w-7xl;
}

.board-header {
  @apply flex justify-between items-center mb-6;
}

.search-box {
  @apply flex items-center gap-2 bg-white rounded-lg px-4 py-2 shadow-sm border;
}

.filter-panel {
  @apply bg-white rounded-lg p-4 mb-6 shadow-sm;
}

.filter-chip {
  @apply px-3 py-1.5 rounded-lg text-sm border transition-all;
}

.filter-chip.active {
  @apply bg-blue-500 text-white border-blue-500;
}

.stats-bar {
  @apply grid grid-cols-4 gap-4 mb-6;
}

.stat-item {
  @apply bg-white rounded-lg p-4 shadow-sm;
}

.stat-label {
  @apply block text-sm text-gray-600 mb-1;
}

.stat-value {
  @apply text-2xl font-bold;
}

.board-columns {
  @apply grid grid-cols-4 gap-4;
}

.board-column {
  @apply bg-gray-50 rounded-lg p-4 min-h-[600px];
}

.column-header {
  @apply mb-4 pb-3 border-b border-gray-200;
}

.count-badge {
  @apply bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-sm font-medium;
}

.column-content {
  @apply space-y-3;
}

.empty-state {
  @apply text-center text-gray-400 py-8;
}

.modal-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.modal-content {
  @apply bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl;
}

.input {
  @apply w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent;
}

.btn-primary {
  @apply bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2;
}

.btn-secondary {
  @apply bg-white border px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2;
}

.tag {
  @apply bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-1;
}
</style>
