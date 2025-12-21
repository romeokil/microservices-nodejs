import express from 'express'
import User from './models/User.js'
import mongoose from 'mongoose';
import dotenv from 'dotenv'
dotenv.config();
const app = express();
const PORT=3001;

app.use(express.json());

app.get('/', (req, res) => {
    return res.status(201).json({
        "message": "Welcome to User-service..."
    })
})

app.get('/getallusers', async (req, res) => {
    try {
        const users = await User.find({});
        if (!users || users.length == 0) {
            return res.status(401).json({
                "message": "Sorry there is no user"
            })
        }
        return res.status(201).json({
            "message": "All users..",
            users
        })
    }
    catch (error) {
        console.log("Error while getting all users", error);
    }

})

app.post('/createuser', async (req, res) => {
    try {
        const { name, email } = req.body;
        if (!name || !email) {
            return res.status(401).json({
                "message": "Sorry credentials Missing!!"
            })
        }
        const newUser = await User.create({
            name,
            email
        })
        await newUser.save();
        res.status(201).json({
            "message": "New user created Successfully!!",
            newUser
        })
    }
    catch (error) {
        console.log("Error while creating user", error);
    }

})

async function connectDB(){
    try{
        await mongoose.connect("mongodb://admin:querty@mongo:27017/user-db?authSource=admin");
        console.log("User Database connected Successfully!")
    }
    catch(error){
        console.log('Error while connecting to User database',error);
    }

}
app.listen(PORT, async() => {
    await connectDB();
    console.log(`Server is running at ${PORT}`)
})