const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Simple JSON DB handler
const dbFile = path.join(__dirname, '../data.json');

// Initialize DB file
if (!fs.existsSync(dbFile)) {
  fs.writeFileSync(dbFile, JSON.stringify({ users: [], listings: [], demands: [], chats: [] }));
}

const readDB = () => JSON.parse(fs.readFileSync(dbFile));
const writeDB = (data) => fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));

const User = {
  findOne: async ({ email }) => {
    const db = readDB();
    return db.users.find(u => u.email === email);
  },
  findById: async (id) => {
    const db = readDB();
    return db.users.find(u => u._id === id);
  },
  // Mock constructor
  mockInstance: (data) => {
    return {
      ...data,
      _id: Date.now().toString(),
      save: async function() {
        const db = readDB();
        db.users.push(this);
        writeDB(db);
        return this;
      }
    }
  }
};

module.exports = User;
