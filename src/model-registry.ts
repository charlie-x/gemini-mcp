/**
 * model registry - dynamically discovers and manages available gemini models
 */

import { GoogleGenAI } from '@google/genai'
import { logger } from './utils/logger.js'

interface ModelInfo {
  name: string
  displayName?: string
  description?: string
  supportedActions?: string[]
  inputTokenLimit?: number
  outputTokenLimit?: number
}

interface ModelRegistry {
  pro: string
  flash: string
  all: ModelInfo[]
}

let registry: ModelRegistry | null = null
let genAI: GoogleGenAI | null = null

/**
 * initialise the model registry by querying available models
 */
export async function initModelRegistry(apiKey: string): Promise<ModelRegistry> {
  if (registry) {
    return registry
  }

  try {
    genAI = new GoogleGenAI({ apiKey })

    logger.info('querying google api for available models...')

    const modelsPager = await genAI.models.list()
    const allModels: ModelInfo[] = []

    // collect all models
    for await (const model of modelsPager) {
      // skip models without a name
      if (!model.name) continue

      allModels.push({
        name: model.name,
        displayName: model.displayName,
        description: model.description,
        supportedActions: model.supportedActions || [],
        inputTokenLimit: model.inputTokenLimit,
        outputTokenLimit: model.outputTokenLimit,
      })
    }

    logger.info(`found ${allModels.length} models from google api`)

    // filter models that support generateContent
    const generativeModels = allModels.filter(
      (m) => m.supportedActions?.includes('generateContent')
    )

    // select pro and flash models using environment variables or auto-detection
    const proModel = selectProModel(generativeModels)
    const flashModel = selectFlashModel(generativeModels)

    logger.info(`selected pro model: ${proModel}`)
    logger.info(`selected flash model: ${flashModel}`)

    registry = {
      pro: proModel,
      flash: flashModel,
      all: allModels,
    }

    return registry
  } catch (error) {
    logger.error('failed to fetch models from google api:', error)
    logger.warn('falling back to hardcoded default models')

    // fallback to hardcoded models
    registry = {
      pro: 'gemini-3-pro-preview',
      flash: 'gemini-2.5-flash',
      all: [],
    }

    return registry
  }
}

/**
 * select the best pro model based on environment variable or heuristics
 */
function selectProModel(models: ModelInfo[]): string {
  // check environment variable first
  if (process.env.GEMINI_PRO_MODEL) {
    const envModel = process.env.GEMINI_PRO_MODEL
    const modelExists = models.some((m) =>
      m.name === envModel || m.name === `models/${envModel}`
    )
    if (modelExists) {
      return envModel.startsWith('models/') ? envModel : `models/${envModel}`
    }
    logger.warn(`specified GEMINI_PRO_MODEL "${envModel}" not found, using auto-selection`)
  }

  // look for gemini-3-pro-preview or stable gemini-2.5-pro
  const preferredNames = [
    'models/gemini-3-pro-preview',
    'models/gemini-2.5-pro',
    'models/gemini-pro-latest',
    'models/gemini-2.0-pro-exp',
  ]

  for (const name of preferredNames) {
    const model = models.find((m) => m.name === name)
    if (model) {
      return model.name
    }
  }

  // fallback: find any model with "pro" in the name and large output tokens
  const proModels = models
    .filter(
      (m) =>
        m.name.includes('pro') &&
        !m.name.includes('exp') &&
        (m.outputTokenLimit || 0) >= 8192
    )
    .sort((a, b) => (b.outputTokenLimit || 0) - (a.outputTokenLimit || 0))

  if (proModels.length > 0) {
    return proModels[0].name
  }

  // ultimate fallback
  return 'models/gemini-2.5-pro'
}

/**
 * select the best flash model based on environment variable or heuristics
 */
function selectFlashModel(models: ModelInfo[]): string {
  // check environment variable first
  if (process.env.GEMINI_FLASH_MODEL) {
    const envModel = process.env.GEMINI_FLASH_MODEL
    const modelExists = models.some((m) =>
      m.name === envModel || m.name === `models/${envModel}`
    )
    if (modelExists) {
      return envModel.startsWith('models/') ? envModel : `models/${envModel}`
    }
    logger.warn(`specified GEMINI_FLASH_MODEL "${envModel}" not found, using auto-selection`)
  }

  // look for stable gemini-2.5-flash or gemini-flash-latest
  const preferredNames = [
    'models/gemini-2.5-flash',
    'models/gemini-flash-latest',
    'models/gemini-2.0-flash',
  ]

  for (const name of preferredNames) {
    const model = models.find((m) => m.name === name)
    if (model) {
      return model.name
    }
  }

  // fallback: find any model with "flash" in the name
  const flashModels = models
    .filter(
      (m) =>
        m.name.includes('flash') &&
        !m.name.includes('preview') &&
        !m.name.includes('exp')
    )
    .sort((a, b) => (b.outputTokenLimit || 0) - (a.outputTokenLimit || 0))

  if (flashModels.length > 0) {
    return flashModels[0].name
  }

  // ultimate fallback
  return 'models/gemini-2.5-flash'
}

/**
 * get the current model registry
 */
export function getModelRegistry(): ModelRegistry {
  if (!registry) {
    throw new Error('model registry not initialised. call initModelRegistry first.')
  }
  return registry
}

/**
 * get all models that support a specific action
 */
export function getModelsByAction(action: string): ModelInfo[] {
  if (!registry) {
    throw new Error('model registry not initialised')
  }
  return registry.all.filter((m) => m.supportedActions?.includes(action))
}

/**
 * find a model by name (supports partial matching)
 */
export function findModel(name: string): ModelInfo | undefined {
  if (!registry) {
    throw new Error('model registry not initialised')
  }

  // try exact match first
  let model = registry.all.find((m) => m.name === name)
  if (model) return model

  // try with models/ prefix
  model = registry.all.find((m) => m.name === `models/${name}`)
  if (model) return model

  // try partial match
  return registry.all.find((m) => m.name.includes(name))
}
