<template>
  <div 
    class="task-card group"
    :class="[priorityClass, { 'overdue': isTaskOverdue }]"
    draggable="true"
    @dragstart="handleDragStart"
    @click="$emit('open', task)"
  >
    <div class="flex justify-between items-start mb-2">
      <h3 class="font-semibold text-gray-800 flex-1">{{ task.title }}</h3>
      <button 
        @click.stop="$emit('delete', task.id)"
        class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
      >
        <Trash2 :size="16" />
      </button>
    </div>

    <p v-if="task.description" class="text-sm text-gray-600 mb-3 line-clamp-2">
      {{ task.description }}
    </p>

    <div class="flex items-center gap-2 text-xs text-gray-500 mb-3">
      <div class="flex items-center gap-1">
        <Calendar :size="14" />
        <span>{{ formatDate(task.dueDate, 'MM-DD') }}</span>
      </div>
      <div v-if="task.assignee" class="flex items-center gap-1">
        <User :size="14" />
        <span>{{ task.assignee }}</span>
      </div>
    </div>

    <div v-if="task.tags.length" class="flex flex-wrap gap-1 mb-3">
      <span 
        v-for="tag in task.tags" 
        :key="tag"
        class="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600"
      >
        {{ tag }}
      </span>
    </div>

    <div v-if="task.subtasks.length" class="mb-3">
      <div class="flex items-center gap-2 text-xs text-gray-600">
        <CheckSquare :size="14" />
        <span>{{ completedSubtasks }}/{{ task.subtasks.length }}</span>
        <div class="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div 
            class="h-full bg-blue-500 transition-all"
            :style="{ width: `${subtaskProgress}%` }"
          ></div>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between">
      <div class="flex items-center gap-1">
        <Paperclip v-if="task.attachments.length" :size="14" class="text-gray-400" />
        <MessageCircle v-if="task.comments.length" :size="14" class="text-gray-400" />
        <span v-if="task.comments.length" class="text-xs text-gray-500">
          {{ task.comments.length }}
        </span>
      </div>
      <div class="priority-badge" :class="priorityClass">
        {{ priorityLabel }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Calendar, User, Trash2, CheckSquare, Paperclip, MessageCircle } from 'lucide-vue-next';
import type { Task } from './types';
import { formatDate, isOverdue } from './utils';

const props = defineProps<{
  task: Task;
}>();

const emit = defineEmits<{
  delete: [id: string];
  open: [task: Task];
  dragStart: [task: Task];
}>();

const isTaskOverdue = computed(() => 
  isOverdue(props.task.dueDate) && props.task.status !== 'completed'
);

const priorityClass = computed(() => `priority-${props.task.priority}`);

const priorityLabel = computed(() => ({
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急'
}[props.task.priority]));

const completedSubtasks = computed(() => 
  props.task.subtasks.filter(st => st.completed).length
);

const subtaskProgress = computed(() => 
  props.task.subtasks.length ? (completedSubtasks.value / props.task.subtasks.length) * 100 : 0
);

const handleDragStart = (e: DragEvent) => {
  emit('dragStart', props.task);
  e.dataTransfer!.effectAllowed = 'move';
};
</script>

<style scoped>
.task-card {
  @apply bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-all cursor-pointer border-l-4;
}

.priority-low { @apply border-gray-300; }
.priority-medium { @apply border-blue-400; }
.priority-high { @apply border-orange-400; }
.priority-urgent { @apply border-red-500; }

.overdue {
  @apply bg-red-50 border-red-400;
}

.priority-badge {
  @apply px-2 py-0.5 rounded-full text-xs font-medium;
}

.priority-badge.priority-low { @apply bg-gray-100 text-gray-600; }
.priority-badge.priority-medium { @apply bg-blue-100 text-blue-700; }
.priority-badge.priority-high { @apply bg-orange-100 text-orange-700; }
.priority-badge.priority-urgent { @apply bg-red-100 text-red-700; }
</style>
