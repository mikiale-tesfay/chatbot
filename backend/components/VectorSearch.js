import mongoose from "mongoose";

export const MU_DOCS_COLLECTION = "mudocs";
export const VECTOR_INDEX_NAME = "vector_index";

/**
 * Mongo Atlas Vector Search.
 *
 * Prerequisites:
 *  - MongoDB Atlas cluster (NOT local mongod — $vectorSearch is Atlas-only)
 *  - Collection "mudocs" with docs shaped:
 *      { source: String, page: Number, text: String, embedding: [Number], hash: String }
 *  - Atlas Search index named "vector_index" on field "embedding", e.g.:
 *      {
 *        "mappings": {
 *          "dynamic": true,
 *          "fields": {
 *            "embedding": {
 *              "type": "knnVector",
 *              "dimensions": 3072,
 *              "similarity": "cosine"
 *            }
 *          }
 *        }
 *      }
 *
 * @param {number[]} queryVector - embedding of the user query
 * @param {number}   topK        - how many results to return
 * @param {number}   numCandidates - ANN candidate pool size (>= topK, ~10-20x)
 * @returns {Promise<Array<{ source: string, text: string, page?: number, score: number }>>}
 */
export async function searchVectorIndex(queryVector, topK = 4, numCandidates = 100) {
  if (!Array.isArray(queryVector) || queryVector.length === 0) {
    throw new Error("searchVectorIndex: queryVector must be a non-empty array");
  }

  const collection = mongoose.connection.collection(MU_DOCS_COLLECTION);

  const results = await collection
    .aggregate([
      {
        $vectorSearch: {
          index: VECTOR_INDEX_NAME,
          path: "embedding",
          queryVector,
          numCandidates,
          limit: topK,
        },
      },
      {
        $project: {
          _id: 0,
          source: 1,
          text: 1,
          page: 1,
          score: { $meta: "vectorSearchScore" },
        },
      },
    ])
    .toArray();

  return results;
}
