import type {
  SensorReading,
  PlantHealthReport,
  WateringPrediction,
} from './types'

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY

// Client-safe: calls our own API proxy, never exposes Gemini key
export async function analyzeIrrigation(
  reading: SensorReading
): Promise<PlantHealthReport | null> {
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'analyze', reading }),
    })
    if (!res.ok) return null
    const json = await res.json()
    return json.result as PlantHealthReport
  } catch {
    return null
  }
}

export async function predictWatering(
  history: SensorReading[],
  current: SensorReading
): Promise<WateringPrediction | null> {
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'predict', history, current }),
    })
    if (!res.ok) return null
    const json = await res.json()
    return json.result as WateringPrediction
  } catch {
    return null
  }
}

export async function chatWithAI(
  message: string,
  reading: SensorReading | null
): Promise<string> {
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'chat', message, reading }),
    })
    if (!res.ok) return 'I could not process your request. Please try again.'
    const json = await res.json()
    return json.result as string
  } catch {
    return 'Connection error. Please check your API key settings.'
  }
}
