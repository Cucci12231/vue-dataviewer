<template>
  <div
    ref="chartRef"
    class="pie-chart"
    :class="{ 'fade-in': isVisible }"
  ></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useDataStore } from '@/stores/dataStore'

const chartRef = ref<HTMLElement | null>(null)
const chartInstance = ref<echarts.ECharts | null>(null)
const isVisible = ref(false)

const store = useDataStore()

function initChart() {
  if (!chartRef.value) return
  
  chartInstance.value = echarts.init(chartRef.value)
  
  chartInstance.value.on('click', (params: echarts.ECElementEvent) => {
    if (params.componentType === 'series' && params.seriesType === 'pie') {
      const categoryName = params.name as string
      store.selectCategory(categoryName)
    }
  })
  
  updateChart()
  
  nextTick(() => {
    isVisible.value = true
  })
}

function updateChart() {
  if (!chartInstance.value) return
  
  const pieData = store.pieData.filter(item => 
    store.isSeriesVisible(item.name)
  )
  
  const total = pieData.reduce((sum, item) => sum + item.value, 0)
  const selectedPoint = store.selectedPointIndex !== null && store.trendData[store.selectedPointIndex]
    ? store.trendData[store.selectedPointIndex]
    : null
  
  const titleText = selectedPoint 
    ? `${selectedPoint.date} 分类占比`
    : '最新分类占比'
  
  const emphasis: echarts.PieSeriesOption['emphasis'] = {
    itemStyle: {
      shadowBlur: 15,
      shadowOffsetX: 0,
      shadowColor: 'rgba(0, 0, 0, 0.3)'
    },
    scale: true,
    scaleSize: 8
  }
  
  const option: echarts.EChartsOption = {
    title: {
      text: titleText,
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#ddd',
      borderWidth: 1,
      textStyle: {
        color: '#333'
      },
      formatter: (params: any) => {
        const percent = total > 0 ? ((params.value / total) * 100).toFixed(1) : 0
        return `<div style="font-weight: 600; margin-bottom: 8px; color: #333;">${params.name}</div>
          <div style="display: flex; align-items: center; margin: 4px 0;">
            <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 8px; background: ${params.color};"></span>
            <span style="margin-right: 12px;">数值:</span>
            <span style="font-weight: 600;">${params.value}</span>
          </div>
          <div style="display: flex; align-items: center; margin: 4px 0;">
            <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 8px; background: ${params.color};"></span>
            <span style="margin-right: 12px;">占比:</span>
            <span style="font-weight: 600;">${percent}%</span>
          </div>`
      }
    },
    legend: {
      type: 'scroll',
      orient: 'vertical',
      right: '5%',
      top: 'middle',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {
        fontSize: 12,
        color: '#666'
      },
      formatter: (name: string) => {
        const item = pieData.find(d => d.name === name)
        if (!item || total === 0) return name
        const percent = ((item.value / total) * 100).toFixed(1)
        return `${name} ${percent}%`
      }
    },
    series: [
      {
        name: '分类占比',
        type: 'pie',
        radius: ['35%', '60%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis,
        labelLine: {
          show: false
        },
        data: pieData.map(item => ({
          value: item.value,
          name: item.name,
          itemStyle: {
            color: item.color
          }
        }))
      }
    ],
    animationDuration: 1000,
    animationEasing: 'cubicOut'
  }
  
  chartInstance.value.setOption(option, true)
  
  if (store.selectedCategory !== null) {
    const selectedIndex = pieData.findIndex(d => d.name === store.selectedCategory)
    if (selectedIndex >= 0) {
      chartInstance.value.dispatchAction({
        type: 'highlight',
        seriesIndex: 0,
        dataIndex: selectedIndex
      })
    }
  }
}

function handleResize() {
  chartInstance.value?.resize()
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  chartInstance.value?.dispose()
  window.removeEventListener('resize', handleResize)
})

watch(
  () => [store.pieData, store.selectedCategory, store.visibleSeries, store.selectedPointIndex],
  () => {
    updateChart()
  },
  { deep: true }
)
</script>

<style scoped>
.pie-chart {
  width: 100%;
  height: 100%;
  min-height: 300px;
  opacity: 0;
}

.fade-in {
  animation: fadeIn 500ms ease-out forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
