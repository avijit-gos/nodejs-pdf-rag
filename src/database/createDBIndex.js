/** @format */
import { PINECONE_INDEX_NAME } from "../constants/constants.js";
import { getDBIndexLists } from "./getDBIndexes.js";

export const createDBIndex = async (database, namespace) => {
  try {
    const indexes = await getDBIndexLists(database);
    if (!indexes?.some((index) => index.name === PINECONE_INDEX_NAME)) {
      console.log(`⏳ We are creating index with name ${PINECONE_INDEX_NAME}`);
      await database.indexes.create({
        name: PINECONE_INDEX_NAME,
        dimension: 1024,
        metric: "cosine",
        spec: {
          serverless: {
            cloud: "aws",
            region: "us-east-1",
          },
        },
        tags: {
          project: "RAG-PIPELINE",
          environment: "development",
        },
      });
      console.log(
        `✅ Pinecone index with name ${PINECONE_INDEX_NAME} successfully created`
      );
    }
    // get index details
    const index = database.index(PINECONE_INDEX_NAME);
    return index.namespace(namespace);
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
