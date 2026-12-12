/** @format */
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

export const loadPDFDocument = async (filename) => {
  try {
    const loader = new PDFLoader(filename, { splitPages: true });
    const docs = await loader.load();
    return docs;
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
