/*

   - The first- file to be executed when the project starts
   - Loads environment variables from a .env file into process.env
   - connects to the database
   - configures express object
   - starts the server to listen on a specified port
   - routes incoming requests to appropriate route handlers

*/

import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/index.db.js";

dotenv.config({
  path: "./.env",
});

const port = process.env.PORT || 3000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Example app listening on port http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error", err);
    process.exit(1);
  });
