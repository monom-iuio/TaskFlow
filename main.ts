import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import './style.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.mount('#app');

console.log('%c TaskFlow 启动成功！', 'color: #3b82f6; font-size: 16px; font-weight: bold;');
