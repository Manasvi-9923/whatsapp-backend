// scripts/importPayloads.js
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();
const connectDB = require('../config/db');
const { processPayload } = require('./messageProcessor');

(async function main() {
  try {
    await connectDB();

    // Allow directory as CLI arg, default to shared/sample-payloads
    const dirFromArg = process.argv[2];
    const dir = dirFromArg
      ? path.resolve(dirFromArg)
      : path.join(__dirname, '../shared/sample-payloads');

    if (!fs.existsSync(dir)) {
      console.log(`❌ Directory does not exist: ${dir}`);
      await mongoose.disconnect();
      process.exit(1);
    }

    const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
    if (!files.length) {
      console.log('⚠️ No .json files found in:', dir);
      await mongoose.disconnect();
      process.exit(0);
    }

    let totalInserted = 0;
    let totalStatuses = 0;

    for (const f of files) {
      const full = path.join(dir, f);
      const raw = fs.readFileSync(full, 'utf8');
      const json = JSON.parse(raw);

      const r = await processPayload(json);

      totalInserted += r.insertedCount;
      totalStatuses += r.statusCount;
      console.log(`✅ Processed ${f}: +${r.insertedCount} msgs, +${r.statusCount} statuses`);
    }

    console.log(`\n🎯 Done. Inserted=${totalInserted}, StatusUpdates=${totalStatuses}`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (e) {
    console.error('❌ Error importing payloads:', e);
    process.exit(1);
  }
})();
