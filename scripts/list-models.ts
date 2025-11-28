#!/usr/bin/env tsx
/**
 * list available gemini models using the google genai api
 */

import { GoogleGenAI } from '@google/genai'

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    console.error('error: GEMINI_API_KEY environment variable is required')
    process.exit(1)
  }

  try {
    console.log('fetching available gemini models...\n')

    const genAI = new GoogleGenAI({ apiKey })

    // list all available models using the pager
    const modelsPager = await genAI.models.list()

    console.log('available models:\n')

    let count = 0

    // iterate through all pages
    for await (const model of modelsPager) {
      count++
      console.log(`${count}. ${model.name}`)

      if (model.displayName) {
        console.log(`   display name: ${model.displayName}`)
      }

      if (model.description) {
        console.log(`   description: ${model.description}`)
      }

      if (model.supportedActions && model.supportedActions.length > 0) {
        console.log(`   supported actions: ${model.supportedActions.join(', ')}`)
      }

      if (model.inputTokenLimit) {
        console.log(`   input token limit: ${model.inputTokenLimit.toLocaleString()}`)
      }

      if (model.outputTokenLimit) {
        console.log(`   output token limit: ${model.outputTokenLimit.toLocaleString()}`)
      }

      console.log('')
    }

    console.log(`total models found: ${count}`)

  } catch (error) {
    console.error('failed to list models:', error)
    process.exit(1)
  }
}

listModels()
