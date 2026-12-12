/** @format */

import { createBatch } from "../utils/createBatch.js";

export const generateVectors = async (chunks, database) => {
  try {
    const texts = chunks.map((chunk) => chunk.pageContent);
    const batches = createBatch(texts, 70);
    const batchPromises = batches.map(async (batch, index) => {
      console.log(
        ` ⏳ Start processing ${index + 1}/${batches.length} of ${
          batches.length
        }`
      );

      const vector = await database.inference.embed({
        model: "multilingual-e5-large",
        inputs: batch,
        parameters: { inputType: "passage", truncate: "END" },
      });

      console.log(
        ` ✅ Completed processing ${index + 1}/${batches.length} of ${
          batches.length
        }`
      );
      return vector;
    });

    const vectors = await Promise.all(batchPromises);
    return vectors.flatMap((result) => result.data);
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
