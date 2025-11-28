/**
 * Query Tool - Send direct queries to Gemini models
 *
 * This tool allows sending prompts directly to Gemini and receiving responses.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { generateWithGeminiPro, generateWithGeminiFlash, generateWithModel } from "../gemini-client.js";

/**
 * Register query tools with the MCP server
 */
export function registerQueryTool(server: McpServer): void {
  // Standard query tool with flexible model selection
  server.tool(
    "gemini-query",
    {
      prompt: z.string().describe("the prompt to send to gemini"),
      model: z.enum(["pro", "flash"]).optional().describe("the gemini model type to use (pro or flash). defaults to pro"),
      modelName: z.string().optional().describe("specific model name to use (e.g. 'gemini-2.5-pro', 'models/gemini-3-pro-preview'). overrides the model parameter if provided")
    },
    async ({ prompt, model, modelName }) => {
      const selectedModel = model || "pro";
      console.log(`querying gemini ${modelName || selectedModel} model with prompt: ${prompt.substring(0, 100)}...`);

      try {
        let response: string;

        if (modelName) {
          // use specific model name if provided
          response = await generateWithModel(prompt, modelName);
        } else {
          // use pro/flash selection
          response = selectedModel === "pro"
            ? await generateWithGeminiPro(prompt)
            : await generateWithGeminiFlash(prompt);
        }

        // check for empty response to avoid potential mcp errors
        if (!response || response.trim() === "") {
          return {
            content: [{
              type: "text",
              text: "error: received empty response from gemini api"
            }],
            isError: true
          };
        }

        return {
          content: [{
            type: "text",
            text: response
          }]
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`error querying gemini: ${errorMessage}`);

        return {
          content: [{
            type: "text",
            text: `error: ${errorMessage}`
          }],
          isError: true
        };
      }
    }
  );
}