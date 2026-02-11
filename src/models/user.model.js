const mongoose=require("mongoose");
const bcrypt=require("bcrypt");
// const { email, string } = require("zod");
const userSchema=new mongoose.Schema({
    email:{type:String, required:true},
    password:{type:String, required:true},
    isVerified:{type:Boolean, default:false},},
    {timestamps:true},
);
userSchema.pre("save",async function(){
    if(!this.isModified("password")) return;
    this.password=await bcrypt.hash(this.password,10);
});
module.exports=mongoose.model("User",userSchema);
