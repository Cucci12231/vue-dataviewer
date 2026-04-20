export interface CategoryData {
  name: string
  value: number
  color: string
}

export interface TrendDataPoint {
  date: string
  categories: CategoryData[]
  total: number
}

export const CATEGORIES = [
  { name: '产品A', color: '#5470c6' },
  { name: '产品B', color: '#91cc75' },
  { name: '产品C', color: '#fac858' },
  { name: '产品D', color: '#ee6666' }
]

export const DATE_LABELS = [
  '1月', '2月', '3月', '4月', '5月', '6月',
  '7月', '8月', '9月', '10月', '11月', '12月'
]

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function generateMockData(): TrendDataPoint[] {
  const data: TrendDataPoint[] = []
  
  for (let i = 0; i < DATE_LABELS.length; i++) {
    const categories: CategoryData[] = CATEGORIES.map(cat => ({
      name: cat.name,
      value: randomInt(100, 500),
      color: cat.color
    }))
    
    const total = categories.reduce((sum, cat) => sum + cat.value, 0)
    
    data.push({
      date: DATE_LABELS[i],
      categories,
      total
    })
  }
  
  return data
}

export function getCategorySeries(data: TrendDataPoint[]): { name: string; data: number[]; color: string }[] {
  return CATEGORIES.map(cat => ({
    name: cat.name,
    data: data.map(point => {
      const catData = point.categories.find(c => c.name === cat.name)
      return catData?.value || 0
    }),
    color: cat.color
  }))
}

export function getPieDataForPoint(point: TrendDataPoint): CategoryData[] {
  return [...point.categories]
}
