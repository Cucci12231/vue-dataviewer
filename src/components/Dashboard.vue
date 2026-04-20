<template>
  <div class="dashboard">
    <header class="dashboard-header">
      <h1 class="title">数据可视化面板</h1>
      <div class="header-actions">
        <div class="legend-controls">
          <span class="legend-label">图例:</span>
          <div 
            v-for="category in categories" 
            :key="category.name"
            class="legend-item"
            :class="{ 
              'active': store.isSeriesVisible(category.name),
              'inactive': !store.isSeriesVisible(category.name),
              'highlighted': store.selectedCategory === category.name
            }"
            @click="toggleLegend(category.name)"
          >
            <span 
              class="legend-color" 
              :style="{ backgroundColor: category.color }"
            ></span>
            <span class="legend-text">{{ category.name }}</span>
          </div>
        </div>
        <button 
          class="refresh-btn" 
          :class="{ 'loading': store.isLoading }"
          @click="handleRefresh"
          :disabled="store.isLoading"
        >
          <svg v-if="!store.isLoading" class="refresh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M23 4v6h-6" />
            <path d="M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          <svg v-else class="refresh-icon spinning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          <span>{{ store.isLoading ? '刷新中...' : '刷新数据' }}</span>
        </button>
      </div>
    </header>
    
    <main class="dashboard-content">
      <div class="chart-container line-container">
        <div class="chart-wrapper">
          <LineChart />
        </div>
        <div class="chart-info" v-if="store.selectedPointIndex !== null">
          <span class="info-label">选中:</span>
          <span class="info-value">{{ selectedPointDate }}</span>
          <button class="clear-btn" @click="clearPointSelection">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>
      
      <div class="chart-container pie-container">
        <div class="chart-wrapper">
          <PieChart />
        </div>
        <div class="chart-info" v-if="store.selectedCategory !== null">
          <span class="info-label">高亮:</span>
          <span class="info-value" :style="{ color: selectedCategoryColor }">{{ store.selectedCategory }}</span>
          <button class="clear-btn" @click="clearCategorySelection">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </main>
    
    <div class="interaction-hint">
      <p>💡 交互提示: 点击折线图数据点可同步饼图 | 点击饼图块可高亮折线图对应分类 | 点击图例可切换显示</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import LineChart from './LineChart.vue'
import PieChart from './PieChart.vue'
import { useDataStore } from '@/stores/dataStore'
import { CATEGORIES } from '@/utils/dataGenerator'

const store = useDataStore()

const categories = CATEGORIES

const selectedPointDate = computed(() => {
  if (store.selectedPointIndex !== null && store.trendData[store.selectedPointIndex]) {
    return store.trendData[store.selectedPointIndex].date
  }
  return ''
})

const selectedCategoryColor = computed(() => {
  if (store.selectedCategory !== null) {
    const cat = CATEGORIES.find(c => c.name === store.selectedCategory)
    return cat?.color || '#333'
  }
  return '#333'
})

function toggleLegend(categoryName: string) {
  store.toggleSeries(categoryName)
}

function handleRefresh() {
  store.refreshData()
}

function clearPointSelection() {
  store.selectPoint(-1)
}

function clearCategorySelection() {
  if (store.selectedCategory !== null) {
    store.selectCategory(store.selectedCategory)
  }
}
</script>

<style scoped>
.dashboard {
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
  padding: 20px;
  box-sizing: border-box;
}

.dashboard-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #2c3e50;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
}

.legend-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.legend-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid #e0e0e0;
}

.legend-item:hover {
  background: rgba(255, 255, 255, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

.legend-item.active {
  opacity: 1;
}

.legend-item.inactive {
  opacity: 0.4;
}

.legend-item.inactive:hover {
  opacity: 0.6;
}

.legend-item.highlighted {
  background: rgba(84, 112, 198, 0.1);
  border-color: #5470c6;
  box-shadow: 0 0 0 2px rgba(84, 112, 198, 0.2);
}

.legend-color {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  transition: transform 0.2s ease;
}

.legend-item:hover .legend-color {
  transform: scale(1.2);
}

.legend-text {
  font-size: 13px;
  font-weight: 500;
  color: #444;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: linear-gradient(135deg, #5470c6 0%, #405a9e 100%);
  color: white;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(84, 112, 198, 0.3);
}

.refresh-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(84, 112, 198, 0.4);
}

.refresh-btn:active:not(:disabled) {
  transform: translateY(0);
}

.refresh-btn:disabled {
  cursor: not-allowed;
  opacity: 0.8;
}

.refresh-icon {
  width: 18px;
  height: 18px;
}

.refresh-icon.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.dashboard-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 20px;
}

.chart-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}

.chart-container:hover {
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
}

.chart-wrapper {
  width: 100%;
  height: 400px;
  padding: 16px;
  box-sizing: border-box;
}

.chart-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: linear-gradient(90deg, rgba(84, 112, 198, 0.05) 0%, transparent 100%);
  border-top: 1px solid #f0f0f0;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.info-label {
  font-size: 13px;
  color: #888;
}

.info-value {
  font-size: 14px;
  font-weight: 600;
  color: #5470c6;
}

.clear-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  color: #aaa;
  transition: all 0.2s ease;
  margin-left: auto;
}

.clear-btn:hover {
  background: #f5f5f5;
  color: #666;
}

.clear-btn svg {
  width: 14px;
  height: 14px;
}

.interaction-hint {
  text-align: center;
  padding: 16px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 12px;
  margin-top: 16px;
}

.interaction-hint p {
  margin: 0;
  font-size: 13px;
  color: #666;
  line-height: 1.6;
}

@media (max-width: 1024px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .chart-wrapper {
    height: 350px;
  }
  
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 768px) {
  .dashboard {
    padding: 12px;
  }
  
  .title {
    font-size: 22px;
  }
  
  .legend-controls {
    flex-wrap: wrap;
  }
  
  .header-actions {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .chart-wrapper {
    height: 300px;
  }
  
  .legend-item {
    padding: 4px 10px;
  }
  
  .legend-text {
    font-size: 12px;
  }
}
</style>
