/** @format */

import { PINECONE_INDEX_NAME } from "../constants/constants.js";

export const getIndexDetails = async (database, namespace) => {
  try {
    const index = database.index(PINECONE_INDEX_NAME);
    const indexStats = await index.describeIndexStats();

    return indexStats;
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
