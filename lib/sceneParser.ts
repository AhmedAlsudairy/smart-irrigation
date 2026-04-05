import type { AISceneConfig, SceneObject, SceneLight, SceneEnvironment } from './types'

const defaultEnvironment: SceneEnvironment = {
  fog: '#1a1a2e',
  fogDensity: 0.02,
  skyColor: '#0a0a2e',
  weather: 'clear',
}

const defaultLights: SceneLight[] = [
  { type: 'ambient', color: '#ffffff', intensity: 0.4, position: [0, 0, 0] },
  { type: 'directional', color: '#ffd700', intensity: 1.2, position: [10, 20, 10] },
]

export function parseSceneConfig(raw: unknown): AISceneConfig {
  if (!raw || typeof raw !== 'object') {
    return getDefaultScene()
  }

  const obj = raw as Record<string, unknown>

  const objects: SceneObject[] = Array.isArray(obj.objects)
    ? (obj.objects as Record<string, unknown>[])
        .filter((o) => isValidObject(o))
        .map((o) => ({
          type: (o.type as SceneObject['type']) || 'sphere',
          position: parseVec3(o.position) || [0, 0, 0],
          scale: parseVec3(o.scale) || [1, 1, 1],
          color: typeof o.color === 'string' ? o.color : '#22c55e',
          animation: (o.animation as SceneObject['animation']) || 'none',
        }))
    : []

  const lights: SceneLight[] = Array.isArray(obj.lights)
    ? (obj.lights as Record<string, unknown>[])
        .filter((l) => l && typeof l === 'object')
        .map((l) => ({
          type: (l.type as SceneLight['type']) || 'ambient',
          color: typeof l.color === 'string' ? l.color : '#ffffff',
          intensity: typeof l.intensity === 'number' ? Math.min(Math.max(l.intensity, 0), 5) : 1,
          position: parseVec3(l.position) || [0, 10, 0],
        }))
    : defaultLights

  const envRaw = obj.environment as Record<string, unknown> | undefined
  const environment: SceneEnvironment = {
    fog: typeof envRaw?.fog === 'string' ? envRaw.fog : defaultEnvironment.fog,
    fogDensity:
      typeof envRaw?.fogDensity === 'number'
        ? Math.min(Math.max(envRaw.fogDensity, 0), 1)
        : defaultEnvironment.fogDensity,
    skyColor: typeof envRaw?.skyColor === 'string' ? envRaw.skyColor : defaultEnvironment.skyColor,
    weather: (['clear', 'rain', 'overcast'].includes(envRaw?.weather as string)
      ? envRaw?.weather
      : 'clear') as SceneEnvironment['weather'],
  }

  return {
    objects,
    lights: lights.length ? lights : defaultLights,
    environment,
    mood: typeof obj.mood === 'string' ? obj.mood : 'neutral',
    chatReply: typeof obj.chatReply === 'string' ? obj.chatReply : 'Scene generated!',
  }
}

function isValidObject(o: unknown): o is Record<string, unknown> {
  return o !== null && typeof o === 'object'
}

function parseVec3(val: unknown): [number, number, number] | null {
  if (!Array.isArray(val) || val.length < 3) return null
  const [x, y, z] = val
  if (typeof x !== 'number' || typeof y !== 'number' || typeof z !== 'number') return null
  return [x, y, z]
}

export function getDefaultScene(): AISceneConfig {
  return {
    objects: [
      { type: 'sphere', position: [0, 1, 0], scale: [1, 1, 1], color: '#22c55e', animation: 'float' },
      { type: 'box', position: [-3, 0.5, -2], scale: [1, 1, 1], color: '#3b82f6', animation: 'none' },
      { type: 'torus', position: [3, 1.5, -1], scale: [0.8, 0.8, 0.8], color: '#00f5ff', animation: 'rotate' },
    ],
    lights: defaultLights,
    environment: defaultEnvironment,
    mood: 'default',
    chatReply: 'Here is your default 3D scene!',
  }
}

export function extractJSON(text: string): unknown {
  // Try direct parse first
  try {
    return JSON.parse(text)
  } catch {}

  // Try to find JSON block wrapped in markdown
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (match) {
    try {
      return JSON.parse(match[1])
    } catch {}
  }

  // Try to find a raw JSON object in the text
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start !== -1 && end !== -1 && end > start) {
    try {
      return JSON.parse(text.slice(start, end + 1))
    } catch {}
  }

  return null
}
