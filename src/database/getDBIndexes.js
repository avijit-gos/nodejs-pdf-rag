/** @format */

export const getDBIndexLists = async (database) => {
  try {
    const lists = await database.indexes.list();
    return lists.indexes;
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
