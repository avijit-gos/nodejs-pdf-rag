/** @format */

import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { EXIT_COMMANDS } from "./src/constants/constants.js";
import { validateFile } from "./src/utils/validateFile.js";
import { loadPDFDocument } from "./src/loaders/pdfLoader.js";
import { sanitizeDocument } from "./src/utils/documentSanitization.js";
import { chunkDocument } from "./src/chunking/documentChunking.js";
import { initDatabase } from "./src/configs/database.init.js";
import { createDBIndex } from "./src/database/createDBIndex.js";
import { generateVectors } from "./src/embedding/embeddingDocuments.js";
import { createSpinner, withTimeout } from "./src/utils/cliHelper.js";

async function store() {
  const spinner = createSpinner();
  console.time("Execution Time");
  console.log("Please type exit or clear from exit the application\n\n");
  console.log(`
      ====================================
      || Welcome to pdf RAG application ||
      ====================================`);

  const rl = createInterface({
    input: stdin,
    output: stdout,
  });

  // Ctrl+C exits immediately, even while the spinner is running
  rl.on("SIGINT", () => {
    spinner.stop();
    process.exit(130);
  });

  // Initiate pinecone database
  spinner.start("Connecting to Pinecone...");
  const database = await initDatabase();
  spinner.stop("✅ Connected to Pinecone");
  const namespace = await rl.question(
    "Provide a valid namespace ex.pdf-docs: "
  );
  if (!namespace) throw new Error(`Cannot procced with an invalid namespace`);
  if (!namespace.trim())
    throw new Error(`Cannot procced with an empty namespace`);
  // create database index with INDEX_NAME & NAMESPACE
  spinner.start("Create database index & namespace...");
  const index = await createDBIndex(database, namespace);
  spinner.stop("✅ Index & namespace ready");
  try {
    while (true) {
      // outside the inner try, so a closed readline cannot loop forever
      const filepath = await rl.question("Enter a valid file path: ");

      try {
        if (EXIT_COMMANDS.includes(filepath.toLowerCase())) {
          console.log("Thank you...");
          process.exit(0);
        }

        // Validate file path
        spinner.start("Validating file...");
        await validateFile(filepath);
        console.log("✅ File validated");

        // Load pdf document from document
        spinner.update("Loading PDF...");
        const rawDocs = await loadPDFDocument(filepath);
        console.log("✅ PDF loaded");

        // Apply sanitization on loaded document
        spinner.update("Sanitizing document...");
        const docs = sanitizeDocument(rawDocs);
        console.log("✅ Document sanitized");

        // Apply chunking on document
        spinner.update(`Applying chunking...`);
        const chunkDocs = await chunkDocument(docs);
        console.log(`✅ Chunking done (${chunkDocs.length} chunks)`);

        // Perform vector embedding for chunks
        spinner.update(`Generate embedding vectors...`);
        const vectors = await generateVectors(chunkDocs, database);
        console.log(`✅ Embeddings generated (${vectors.length} vectors)`);

        // Prepare data before upsert into DB
        const prepareData = vectors.map((embedding, idx) => ({
          id: `${filepath}_${idx}`,
          values: embedding.values,
          metadata: {
            page: chunkDocs[idx].metadata?.page ?? idx + 1,
            source: filepath,
            text: chunkDocs[idx].pageContent,
            timestamp: new Date().toISOString(),
          },
        }));

        spinner.update(`Uploading document...`);
        await index.upsert({
          records: prepareData,
        });
        spinner.stop();
        console.log("✅ Successfully stored vectors in Pinecone!\n");
      } catch (error) {
        spinner.stop();
        console.log("❌ Error:>", error.message);
      }
    }
  } catch (error) {
    spinner.stop();
    console.log("❌ ERROR:>", error.message);
    process.exitCode = 1;
  } finally {
    spinner.stop();
    rl.close();
  }
}
store();
