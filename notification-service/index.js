import amqp from "amqplib";

let channel,connection;
async function startlistening(){
        try{
            connection=await amqp.connect("amqp://admin:admin@rabbitmq:5672");
            channel=await connection.createChannel();
            await channel.assertQueue("task_created",{durable:true});
            console.log("Notification Service is continously for Any Task.....");
            channel.consume("task_created",(msg)=>{
                const taskData=JSON.parse(msg.content.toString());
                console.log("Notification new Task: -> ",taskData);
                console.log("Notification data ",taskData.title);
                channel.ack(msg);
            })
        }
        catch(error){
            console.log("Error while connecting to RabbitMQ in Notification Service",error.message);
        }
}

startlistening();