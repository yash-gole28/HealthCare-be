import bcrypt from "bcryptjs";

import xlsx from "xlsx";

import path from "path";

import connectDB from "./db.js";

import Client from "./models/client.model.js";

import Report from "./models/report.model.js";

const importData = async () => {

  try {

    /*
      Connect Database
    */

    await connectDB();

    /*
      Read Excel File
    */

    const filePath =
      path.resolve(
        "healthcare dataset.xlsx"
      );

    const workbook =
      xlsx.readFile(filePath);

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

    const clientsData: any[] =
      xlsx.utils.sheet_to_json(
        clientsSheet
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

    const reportsData: any[] =
      xlsx.utils.sheet_to_json(
        reportsSheet
      );

    const formattedReports =
      reportsData.map(
        (report: any) => {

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

    /*
      Insert Reports
    */

    try {

      const insertedReports =
        await Report.insertMany(
          formattedReports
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