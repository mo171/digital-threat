/*   
    - User Models File
    - This file contains the user model definitions and schema for the application.
    - It exports the User model, which is a Mongoose schema representing a user document in the database.
    - import controls and middlewares of databse is also handled here

*/

import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken"; // brear token : key jo bhi key bejenga it will send data
import bcrypt from "bcrypt";

// Define the user schema and all the required fields
const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },

    refreshToken: {
      type: String,
      default: null,
    },

  },
  {
    timestamps: true,
  },
);

// -------------------------------- REPETATIVE BACKEND WORK -------------------------------- //

/*
HOOKS OR MIDDLEWARES WHICH WORKS JUST BEFORE SAVING THE DATABASE 
  - HERE WE DONT USE ARROW FUNCTION BECAUSE ARROW FUNCTION DONT HAVE THIS{context} KEYWORD
*/
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    // if logic is written to ensure that the password is only hashed when it is created or modified
    return  // next middleware function which send the controll forward
  }
  this.password = await bcrypt.hash(this.password, 10); // (password, saltRounds)
 
});

/* 
 - WE HAVE SAVED THE PASSWORD AS HASHED NOW WE NEED TO COMPARE THE PASSWORDS
 - METHOD TO COMPARE THE PASSWORDS, ACCESS-REFRESH TOKENS
 - THIS METHOD CAN BE CALLED ON ANY USER DOCUMENT
 - THIS METHOD IS CALLED BY USE EVEN THE NAME SO THAT IT ACTS WHEN WE NEED TO
*/
userSchema.methods.isPasswordCorrect = async function (plainPassword) {
  return await bcrypt.compare(plainPassword, this.password); // returns true or false
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      // payload data
      _id: this._id,
      username: this.username,
      email: this.email,
      fullName: this.fullName,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    },
  );
};

userSchema.methods.generateRefreshToken = function () {
   return jwt.sign(
    {
      // payload data - CONTAINS LESS DATA THAN ACCESS TOKEN  
      _id: this._id,
      username: this.username,
     
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
    },
  );
};


export const User = mongoose.model("User", userSchema);

// export default User;  --> IMPORT WITHOUT {} AND CAN RENAME
