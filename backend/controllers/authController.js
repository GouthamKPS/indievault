import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import sendEmail from '../utils/sendEmail.js';

// Register user
export const registerUser = async (req, res) => {
  try {
    const { email, password, firstName, lastName, role } = req.body;

    if (!firstName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide first name, email, and password'
      });
    }

    const allowedRoles = ['customer', 'publisher'];
    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role selected'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role: role || 'customer',
      isVerified: false,
    });

    await user.save();

    const verificationToken = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.EMAIL_SECRET, // use a separate secret for email verification
      { expiresIn: "1h" }
    );

    const verifyLink = `http://localhost:5000/auth/verify-email?token=${verificationToken}`;
    

    try{
      await sendEmail(
      user.email,
      "Verify your email - IndieVault",
      `
        <!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 0;
      background-color: #f4f4f4;
    }
    .email-container {
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }
    .header {
      text-align: center;
      background-color: #007bff;
      color: #ffffff;
      padding: 20px 0;
      border-radius: 8px 8px 0 0;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
    }
    .content {
      padding: 20px;
      text-align: center;
    }
    .content h2 {
      font-size: 20px;
      color: #333333;
    }
    .content p {
      font-size: 16px;
      color: #555555;
      margin-bottom: 20px;
    }
    .verify-button {
      background-color: #28a745;
      color: #ffffff;
      padding: 12px 30px;
      font-size: 16px;
      text-decoration: none;
      border-radius: 4px;
      display: inline-block;
    }
    .footer {
      padding: 20px;
      text-align: center;
      font-size: 14px;
      color: #999999;
      background-color: #f9f9f9;
      border-radius: 0 0 8px 8px;
    }
    .footer p {
      margin: 0;
    }
    .footer a {
      color: #007bff;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- Header -->
    <div class="header">
      <h1>IndieVault welcomes you!</h1>
    </div>

    <!-- Content -->
    <div class="content">
      <h2>Hello ${user.firstName},</h2>
      <p>Thanks for signing up with IndieVault! To complete your registration, please verify your email address by clicking the button below.</p>
      <a href="${verifyLink}" class="verify-button">Verify Email</a>
      <p>This link will expire in 1 hour.</p>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p>If you did not create an account, no further action is required.</p>
      <p>Need help? Contact us at <a href="mailto:support@indievault.com">support@indievault.com</a>.</p>
    </div>
  </div>
</body>
</html>

      `
    );

     res.status(201).json({
      success:true,
      message:'Verification mail sent to the email address'
    })
    }
    catch (emailError) {
      // If email fails, delete the user to avoid leaving orphaned accounts
      await User.findByIdAndDelete(user._id);
      console.error('Error sending verification email:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Error sending verification email',
      });
    }
    

   
    // const token = jwt.sign(
    //   { userId: user._id },
    //   process.env.ACCESS_TOKEN_SECRET,
    //   { expiresIn: '7d' }
    // );

    // res.status(201).json({
    //   success: true,
    //   message: 'User registered successfully',
    //   token,
    //   user: {
    //     _id: user._id,
    //     email: user.email,
    //     role: user.role,
    //     firstName: user.firstName,
    //     lastName: user.lastName,
    //   }
    // });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

// Login user
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// Logout user
export const logoutUser = (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
};

export const verifyEmail = async (req,res) =>{
  try{
    const verificationToken = req.query.token;
    if(!verificationToken) return res.status(401).json({
    success:false,
    message:"Verification token invalid"
  })
  

  let tokenDecoded;
  try{
  tokenDecoded = jwt.verify(verificationToken,process.env.EMAIL_SECRET);
  }
  catch(err){
    return res.status(401).json({
      success:false,
      message:"Token invalid or expired"
    })
  }

  const user = await User.findById(tokenDecoded.userId);
  if(!user) return res.status(401).json({
    success:false,
    message:"User not found"
  });

   if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified',
      });
    }
  
  user.isVerified = true;
  await user.save();

  res.status(200).json({
    success:true,
    message:"Email verified successfully"
  });

  // res.redirect('/login');

}

catch(error){
  res.status(500).json({
      success: false,
      message: 'Server error during email verification',
    });
}

}
