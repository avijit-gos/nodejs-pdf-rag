/** @format */

import { Pinecone } from "@pinecone-database/pinecone";
import { PINECONE_API_KEY } from "../constants/constants.js";

export const initDatabase = async () => {
  try {
    const database = new Pinecone({
      apiKey: PINECONE_API_KEY,
    });
    return database;
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
