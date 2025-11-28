/**
 * Gemini Client - Provides access to Google's Generative AI models
 *
 * This module initializes and manages the connection to Google's Gemini API.
 */

import { GoogleGenAI } from '@google/genai'
import { logger } from './utils/logger.js'
import { initModelRegistry, getModelRegistry } from './model-registry.js'

// Global clients
let genAI: GoogleGenAI
let proModelName: string
let flashModelName: string

/**
 * Initialize the Gemini client with dynamically discovered models
 */
export async function initGeminiClient(): Promise<void> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required')
  }

  try {
    // Initialize the API client
    genAI = new GoogleGenAI({ apiKey })

    // Discover available models from google api
    const registry = await initModelRegistry(apiKey)
    proModelName = registry.pro
    flashModelName = registry.flash

    // Test connection with timeout and retry
    let connected = false
    let attempts = 0
    const maxAttempts = 3

    while (!connected && attempts < maxAttempts) {
      try {
        attempts++
        logger.info(
          `connecting to gemini api (attempt ${attempts}/${maxAttempts})...`
        )

        // Set up a timeout for the connection test
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('connection timeout')), 10000)
        })

        // Test connection
        const connectionPromise = genAI.models.generateContent({
          model: proModelName,
          contents: 'test connection',
        })
        const result = await Promise.race([connectionPromise, timeoutPromise])

        if (!result) {
          throw new Error('failed to connect to gemini api: empty response')
        }

        connected = true
        logger.info(`successfully connected to gemini api`)
        logger.info(`pro model: ${proModelName}`)
        logger.info(`flash model: ${flashModelName}`)
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error)
        logger.warn(`connection attempt ${attempts} failed: ${errorMessage}`)

        if (attempts >= maxAttempts) {
          throw new Error(
            `failed to connect to gemini api after ${maxAttempts} attempts: ${errorMessage}`
          )
        }

        // Wait before retry
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }
    }
  } catch (error) {
    logger.error('failed to initialize gemini client:', error)
    throw error
  }
}

/**
 * Generate content using the Gemini Pro model
 */
export async function generateWithGeminiPro(prompt: string): Promise<string> {
  try {
    logger.prompt(prompt)

    const response = await genAI.models.generateContent({
      model: proModelName,
      contents: prompt,
    })

    const responseText = response.text || ''
    logger.response(responseText)
    return responseText
  } catch (error) {
    logger.error('Error generating content with Gemini Pro:', error)
    throw error
  }
}

/**
 * Generate content using the Gemini Flash model
 */
export async function generateWithGeminiFlash(prompt: string): Promise<string> {
  try {
    logger.prompt(prompt)

    const response = await genAI.models.generateContent({
      model: flashModelName,
      contents: prompt,
    })

    const responseText = response.text || ''
    logger.response(responseText)
    return responseText
  } catch (error) {
    logger.error('Error generating content with Gemini Flash:', error)
    throw error
  }
}

/**
 * Generate content with a structured chat history
 */
export async function generateWithChat(
  messages: { role: 'user' | 'model'; content: string }[],
  useProModel = true
): Promise<string> {
  try {
    const model = useProModel ? proModelName : flashModelName

    // Format messages for the Gemini API
    const formattedContents = messages.map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }))

    logger.debug(
      'starting chat with messages:',
      JSON.stringify(messages, null, 2)
    )

    // Handle the conversation based on the last message
    const lastMessage = messages[messages.length - 1]
    if (lastMessage.role === 'user') {
      logger.prompt(lastMessage.content)

      // Generate content with the conversation history
      const response = await genAI.models.generateContent({
        model: model,
        contents: formattedContents,
      })

      const responseText = response.text || ''
      logger.response(responseText)
      return responseText
    } else {
      // If the last message is from the model, we don't need to send anything
      return lastMessage.content
    }
  } catch (error) {
    logger.error('error generating content with chat:', error)
    throw error
  }
}

/**
 * generate content using a specific model by name
 */
export async function generateWithModel(prompt: string, modelName: string): Promise<string> {
  try {
    logger.prompt(prompt)

    // normalise model name - add models/ prefix if not present
    const normalizedModel = modelName.startsWith('models/')
      ? modelName
      : `models/${modelName}`

    logger.debug(`using model: ${normalizedModel}`)

    const response = await genAI.models.generateContent({
      model: normalizedModel,
      contents: prompt,
    })

    const responseText = response.text || ''
    logger.response(responseText)
    return responseText
  } catch (error) {
    logger.error(`error generating content with model ${modelName}:`, error)
    throw error
  }
}
