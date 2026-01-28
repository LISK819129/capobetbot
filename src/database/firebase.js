/**
 * MOCK FIREBASE - FOR TESTING WITHOUT FIREBASE
 * This stores data in memory (resets when bot restarts)
 */

// In-memory user database
const users = new Map();

// Mock Firestore collection
const mockCollection = (collectionName) => {
  return {
    doc: (docId) => {
      return {
        get: async () => {
          const data = users.get(docId);
          return {
            exists: !!data,
            data: () => data
          };
        },
        set: async (data) => {
          users.set(docId, data);
          console.log(`📝 Mock DB: Created user ${docId}`);
        },
        update: async (data) => {
          const existing = users.get(docId) || {};
          users.set(docId, { ...existing, ...data });
          console.log(`📝 Mock DB: Updated user ${docId}`);
        }
      };
    }
  };
};

// Mock db object
const db = {
  collection: mockCollection
};

console.log('✅ Mock Firebase initialized (in-memory storage)');
console.log('⚠️  Data will reset when bot restarts!');

module.exports = { db };