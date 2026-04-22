
const express= require("express");
const User = require('../Models/User');
const { generateToken , authenticateToken } = require("../MiddelWares/auth");

const { validateUserRegistration , validateUserLogin } = require ('../MiddelWares/validation')

const router= express.Router();

router.post('/register', validateUserRegistration ,async (req,res)=>{
    try{
    const {name,email,password}=req.body;
    // check if use exist 
    const existingUser = await User.findOne({email});
    if (existingUser){
        return res.status(400).json({
            success:false,
            message: "User already exist"
        });
        
    }

    //Create mew user
    const user = new User({
        name,
        email,
        password, // will bw hashed by the pre-save middleware
    })
    await user.save();
    
    const token = generateToken(user._id)

    res.status(201).json({
        success: true,
        message:"User registered successfully",
        data : {
            token,
            user: {
                id: user._id,
                name: user.name,
                email:user.email,
                role: user.role,
                avatar: user.avatar,
                createdAt:user.createdAt
            }
        }
    })
} catch(error){
    console.error("Registration Error :", error);
    return res.status(500).json({
        success: false,
        message: " Server error during Registration"
    })
}

})

router.post('/login', validateUserLogin , async  (req,res)=> {
    try{
        const {email,password} = req.body;

        // find user by email (include password for comparison)
        const user = await User.findOne({email}).select('+password');

        if(!user) {
            return res.status(401).json({
                success : false,
                message: "Invalid email or password"
            })
        }

        //check if account is active 

        if(!user.isActive){
            return res.status(401).json({
                success:false,
                message: "Account has been deactiveted"
            })
        }
        // check password
        const isPasswordValid = await user.comparePassword(password);
        if(!isPasswordValid){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }
        // update last login 
        user.lastLogin = new Date();
        await user.save();

    // Generate JWT login
    const token = generateToken(user._id);
    res.status(200).json({
        success: true,
        message:"login successfully",
        data : {
            token,
            user: {
                id: user._id,
                name: user.name,
                email:user.email,
                role: user.role,
                avatar: user.avatar,
                login:user.lastLogin
            }
        }
    })
} catch(error){
    console.error("Login Error:", error);
    return res.status(500).json({
        success: false,
        message: " Server error during Login"
    })
}

})

// Get /api/auth/profile - Get current user profile

router.get('/profile', authenticateToken, async (req,res)=>{
    try{
    const user = await User.findById(req.user._id);

    res.status(200).json({
    success:true,
    message:"Pfoile retrived successfully",
    data:{
        user:{
            id: user._id,
            name: user.name,
            email:user.email,
            role: user.role,
            avatar: user.avatar,
            isActive:user.isActive,
            lastLogin:user.lastLogin,
            createdAt:user.createdAt,
            updatedAt: user.updatedAt
        }
    }
    })
    }catch(error){
    console.error("Profile fetch error", error);
    res.status(500).json({
        success:false,
        message:"Server error fetching profile"
    })
    }
})

// PUT /api/auth/profile/update
router.put('/profile',authenticateToken, async (req,res)=>{
    try{
    const {name ,avatar} = req.body;
    const userId = req.user._id;

    //build update object 
    const updataData ={}
    if(name) updataData.name = name;
    if(avatar) updataData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
        userId,
        updataData,
        {new:true , runValidators:true}
    );
    res.json({
        success: true,
        message:"Profile Updated Successfully",
        data:{
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role,
                avatar:user.avatar,
                updatedAt:user.updatedAt
            }
        }
    })
    }catch(error){
    console.error("Profile update error", error);
    res.status(500).json({
        success:false,
        message:"Server error updating profile"
    })
    }
})
// PUT /api/auth/change-password  change user password 
router.put('/change-password',authenticateToken,async(req,res)=>{
    try{
    const {currentPassword,newPassword} = req.body;
    if(!currentPassword || !newPassword){
        return res.status(401).json({
            success: false,
            message: "Current Password And New Password Are Required "
        })
    }
    if(newPassword.length < 6 ){
        return res.status(401).json({
            success: false,
            message: "new Password Must be At least 6 characters "
        })
    }
    //GET current user 
    const user = await User.findById(req.user._id).select('+password');

    //verify current password 

    const isCurrentPasswordValid = await user.comparePassword(currentPassword);

    if(!isCurrentPasswordValid){
        return res.status(400).json({
            success:false,
            message:"Current Password is incorrect "
        })
    }

    //update password 
    user.password=newPassword;
    await user.save();

    res.json({
        success:true,
        message:"Password Changed Successfully "
    })



    }catch(error){
    console.error("Password Change error", error);
    res.status(500).json({
        success:false,
        message:"Server error changing password"
    })
}
})

//POST /api/auth/logout  -logout user (c;ient-side token removal)

router.delete('/deactived',authenticateToken,async (req,res)=>{
    try{
    const userId = req.user._id;
    const user = await User.findByIdAndUpdate(
            userId,
            { isActive: false },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Account deactivated successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        });
    }
});





module.exports=router;