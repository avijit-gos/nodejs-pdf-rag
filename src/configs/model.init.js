/** @format */

import { ChatGroq } from "@langchain/groq";
import {
  GROQ_API_KEY,
  PRIMARY_GROQ_LLM_MODEL,
  SECONDARY_GROQ_LLM_MODEL,
} from "../constants/constants.js";

export const initModel = async () => {
  try {
    const primaryModel = new ChatGroq({
      apiKey: GROQ_API_KEY,
      model: PRIMARY_GROQ_LLM_MODEL,
      temperature: 0.5,
    });
    const secondaryModel = new ChatGroq({
      apiKey: GROQ_API_KEY,
      model: SECONDARY_GROQ_LLM_MODEL,
      temperature: 0.5,
    });

    const modelWithFallback = primaryModel.withFallbacks({
      fallbacks: [secondaryModel],
    });
    return modelWithFallback;
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
