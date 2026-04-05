import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'
import { extractJSON } from '@/lib/sceneParser'
import type { SensorReading } from '@/lib/types'

// Rate limit: simple in-memory store (resets on cold start)
const requestCounts = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT = 30 // requests per minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = requestCounts.get(ip)
  if (!entry || now > entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + 60_000 })
    return true
  }
  if (entry.count >= RATE_LIMIT) return false
  entry.count++
  return true
}

function getApiKey(): string {
  const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY
  if (!key || key === 'your_gemini_api_key_here') {
    throw new Error('Gemini API key not configured')
  }
  return key
}

function formatSensorData(reading: SensorReading | null): string {
  if (!reading) return 'No sensor data available.'
  return [
    `- Soil Moisture: ${reading.soil_moisture ?? 'N/A'}%`,
    `- Water Tank Level: ${reading.water_level ?? 'N/A'}%`,
    `- Light: ${reading.light_percentage ?? 'N/A'}%`,
    `- Temperature: ${reading.temperature != null ? reading.temperature.toFixed(1) : 'N/A'}°C`,
    `- Humidity: ${reading.humidity != null ? reading.humidity.toFixed(1) : 'N/A'}%`,
    `- Sprinkler: ${reading.sprinkler_status ? 'ON' : 'OFF'}`,
  ].join('\n')
}

async function handleAnalyze(ai: GoogleGenAI, reading: SensorReading) {
  const prompt = `You are an expert agricultural AI assistant for a smart irrigation system.
Analyze the following real-time sensor data and provide actionable advice.

Current Sensor Data:
${formatSensorData(reading)}

Respond ONLY with valid JSON (no markdown, no extra text):
{
  "health_score": <0-100>,
  "status": "<critical|warning|good|excellent>",
  "advice": "<Short actionable advice under 100 chars>",
  "details": "<Detailed explanation under 300 chars>",
  "alerts": ["<array of any urgent alerts>"]
}`

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-lite',
    contents: prompt,
  })
  const text = response.text
  if (!text) throw new Error('Empty response from Gemini')
  const parsed = extractJSON(text)
  if (!parsed) throw new Error('Invalid JSON from Gemini')
  return parsed
}

async function handlePredict(
  ai: GoogleGenAI,
  history: SensorReading[],
  current: SensorReading
) {
  // Only send relevant fields to save tokens
  const historySlim = history.slice(-20).map((r) => ({
    t: r.created_at,
    sm: r.soil_moisture,
    wl: r.water_level,
    temp: r.temperature,
  }))

  const prompt = `You are a predictive irrigation AI. Analyze sensor history trends and predict watering needs.

Sensor History (last readings): ${JSON.stringify(historySlim)}
Current Reading: ${formatSensorData(current)}

Respond ONLY with valid JSON (no markdown, no extra text):
{
  "prediction": "<Next watering needed in approximately X hours>",
  "confidence": <0-100>,
  "trend": "<drying_fast|drying_slow|stable|moistening>",
  "recommendation": "<Actionable recommendation under 200 chars>"
}`

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-lite',
    contents: prompt,
  })
  const text = response.text
  if (!text) throw new Error('Empty response from Gemini')
  const parsed = extractJSON(text)
  if (!parsed) throw new Error('Invalid JSON from Gemini')
  return parsed
}

async function handleChat(
  ai: GoogleGenAI,
  message: string,
  reading: SensorReading | null
) {
  const prompt = `You are a friendly, expert AI irrigation assistant for a smart farm dashboard.
Answer concisely and helpfully in 1-3 sentences. Use emoji where appropriate.

Current sensor data:
${formatSensorData(reading)}

User message: "${message}"`

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-lite',
    contents: prompt,
  })
  const text = response.text
  if (!text) throw new Error('Empty response from Gemini')
  return text.trim()
}

export async function POST(req: NextRequest) {
  // Rate limiting by IP
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1'
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { type } = body
  if (!type || typeof type !== 'string') {
    return NextResponse.json({ error: 'Missing type field' }, { status: 400 })
  }

  let ai: GoogleGenAI
  try {
    ai = new GoogleGenAI({ apiKey: getApiKey() })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'API key error' },
      { status: 503 }
    )
  }

  try {
    let result: unknown

    switch (type) {
      case 'analyze':
        result = await handleAnalyze(ai, body.reading as SensorReading)
        break
      case 'predict':
        result = await handlePredict(
          ai,
          body.history as SensorReading[],
          body.current as SensorReading
        )
        break
      case 'chat':
        result = await handleChat(ai, body.message as string, body.reading as SensorReading | null)
        break
      default:
        return NextResponse.json({ error: 'Unknown type' }, { status: 400 })
    }

    return NextResponse.json({ result })
  } catch (err) {
    console.error('[Gemini API]', err)
    const message = err instanceof Error ? err.message : 'Gemini API error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
