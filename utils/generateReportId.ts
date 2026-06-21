// utils/generateReportId.ts

import { Counter } from "../models/counter.model.js";
import Report from "../models/report.model.js";

export const generateUniqueReportId = async (
  clientId: number
): Promise<string> => {
  while (true) {
    const counter = await Counter.findOneAndUpdate(
      {
        key: `report_${clientId}`,
      },
      {
        $inc: { seq: 1 },
      },
      {
        upsert: true,
        returnDocument: "after",
      }
    );

    const reportId = `RPT${clientId}${counter!.seq}`;

    const exists = await Report.exists({
      report_id: reportId,
    });

    if (!exists) {
      return reportId;
    }

    console.warn(
      `Duplicate report_id detected: ${reportId}. Retrying...`
    );
  }
};
