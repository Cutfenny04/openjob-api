import amqp from 'amqplib';
import { QUEUE, connectionOptions } from './config.js';

let channelPromise;

const createChannel = async () => {
  const connection = await amqp.connect(connectionOptions(), { timeout: 3000 });
  connection.on('error', (error) => console.error('RabbitMQ:', error.message));
  connection.on('close', () => { channelPromise = undefined; });

  const channel = await connection.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });
  return channel;
};

// lamaran tetap tersimpan walaupun RabbitMQ sedang bermasalah
const publishApplication = async (applicationId) => {
  try {
    channelPromise ??= createChannel();
    const channel = await channelPromise;
    const payload = JSON.stringify({ application_id: applicationId });
    channel.sendToQueue(QUEUE, Buffer.from(payload), { persistent: true });
  } catch (error) {
    channelPromise = undefined;
    console.error('RabbitMQ:', error.message);
  }
};

export default publishApplication;
