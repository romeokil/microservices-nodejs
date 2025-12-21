import express from 'express'
import mongoose from 'mongoose'
import Task from './models/Task.js';
const app = express();
const PORT = 3002;
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        "message": "Hello from Task service..."
    })
})

app.get('/getalltasks', async (req, res) => {
    try {
        const tasks = await Task.find({});
        if (!tasks || tasks.length===0) {
            return res.status(401).json({
                "message": "No task is available!!"
            })
        }
        return res.status(201).json({
            "message": "All tasks..",
            tasks
        })
    }
    catch (error) {
        console.log('Error while fetching all tasks', error);
    }
})

app.post('/createtask', async (req, res) => {
    try {
        const { title, description } = req.body;
        if (!title || !description) {
            return res.status(401).json({
                "message": "Sorry Missing credentials.."
            })
        }
        const newTask = await Task.create({
            title,
            description
        })
        newTask.save();
        return res.status(201).json({
            "message": "New Task created!!",
            newTask
        })
    }
    catch (error) {
        console.log('Error while creating new Task', error);
    }
})
async function connectDB() {
    try {
        await mongoose.connect("mongodb://admin:querty@mongo:27017/task-db?authSource=admin");
        console.log("Task Database connected Successfully!!");
    }
    catch (error) {
        console.log("Error while Connecting to database",error);
    }
}

app.listen(PORT, async () => {
    await connectDB();
    console.log(`Server is running at ${PORT}`);
})