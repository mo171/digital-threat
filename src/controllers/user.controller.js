import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloundinary } from "../utils/cloudnary.js";
import { ApiResponse } from "../utils/ApiResponse.js";


// refresh and access token generation function can be imported here
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(500, "Error generating tokens");
  }
};

const registerUser = asyncHandler(async (req, res) => {
  // ***** VALIDATION LOGIC TO BE COMPLETED *****
  
  const {  username, email, password } = req.body;

  if ( !username || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  // ***** CHECK IF USER ALREADY EXISTS *****
  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    throw new ApiError(409, "User with given email or username already exists");
  }


  // ***** CREATE NEW USER *****
  const user = await User.create({
    username: username.toLowerCase(),
    email,
    password,

  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -__v",
  );

  if (!createdUser) {
    throw new ApiError(500, "Error creating user. Please try again.");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, "User registered successfully", createdUser));
});

const loginUser = asyncHandler(async (req, res) => {
  /*
    - req body --> data
    - username or email --> verfy if user exists
    - find the user in db
    - password comparison
    - generate tokens {access token, refresh token}
    - send cookie
  */
  const { email, password } = req.body;


  if (!email) {
    throw new ApiError(400, "Email or Username is required to login");
  }

  const user = await User.findOne({
    $or: [{ email: email }, { username: email.toLowerCase() }],
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isPasswordCorrect = await user.isPasswordCorrect(password);

  if (!isPasswordCorrect) {
    throw new ApiError(401, "Invalid credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id,
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken -__v",
  );

  // cookies
  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully",
      ),
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        refreshToken: null,
      },
    },
    {
      new: true,
    },
  );

   const options = {
    httpOnly: true,
    secure: true,
  };
   return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, null, "User logged out successfully"));
});

export { registerUser, loginUser, logoutUser };
