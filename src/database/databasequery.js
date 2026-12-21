/** @format */

import { PINECONE_INDEX_NAME } from "../constants/constants.js";

export const databaseQuery = async (database, vector, namespace) => {
  try {
    const index = database.index(PINECONE_INDEX_NAME);
    const namespaceDetails = index.namespace(namespace);
    const similarVecs = await namespaceDetails.query({
      vector,
      topK: 5,
      includeMetadata: true,
    });
    return similarVecs?.matches;
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
