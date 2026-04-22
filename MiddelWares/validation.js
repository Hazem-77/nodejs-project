const{body , validationResult } = require('express-validator')

const handleValidationErrors = (req ,res ,next)=>{
    const errors = validationResult(req);

    if(!errors.isEmpty()){
        const formattedErrors = errors.array().map(error =>({
            field :error.path,
            message: error.msg,
            vlaue:error.value
        }))

        return res.status(400).json({
            success: false,
            message:"Validatin Failed",
            errors: formattedErrors
        })
    }
    next()
}

const validateUserRegistration = [
    body('name')
    .trim()
    .isLength({min:2,max:50})
    .withMessage("Name must br between 2 and 50 characters")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("Name can only contains letters and spaces"),

    body('email')
    .trim()
    .isEmail()
    .withMessage("Please enter A valid Email")
    .normalizeEmail(),

    body('password')
    .isLength({min:6})
    .withMessage("Password Must be at least 6 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
    .withMessage("password must cotain at least one UpperCase ,one LowerCase,and One number"),

    handleValidationErrors
]
const validateUserLogin = [
    body('email')
    .trim()
    .isEmail()
    .withMessage("Please enter A valid Email")
    .normalizeEmail(),

    body('password')
    .notEmpty()
    .withMessage("Password is required"),

    handleValidationErrors
    

]
module.exports = {
    validateUserRegistration,
    validateUserLogin
};