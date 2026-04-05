export interface SensorReading {
  id: number
  created_at: string
  soil_moisture: number | null
  water_level: number | null
  light_percentage: number | null
  temperature: number | null
  humidity: number | null
  sprinkler_status: boolean | null
}

export interface PlantHealthReport {
  health_score: number
  status: 'critical' | 'warning' | 'good' | 'excellent'
  advice: string
  details: string
  alerts: string[]
}

export interface WateringPrediction {
  prediction: string
  confidence: number
  trend: 'drying_fast' | 'drying_slow' | 'stable' | 'moistening'
  recommendation: string
}

export interface SceneObject {
  type: 'sphere' | 'box' | 'torus' | 'plane' | 'tree' | 'plant' | 'rock'
  position: [number, number, number]
  scale: [number, number, number]
  color: string
  animation: 'float' | 'rotate' | 'pulse' | 'sway' | 'none'
}

export interface SceneLight {
  type: 'ambient' | 'point' | 'spot' | 'directional'
  color: string
  intensity: number
  position: [number, number, number]
}

export interface SceneEnvironment {
  fog: string
  fogDensity: number
  skyColor: string
  weather: 'clear' | 'rain' | 'overcast'
}

export interface AISceneConfig {
  objects: SceneObject[]
  lights: SceneLight[]
  environment: SceneEnvironment
  mood: string
  chatReply: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  sensorData?: Partial<SensorReading>
}

export interface AlertItem {
  id: string
  type: 'critical' | 'warning' | 'info'
  message: string
  sensor: string
  value: number
  timestamp: Date
}

export type TimeRange = '1h' | '6h' | '24h' | '7d' | '30d'
