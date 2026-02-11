const User=require("../models/user.model");
const OTP=require("../models/otp.model");
const bcrypt=require("bcrypt");
const jwt=require("jsonwebtoken");
const otpGenerator=require("otp-generator");
const nodemailer=require("nodemailer");

const transporter=nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:process.env.EMAIL_USER,
        pass:process.env.EMAIL_PASS,
    },
});

async function sendMailWithFallback(mailOptions){
    try{
        const info = await transporter.sendMail(mailOptions);
        return {info};
    }catch(err){
        console.error('Primary SMTP send failed:', err && err.message ? err.message : err);
        const msg = (err && err.message) ? err.message : '';
        const isAuthError = err && (err.code === 'EAUTH' || err.responseCode === 535) || /missing credentials|invalid login|badcredentials/i.test(msg);
        if(isAuthError){
            // fallback to Ethereal test account for local testing
            const testAccount = await nodemailer.createTestAccount();
            const testTransporter = nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                secure: false,
                auth: { user: testAccount.user, pass: testAccount.pass }
            });
            const info = await testTransporter.sendMail(mailOptions);
            const preview = nodemailer.getTestMessageUrl(info);
            console.log('Ethereal preview URL:', preview);
            return {info, preview};
        }
        throw err;
    }
}
exports.sendOTP=async(req,res)=>{
    try{
        const {email}=req.body;
        const otp=otpGenerator.generate(6,{digits:true, upperCaseAlphabets:false, lowerCaseAlphabets:false, specialChars:false});
        const expiresAt=new Date(Date.now()+5*60*1000);
        // hash the otp and upsert the record to avoid duplicate-key errors and races
        const hashedOtp = await bcrypt.hash(otp, 10);
        await OTP.findOneAndUpdate(
            { email },
            { $set: { otp: hashedOtp, expiresAt } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        const mailOptions = {
            from: process.env.EMAIL_USER || 'no-reply@cms.local',
            to: email,
            subject: "Your OTP for CMS Registration",
            text: `Your OTP is ${otp}. It will expire in 5 minutes.`,
        };
        const sent = await sendMailWithFallback(mailOptions);
        if(sent && sent.preview){
            console.log('OTP sent (preview):', sent.preview);
            return res.json({message:"OTP sent to email", preview: sent.preview});
        }
        return res.json({message:"OTP sent to email"});
    }catch(err){
        console.error(err);
        res.status(500).json({message:"Failed to send OTP"});
    }
};
exports.verifyOTP=async(req,res)=>{
    const {email,otp}=req.body;

    const record=await OTP.findOne({email}).sort({createdAt:-1});
    if(!record) return res.status(400).json({message:"OTP not found"});
    if(record.expiresAt<new Date()) return res.status(400).json({message:"OTP expired"});

    const match=await bcrypt.compare(otp,record.otp);
    if(!match) return res.status(400).json({message:"Invalid OTP"});

    await User.updateOne({email},{isVerified:true});

    res.json({message:"OTP verified successfully"});
};
exports.signup=async(req,res)=>{
    const {email,password}=req.body;
    const user=await User.create({email,password});
    res.json(user);
};
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // 🔥 FINAL TOKEN (THIS FIXES EVERYTHING)
    const token = jwt.sign(
      {
        _id: user._id,          // 👈 REQUIRED
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
};







