const mongoose = require ("mongoose");
const bcrypt = require("bcrypt");
const userSchema = new mongoose.Schema({
    name: {
        type:String,
        required : [true ,"Name is required!"],
        trim : true,
        minlength:[2, "Name must be at least 2 characyers"],
        maxlength:[50,"Name cannot exceed 50 characters"]
    },
    email:{
        type: String,
        required:[true , "Email is required"],
        unique : true,
        lowercase: true,
        trim: true,
        Match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,'please enter a valid email']
    },
    password: {
        type : String,
        required: [true,"Password is required"],
        minlength: [6,'password must be at lest 6 charcters'],
        select:false, //Don't include password in quires bt defult
    },
    role:{
        type: String,
        enum : ['user','admin'],
        default:'user',
    },
    avatar:{
        type : String,
        default: "https://api.dicebear.com/9.x/adventurer/svg?seed=Aneka"
    },
    isActive:{
        type: Boolean,
        default: true
    },
    lastLogin:{
        type:Date,

    }

},{
    timestamps:true // Add createdAt and updatedAt automatically

},{
    active:{
        type  : Boolean,
        default:true,
    }
}
)

userSchema.pre('save',async function () {
    if(!this.isModified('password'))
        return;

    try{
    // hash password with cost of 12 
    const hashPassword = await bcrypt.hash(this.password,12);
    this.password = hashPassword;
    
    }
    catch(error){
    console.error("Error in Registration ",error);
    res.status(500).json({
        success: false,
        message : "Server error during registration"
    })
    }
});

// Instance method to check password
userSchema.methods.comparePassword = async function (userPassword) {
    return await bcrypt.compare(userPassword,this.password)
}

// remove password from JSON output 
userSchema.methods.toJSON = function(){
    const userObject = this.toObject();
    delete userObject.password;
    return userObject;
}



module.exports=mongoose.model("User", userSchema);