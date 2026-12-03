/** @format */

import "dotenv/config";

export const GROQ_API_KEY = process.env.GROQ_API_KEY;
export const GROQ_LLM_MODEL = process.env.GROQ_LLM_MODEL;
export const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
export const PINECONE_INDEX_NAME = process.env.PINECONE_INDEX_NAME;
export const PINECONE_EMBEDEDDING_MODEL =
  process.env.PINECONE_EMBEDEDDING_MODEL;

export const EXIT_COMMANDS = ["clear", "exit"];
