# available gemini models

this document lists all available models from google's gemini api as of the last check.

## generation models

### gemini 2.5 series (latest)

- **gemini-2.5-pro** - stable release (june 17th, 2025) of gemini 2.5 pro
  - input: 1,048,576 tokens
  - output: 65,536 tokens
  - actions: generatecontent, counttokens, createcachedcontent, batchgeneratecontent

- **gemini-2.5-flash** - stable version released in june 2025
  - input: 1,048,576 tokens
  - output: 65,536 tokens
  - actions: generatecontent, counttokens, createcachedcontent, batchgeneratecontent

- **gemini-2.5-flash-lite** - stable version released in july 2025
  - input: 1,048,576 tokens
  - output: 65,536 tokens
  - actions: generatecontent, counttokens, createcachedcontent, batchgeneratecontent

### gemini 2.0 series

- **gemini-2.0-flash** - fast and versatile multimodal model
  - input: 1,048,576 tokens
  - output: 8,192 tokens
  - actions: generatecontent, counttokens, createcachedcontent, batchgeneratecontent

- **gemini-2.0-flash-lite** - lighter version of flash
  - input: 1,048,576 tokens
  - output: 8,192 tokens
  - actions: generatecontent, counttokens, createcachedcontent, batchgeneratecontent

### gemini 3 series (preview)

- **gemini-3-pro-preview** - latest preview version
  - input: 1,048,576 tokens
  - output: 65,536 tokens
  - actions: generatecontent, counttokens, createcachedcontent, batchgeneratecontent

### latest aliases

- **gemini-pro-latest** - always points to latest pro release
- **gemini-flash-latest** - always points to latest flash release
- **gemini-flash-lite-latest** - always points to latest flash-lite release

## specialised models

### text-to-speech

- **gemini-2.5-flash-preview-tts** - flash with tts capabilities
  - input: 8,192 tokens
  - output: 16,384 tokens

- **gemini-2.5-pro-preview-tts** - pro with tts capabilities
  - input: 8,192 tokens
  - output: 16,384 tokens

### image generation

- **gemini-2.5-flash-image** - image generation with flash
  - input: 32,768 tokens
  - output: 32,768 tokens

- **gemini-3-pro-image-preview** (nano banana pro) - advanced image generation
  - input: 131,072 tokens
  - output: 32,768 tokens

### live/streaming models

- **gemini-2.5-flash-live-preview** - real-time streaming
  - input: 1,048,576 tokens
  - output: 65,536 tokens
  - actions: bidigeneratecontent, counttokens

- **gemini-2.5-flash-native-audio-latest** - native audio processing
  - input: 131,072 tokens
  - output: 8,192 tokens
  - actions: bidigeneratecontent, counttokens

### computer use

- **gemini-2.5-computer-use-preview-10-2025** - computer interaction capabilities
  - input: 131,072 tokens
  - output: 65,536 tokens

### robotics

- **gemini-robotics-er-1.5-preview** - robotics applications
  - input: 1,048,576 tokens
  - output: 65,536 tokens

## learning models

- **learnlm-2.0-flash-experimental** - specialised for educational content
  - input: 1,048,576 tokens
  - output: 32,768 tokens

## gemma series (open models)

- **gemma-3-27b-it** - largest gemma model
  - input: 131,072 tokens
  - output: 8,192 tokens

- **gemma-3-12b-it** - medium gemma model
  - input: 32,768 tokens
  - output: 8,192 tokens

- **gemma-3-4b-it** - small gemma model
  - input: 32,768 tokens
  - output: 8,192 tokens

- **gemma-3-1b-it** - tiny gemma model
  - input: 32,768 tokens
  - output: 8,192 tokens

## embedding models

- **text-embedding-004** - latest text embedding
  - input: 2,048 tokens
  - output: 1 token

- **gemini-embedding-001** - gemini text embedding
  - input: 2,048 tokens
  - output: 1 token
  - actions: embedcontent, counttokens, asyncbatchembedcontent

- **embedding-001** - basic embedding model
  - input: 2,048 tokens
  - output: 1 token

## image models (vertex ai)

- **imagen-4.0-generate-001** - standard imagen 4
  - input: 480 tokens
  - output: 8,192 tokens

- **imagen-4.0-ultra-generate-001** - ultra quality imagen 4
  - input: 480 tokens
  - output: 8,192 tokens

- **imagen-4.0-fast-generate-001** - fast imagen 4
  - input: 480 tokens
  - output: 8,192 tokens

## video models (vertex ai)

- **veo-3.1-generate-preview** - latest veo 3.1
  - input: 480 tokens
  - output: 8,192 tokens
  - actions: predictlongrunning

- **veo-3.1-fast-generate-preview** - fast veo 3.1
  - input: 480 tokens
  - output: 8,192 tokens

- **veo-3.0-generate-001** - veo 3.0
  - input: 480 tokens
  - output: 8,192 tokens

- **veo-2.0-generate-001** - veo 2.0 (requires billing)
  - input: 480 tokens
  - output: 8,192 tokens

## other models

- **aqa** - attributed question answering
  - input: 7,168 tokens
  - output: 1,024 tokens
  - actions: generateanswer

## recommended models for this mcp server

- **default pro model**: gemini-3-pro-preview (latest)
- **default flash model**: gemini-2.5-flash
- **experimental features**: check preview models for latest capabilities

## notes

- models with "preview" or "exp" in the name are experimental and may change
- vertex ai models (imagen, veo) may require additional billing setup
- token limits are approximate and may vary
- supported actions indicate what operations each model can perform

last updated: 2025-11-27
