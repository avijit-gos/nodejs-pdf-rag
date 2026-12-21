/** @format */

export const generateQueryVector = async (database, query) => {
  try {
    const vector = await database.inference.embed({
      model: "multilingual-e5-large",
      inputs: [query],
      parameters: { inputType: "passage", truncate: "END" },
    });
    
    return vector.data[0]?.values;
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
