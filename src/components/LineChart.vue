<template>
  <div
    ref="chartRef"
    class="line-chart"
    :class="{ 'fade-in': isVisible }"
  ></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useDataStore } from '@/stores/dataStore'
import { DATE_LABELS } from '@/utils/dataGenerator'

const chartRef = ref<HTMLElement | null>(null)
const chartInstance = ref<echarts.ECharts | null>(null)
const isVisible = ref(false)

const store = useDataStore()

function initChart() {
  if (!chartRef.value) return
  
  chartInstance.value = echarts.init(chartRef.value)
  
  chartInstance.value.on('click', (params: echarts.ECElementEvent) => {
    if (params.componentType === 'series' && params.seriesType === 'line') {
      const dataIndex = params.dataIndex as number
      store.selectPoint(dataIndex)
    }
  })
  
  updateChart()
  
  nextTick(() => {
    isVisible.value = true
  })
}

function updateChart() {
  if (!chartInstance.value) return
  
  const visibleSeries = store.categorySeries.filter(series => 
    store.isSeriesVisible(series.name)
  )
  
  const selectedPointMarkLine: echarts.SeriesOption['markLine'] = 
    store.selectedPointIndex !== null
      ? {
          silent: true,
          symbol: ['none', 'none'],
          label: {
            show: false
          },
          lineStyle: {
            type: 'dashed',
            color: '#5470c6',
            width: 2
          },
          animation: true,
          animationDuration: 300,
          data: [
            {
              xAxis: store.selectedPointIndex
            }
          ]
        }
      : undefined
  
  const series: echarts.SeriesOption[] = visibleSeries.map((series, seriesIndex) => {
    const isCategorySelected = store.selectedCategory === series.name
    
    const lineStyle = {
      width: isCategorySelected ? 4 : 3,
      color: series.color,
      opacity: isCategorySelected ? 1 : 0.7
    }
    
    const itemStyle = {
      color: series.color,
      borderWidth: 2,
      borderColor: '#fff'
    }
    
    const result: echarts.SeriesOption = {
      name: series.name,
      type: 'line',
      data: series.data,
      smooth: true,
      symbol: 'circle',
      symbolSize: (dataIndex: number) => {
        const isSelectedPoint = store.selectedPointIndex === dataIndex
        return isSelectedPoint && isCategorySelected ? 14 : (isCategorySelected ? 10 : 8)
      },
      emphasis: {
        itemStyle: {
          borderWidth: 4
        }
      },
      lineStyle,
      itemStyle
    }
    
    if (seriesIndex === 0 && selectedPointMarkLine) {
      result.markLine = selectedPointMarkLine
    }
    
    return result
  })
  
  const option: echarts.EChartsOption = {
    title: {
      text: '销售趋势',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'axis',
      triggerOn: 'mousemove',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#ddd',
      borderWidth: 1,
      textStyle: {
        color: '#333'
      },
      axisPointer: {
        type: 'line',
        lineStyle: {
          type: 'dashed',
          color: '#999',
          width: 1
        }
      },
      formatter: (params: any) => {
        const dateIndex = params[0].dataIndex
        const point = store.trendData[dateIndex]
        let result = `<div style="font-weight: 600; margin-bottom: 8px; color: #333;">${point?.date || '数据'}</div>`
        params.forEach((param: any) => {
          result += `<div style="display: flex; align-items: center; margin: 4px 0;">
            <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 8px; background: ${param.color};"></span>
            <span style="margin-right: 12px;">${param.seriesName}:</span>
            <span style="font-weight: 600;">${param.value}</span>
          </div>`
        })
        if (point) {
          result += `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px dashed #ddd; font-size: 12px; color: #666;">总计: ${point.total}</div>`
        }
        return result
      }
    },
    legend: {
      data: visibleSeries.map(s => s.name),
      top: 40,
      left: 'center',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {
        fontSize: 12,
        color: '#666'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: 80,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: DATE_LABELS,
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      axisLabel: {
        color: '#666',
        fontSize: 11
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      splitLine: {
        lineStyle: {
          color: '#f0f0f0',
          type: 'dashed'
        }
      },
      axisLabel: {
        color: '#666',
        fontSize: 11
      }
    },
    series,
    animationDuration: 1000,
    animationEasing: 'cubicOut'
  }
  
  chartInstance.value.setOption(option, true)
  
  chartInstance.value.dispatchAction({
    type: 'downplay',
    seriesIndex: visibleSeries.map((_, i) => i)
  })
  
  if (store.selectedCategory !== null) {
    const selectedSeriesIndex = visibleSeries.findIndex(s => s.name === store.selectedCategory)
    if (selectedSeriesIndex >= 0) {
      chartInstance.value.dispatchAction({
        type: 'highlight',
        seriesIndex: selectedSeriesIndex
      })
    }
  }
}

function handleResize() {
  chartInstance.value?.resize()
}

onMounted(() => {
  store.initializeData()
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  chartInstance.value?.dispose()
  window.removeEventListener('resize', handleResize)
})

watch(
  () => [store.trendData, store.selectedPointIndex, store.selectedCategory, store.visibleSeries],
  () => {
    updateChart()
  },
  { deep: true }
)
</script>

<style scoped>
.line-chart {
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
