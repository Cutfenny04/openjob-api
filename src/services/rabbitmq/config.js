export const QUEUE = 'applications';

export const connectionOptions = () => process.env.AMQP_URL || {
  hostname: process.env.RABBITMQ_HOST,
  port: Number(process.env.RABBITMQ_PORT || 5672),
  username: process.env.RABBITMQ_USER,
  password: process.env.RABBITMQ_PASSWORD,
};
