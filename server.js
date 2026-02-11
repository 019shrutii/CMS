require("dotenv").config();
const app = require("./src/app");
const connectDB = require("./src/config/db");
connectDB();
app.listen(process.env.PORT,()=>{
    console.log(`server is running on port ${process.env.PORT}`);
});

// npm install mongoose cors morgan dotenv bcrypt jsonwebt
