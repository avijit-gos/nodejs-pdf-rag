/** @format */

export const createBatch = (texts, BATCH_SIZE) => {
  let temp = [];
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    temp.push(texts.slice(i, i + BATCH_SIZE));
  }
  return temp;
};
