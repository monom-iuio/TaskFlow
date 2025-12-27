<template>
  <div id="app" :class="themeClass">
    <header class="app-header">
      <div class="container mx-auto px-6 py-4 flex justify-between items-center">
        <div class="flex items-center gap-3">
          <div class="logo">
            <Layers :size="32" class="text-blue-500" />
          </div>
          <div>
            <h1 class="text-2xl font-bold text-gray-800">TaskFlow</h1>
            <p class="text-sm text-gray-500">智能任务流管理</p>
          </div>
        </div>

        <nav class="flex items-center gap-4">
          <button 
            v-for="view in views" 
            :key="view.value"
            @click="store.setView(view.value)"
            class="nav-btn"
            :class="{ active: store.currentView === view.value }"
          >
            <component :is="view.icon" :size="20" />
            <span>{{ view.label }}</span>
          </button>

          <button @click="toggleTheme" class="nav-btn">
            <component :is="themeIcon" :size="20" />
          </button>
        </nav>
      </div>
    </header>

    <main class="app-main">
      <TaskBoard v-if="store.currentView === 'board'" />
      <div v-else class="coming-soon">
        <LayoutList :size="64" class="text-gray-300 mb-4" />
        <h2 class="text-2xl font-bold text-gray-600 mb-2">{{ viewTitle }} 视图</h2>
        <p class="text-gray-500">即将推出...</p>
      </div>
    </main>

    <footer class="app-footer">
      <div class="container mx-auto px-6 py-4 text-center text-sm text-gray-500">
        <p>TaskFlow © 2025 | 现代化任务管理系统</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { Layers, LayoutGrid, LayoutList, Calendar as CalendarIcon, Sun, Moon } from 'lucide-vue-next';
import TaskBoard from './TaskBoard.vue';
import { useTaskStore } from './store';

const store = useTaskStore();

const views = [
  { value: 'board', label: '看板', icon: LayoutGrid },
  { value: 'list', label: '列表', icon: LayoutList },
  { value: 'calendar', label: '日历', icon: CalendarIcon },
];

const themeClass = computed(() => ({
  'theme-light': store.theme === 'light',
  'theme-dark': store.theme === 'dark',
}));

const themeIcon = computed(() => store.theme === 'dark' ? Sun : Moon);

const viewTitle = computed(() => {
  return views.find(v => v.value === store.currentView)?.label || '';
});

const toggleTheme = () => {
  store.setTheme(store.theme === 'light' ? 'dark' : 'light');
};

onMounted(() => {
  store.loadFromStorage();
});
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

.app-header {
  @apply bg-white shadow-sm;
}

.nav-btn {
  @apply flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors;
}

.nav-btn.active {
  @apply bg-blue-500 text-white;
}

.app-main {
  @apply min-h-screen py-8;
}

.coming-soon {
  @apply flex flex-col items-center justify-center h-96;
}

.app-footer {
  @apply bg-white border-t;
}
</style>
