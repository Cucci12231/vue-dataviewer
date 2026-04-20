import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { TrendDataPoint, CategoryData } from '@/utils/dataGenerator'
import { generateMockData, getCategorySeries, getPieDataForPoint, CATEGORIES } from '@/utils/dataGenerator'

export const useDataStore = defineStore('data', () => {
  const trendData = ref<TrendDataPoint[]>([])
  const selectedPointIndex = ref<number | null>(null)
  const selectedCategory = ref<string | null>(null)
  const visibleSeries = ref<string[]>(CATEGORIES.map(c => c.name))
  const isLoading = ref(false)

  const pieData = computed((): CategoryData[] => {
    if (selectedPointIndex.value !== null && trendData.value[selectedPointIndex.value]) {
      return getPieDataForPoint(trendData.value[selectedPointIndex.value])
    }
    if (trendData.value.length > 0) {
      return getPieDataForPoint(trendData.value[trendData.value.length - 1])
    }
    return []
  })

  const categorySeries = computed(() => {
    return getCategorySeries(trendData.value)
  })

  function initializeData() {
    trendData.value = generateMockData()
  }

  async function refreshData() {
    isLoading.value = true
    selectedPointIndex.value = null
    selectedCategory.value = null
    
    await new Promise(resolve => setTimeout(resolve, 800))
    
    trendData.value = generateMockData()
    isLoading.value = false
  }

  function selectPoint(index: number) {
    selectedPointIndex.value = selectedPointIndex.value === index ? null : index
  }

  function selectCategory(categoryName: string) {
    selectedCategory.value = selectedCategory.value === categoryName ? null : categoryName
  }

  function toggleSeries(seriesName: string) {
    const index = visibleSeries.value.indexOf(seriesName)
    if (index > -1) {
      if (visibleSeries.value.length > 1) {
        visibleSeries.value.splice(index, 1)
      }
    } else {
      visibleSeries.value.push(seriesName)
    }
  }

  function isSeriesVisible(seriesName: string): boolean {
    return visibleSeries.value.includes(seriesName)
  }

  return {
    trendData,
    selectedPointIndex,
    selectedCategory,
    visibleSeries,
    isLoading,
    pieData,
    categorySeries,
    initializeData,
    refreshData,
    selectPoint,
    selectCategory,
    toggleSeries,
    isSeriesVisible
  }
})
