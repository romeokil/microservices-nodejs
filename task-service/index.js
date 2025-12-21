import express from 'express'
import mongoose from 'mongoose'
import Task from './models/Task.js';
import amqp from "amqplib";
let channel,connection;

const app = express();
const PORT = 3002;
app.use(express.json());
app.use((req, res, next) => {
  if (!channel) {
    return res.status(503).json({
      message: "RabbitMQ not ready, try again later"
    });
  }
  next();
});
async function connectRabbitMQwithRetries(retries=10, delay=5000){
    while(retries){
        try{
            connection=await amqp.connect("amqp://admin:admin@rabbitmq:5672");
            channel=await connection.createChannel();
            await channel.assertQueue("task_created",{durable:true});
            console.log("Connected to RabbitMQ.....");
            return ; 
        }
        catch(error){
            console.log("Error while connecting to RabbitMQ",error.message);
            retries--;
            console.log("Retrying again -> ",retries);
            await new Promise((res)=>setTimeout(res,delay));
        }
    }
    console.log("RabbitMQ get out of while loop and could create channel...")
}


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
        const message={taskId:newTask._id,title};

        if(!channel){
            return res.status(201).json({
                "messsage":"Sorry channel not connected!!"
            })
        }
        channel.sendToQueue("task_created",Buffer.from(
            JSON.stringify(message)
        ));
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
    await connectRabbitMQwithRetries();
    console.log(`Server is running at ${PORT}`);
})