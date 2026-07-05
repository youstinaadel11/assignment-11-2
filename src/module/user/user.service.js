import userModel from "../../database/model/user.model.js";
import { badrequestexception, conflictexception, notfoundexception } from "../../common/response/error.response.js";
import { hashdata,verifydata } from "../../common/middleware/security/encryption.js";



export const getuserdata= async (userId) => {
let userData=await userModel.findById(userId)
if(!userData){
    notfoundexception({message: "User not found"})      
}
return userData
}

export const updatesuserdata= async (userId, data) => {
let{name,password ,uniqueAccName,newPassword}=data
let userData=await userModel.findById(userId)
if(!userData){
    notfoundexception({message: "User not found"})      
}
let newHashedPassword=''
if(password){
   let comparedPassword= await verifydata(password, userData.password)
   if(comparedPassword){
     newHashedPassword=await hashdata(newPassword)
   }  
   else{
    badrequestexception({message: "Invalid password"})
   }
}
let existingUniqueAccName=await userModel.findOne({uniqueAccName})
if(existingUniqueAccName){
    conflictexception({message: "Unique account name already exists"})
}
let updatedUserData=await userModel.findByIdAndUpdate(userId, {name, uniqueAccName, password: newHashedPassword}, {new: true})
return updatedUserData
}

export const deleteuserdata = async (userId) => {
    let user = await userModel.findById(userId);
    if (!user) {
        notfoundexception({ message: "User not found" });
    }

    if (user.isDeleted) {
        badrequestexception({ message: "User already deleted" });
    }

    user.isDeleted = true;
    user.isActive = false;
    await user.save();

    return user;
};

export const deactivateuserprofile = async (userId) => {
    let user = await userModel.findById(userId);
    if (!user) {
        notfoundexception({ message: "User not found" });
    }

    if (!user.isActive) {
        badrequestexception({ message: "User already deactivated" });
    }
    user.isActive = false;
    await user.save();

    return user;
};
export const activeuserprofile = async (userId) => {
    let user = await userModel.findById(userId);
    if (!user) {
        notfoundexception({ message: "User not found" });
    }

    if (user.isDeleted) {
        badrequestexception({ message: "Cannot activate a deleted account" });
    }

    if (user.isActive) {
        badrequestexception({ message: "User already active" });
    }

    user.isActive = true;
    await user.save();

    return user;
};