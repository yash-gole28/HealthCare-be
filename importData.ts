import bcrypt from "bcryptjs";

import xlsx from "xlsx";

import path from "path";

import connectDB from "./db.js";

import Client from "./models/client.model.js";

import Report from "./models/report.model.js";

const importData = async () => {

  try {

    console.log(
      "STEP 1 → Starting Script"
    );

    /*
      Connect Database
    */

    await connectDB();

    console.log(
      "STEP 2 → DB Connected"
    );

    /*
      Read Excel File
    */

    const filePath =
      path.resolve(
        "healthcare dataset.xlsx"
      );

    console.log(
      "STEP 3 → File Path",
      filePath
    );

    const workbook =
      xlsx.readFile(filePath);

    console.log(
      "STEP 4 → Workbook Loaded"
    );

    console.log(
      "Sheet Names",
      workbook.SheetNames
    );

    /*
      Clients Sheet
    */

    const clientsSheet =
      workbook.Sheets["clients"];

    if (!clientsSheet) {

      throw new Error(
        "Clients sheet not found"
      );
    }

    console.log(
      "STEP 5 → Clients Sheet Found"
    );

    const clientsData: any[] =
      xlsx.utils.sheet_to_json(
        clientsSheet
      );

    console.log(
      "STEP 6 → Clients Parsed"
    );

    console.log(
      "Clients Length",
      clientsData.length
    );

    console.log(
      "First Client",
      clientsData[0]
    );

    /*
      Reports Sheet
    */

    const reportsSheet =
      workbook.Sheets[
      "health_reports"
      ];

    if (!reportsSheet) {

      throw new Error(
        "Reports sheet not found"
      );
    }

    console.log(
      "STEP 7 → Reports Sheet Found"
    );

    const reportsData: any[] =
      xlsx.utils.sheet_to_json(
        reportsSheet
      );

    const formattedReports =
      reportsData.map(
        (report: any) => {

          /*
            Convert Excel Date
          */

          const excelDate =
            report.report_date;

          const convertedDate =
            new Date(
              (
                excelDate - 25569
              ) * 86400 * 1000
            );

          return {

            report_id:
              report.report_id,

            client_id:
              report.client_id,

            report_date:
              convertedDate,

            hemoglobin:
              report.hemoglobin,

            vitamin_d:
              report.vitamin_d,

            cholesterol:
              report.cholesterol,

            blood_sugar_fasting:
              report.blood_sugar_fasting,

            creatinine:
              report.creatinine,

            urine_protein:
              report.urine_protein,

            bmi:
              report.bmi,

            doctor_notes:
              report.doctor_notes,
          };
        }
      );

    console.log(
      "Formatted Report Sample",
      formattedReports[0]
    );

    const insertedReports =
      await Report.insertMany(
        formattedReports
      );

    const defaultPassword =
      await bcrypt.hash(
        "Test@123",
        10
      );

    const formattedClients =
      clientsData.map(
        (client: any) => {

          return {

            /*
              Map Excel Fields
            */
            client_id: client.client_id,
            full_name:
              client.full_name,

            email:
              client.email,

            age:
              client.age,

            gender:
              client.gender,

            mobile: String(
              client.mobile || ""
            ).trim(),

            address:
              client.address,

            password:
              defaultPassword,
          };
        }
      );



    await Client.deleteMany();


    try {

      const insertedClients =
        await Client.insertMany(
          formattedClients
        );

      console.log(
        "STEP 11 → Clients Inserted"
      );

      console.log(
        "Inserted Clients Count",
        insertedClients.length
      );

    } catch (error) {

      console.log(
        "CLIENT INSERT ERROR",
        error
      );
    }

    /*
      Delete Existing Reports
    */

    await Report.deleteMany();

    console.log(
      "STEP 12 → Old Reports Deleted"
    );

    /*
      Insert Reports
    */

    try {

      const insertedReports =
        await Report.insertMany(
          formattedReports
        );

      console.log(
        "STEP 13 → Reports Inserted"
      );

      console.log(
        "Inserted Reports Count",
        insertedReports.length
      );

    } catch (error) {

      console.log(
        "REPORT INSERT ERROR",
        error
      );
    }

    console.log(
      "FINAL → Data Imported Successfully"
    );

  } catch (error) {

    console.log(
      "FULL ERROR",
      error
    );
  }
};

importData();