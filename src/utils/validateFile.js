/** @format */

import fs from "node:fs/promises";
import path from "node:path";

export const validateFile = async (filename) => {
  try {
    if (!filename) throw new Error(`❌ No file path present..`);
    if (!filename.trim())
      throw new Error(`❌ Cannot proceed with empty file path...`);

    const extensionName = path.extname(filename);
    if (!extensionName)
      throw new Error(`❌ Could not found file extension name..`);
    if (extensionName !== ".pdf")
      throw new Error(`❌ We could not proceed with this file..`);

    const stats = await fs.stat(filename);
    if (!stats) throw new Error(`❌ Invalid file stats`);
    if (stats && stats.size <= 0)
      throw new Error(`❌ File size is too small...`);

    await fs.access(filename, fs.constants.R_OK);
    return;
  } catch (error) {
    switch (error.code) {
      case "ENOENT":
        throw new Error(`ENOENT: File does not exist -> ${filepath}`);

      case "EACCES":
        throw new Error(`EACCES: Permission denied -> Cannot read/write file`);

      case "EPERM":
        throw new Error(`EPERM: Operation not permitted`);

      case "EISDIR":
        throw new Error(`EISDIR: Path is a directory, not a file`);

      case "ENOTDIR":
        throw new Error(`ENOTDIR: Invalid directory path`);

      case "EMFILE":
        throw new Error(`EMFILE: Too many open files`);

      default:
        throw new Error(`Unexpected file system error: ${error.message}`);
    }
  }
};
