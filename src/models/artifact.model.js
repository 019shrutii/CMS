const mongoose=require("mongoose");
const artifactSchema=new mongoose.Schema({
    title:{type:String, required:true},
    description:{type:String, required:true},
    likes:[
        {type:mongoose.Schema.Types.ObjectId, ref:"User", default:[]},
    ],
    createdBy:{type:mongoose.Schema.Types.ObjectId, ref:"User", required:true},
},
{timestamps:true},
);
module.exports=mongoose.model("Artifact",artifactSchema);