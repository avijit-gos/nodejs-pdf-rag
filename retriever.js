/** @format */
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { EXIT_COMMANDS } from "./src/constants/constants.js";
import { initDatabase } from "./src/configs/database.init.js";
import { generateQueryVector } from "./src/embedding/embedQuery.js";
import { getIndexDetails } from "./src/database/getIndexDetails.js";
import { databaseQuery } from "./src/database/databasequery.js";
import { createPrompt } from "./src/prompt/LLMPrompt.js";
import { initModel } from "./src/configs/model.init.js";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { retry } from "./src/utils/retry.js";

async function retriever() {
  console.log("Please type exit or clear from exit the application\n\n");
  console.log(`
      ====================================
      || Welcome to pdf RAG application ||
      ====================================`);
  const rl = createInterface({
    input: stdin,
    output: stdout,
  });

  // Initiate LLM model
  const model = await initModel();

  // Initiate database
  const database = await initDatabase();

  let namespace;
  let indexDetails;

  while (true) {
    namespace = (await rl.question("Provide the namespace: ")).trim();

    if (!namespace) {
      console.log("⚠️ Namespace cannot be empty.");
      continue;
    }

    indexDetails = await getIndexDetails(database, namespace);

    if (!indexDetails?.namespaces?.[namespace]) {
      console.log("⚠️ Invalid namespace. Please try again.");
      continue;
    }

    break;
  }

  console.log("✅ Namespace validated successfully!\n");

  try {
    // Create a prompt
    const prompt = createPrompt();
    // Create a chain
    const chain = prompt.pipe(model).pipe(new StringOutputParser());
    while (true) {
      // Get user query
      const query = await rl.question("User: ");
      try {
        if (EXIT_COMMANDS.includes(query.toLowerCase())) {
          console.log("System: Thank you for using...");
          rl.close();
          break;
        }

        if (!query.trim()) continue;

        // Get vector data from the query
        const queryVec = await generateQueryVector(database, query);

        // Performm similarity search
        const similarVec = await databaseQuery(database, queryVec, namespace);

        // Empty retrieval result handle
        if (!similarVec?.length) {
          console.log("System: No relevant documents found.\n");
          continue;
        }

        // Find the context
        const context = similarVec
          .map((vector) => vector.metadata.text)
          .join("\n\n");

        const stream = await retry(
          () =>
            chain.stream({
              context,
              question: query,
            }),
          3,
          1000
        );
        console.log("AI:");
        for await (const chunk of stream) {
          process.stdout.write(chunk);
        }
        console.log("\n");
      } catch (error) {
        throw new Error(`${error.message}`);
      }
    }
  } catch (error) {
    console.log("❌ Error:", error.message);
  }
}
retriever();
