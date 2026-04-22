const JWT = require("jsonwebtoken");
const User = require("../Models/User");
const env = require('dotenv').config();
// Middleware to authenticate JWT tokens 

const authenticateToken = async (req,res,next)=>{
    try{
    // Get token from header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if(!token){
        return res.status(401).json({
            success:false,
            message : "Access token is requierd",
        })
    }
    // verify token 
    const decoded = JWT.verify(token, process.env.JWT_SECRT);

    //Get user from token 
    const user = await User.findById(decoded.userId).select('-password')

    if(!user){
        return res.status(401).json({
            success:false,
            message: "Invalid token - User not found "
        })
    }

    if(!user.isActive){
        return res.status(401).json({
            success:false,
            message:"Account has been deactivated"
        })
    }
    req.user= user;
    next();



    }
    catch(error){
    if(error.name === "JsonWebTokenError"){
        return res.status(401).json({
            success:false,
            message:"Invalid token"
        });
    }
    if(error.name === 'TokenExpiredError'){
        return res.status(401).json({
            success:false,
            message:"Token is Expired"
        })
    }
    console.error('Auth MiddleWare error',error);
    res.status(500).json({
        success: false,
        message:"Server error in Authentication"
    })
    }
}

const generateToken = (userId)=>{
    return JWT.sign(
        {userId},
        process.env.JWT_SECRT,
        {expiresIn:'7d'}
        
    )
}

module.exports={
    generateToken,
    authenticateToken
}