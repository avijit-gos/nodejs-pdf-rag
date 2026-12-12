/** @format */

import { RecursiveCharacterTextSplitter } from "@langchain/classic/text_splitter";

export const chunkDocument = async (docs) => {
  try {
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 500,
      chunkOverlap: 50,
      separators: ["\n\n", "\n", " ", ""],
    });
    const chunks = await splitter.splitDocuments(docs);
    return chunks;
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
