import mongoose from "mongoose";
import dotenv from "dotenv";
import { Counter } from "./models/counter.model.js";
import Report from "./models/report.model.js";


dotenv.config();

async function migrateCounters() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);

    console.log("✅ Connected to MongoDB");

    // Clear existing counters first
    await Counter.deleteMany({});

    console.log("🗑️ Existing counters removed");

    const clientIds = await Report.distinct("client_id");

    for (const clientId of clientIds) {
      const reports = await Report.find({
        client_id: clientId,
      }).select("report_id");

      let maxSeq = 0;

      const prefix = `RPT${clientId}`;

      for (const report of reports) {
        if (
          typeof report.report_id === "string" &&
          report.report_id.startsWith(prefix)
        ) {
          const seq = Number(
            report.report_id.slice(prefix.length)
          );

          if (
            !Number.isNaN(seq) &&
            seq > maxSeq
          ) {
            maxSeq = seq;
          }
        }
      }

      await Counter.updateOne(
        {
          key: `report_${clientId}`,
        },
        {
          $set: {
            seq: maxSeq,
          },
        },
        {
          upsert: true,
        }
      );

      console.log(
        `✅ report_${clientId} initialized with seq=${maxSeq}`
      );
    }

    console.log(
      "🎉 Counter migration completed successfully"
    );
  } catch (error) {
    console.error(
      "❌ Migration failed:",
      error
    );
  } finally {
    await mongoose.disconnect();

    console.log(
      "🔌 MongoDB connection closed"
    );

    process.exit(0);
  }
}

migrateCounters();