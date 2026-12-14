import 'dotenv/config';
import amqp from 'amqplib';
import nodemailer from 'nodemailer';
import { Pool } from 'pg';
import { QUEUE, connectionOptions } from './services/rabbitmq/config.js';

const pool = new Pool();
const port = Number(process.env.MAIL_PORT || 587);

const mailer = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port,
  secure: port === 465,
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASSWORD },
});

// pelamar dan pemilik lowongan sama-sama dari tabel users
const getNotificationData = async (applicationId) => {
  const result = await pool.query(
    `SELECT applicant.name AS applicant_name,
            applicant.email AS applicant_email,
            applications.created_at AS applied_at,
            jobs.title AS job_title,
            owner.email AS owner_email
     FROM applications
     JOIN users AS applicant ON applicant.id = applications.user_id
     JOIN jobs ON jobs.id = applications.job_id
     JOIN companies ON companies.id = jobs.company_id
     JOIN users AS owner ON owner.id = companies.user_id
     WHERE applications.id = $1`,
    [applicationId],
  );
  return result.rows[0];
};

const sendNotification = (data) => mailer.sendMail({
  from: process.env.MAIL_USER,
  to: data.owner_email,
  subject: `Lamaran baru untuk ${data.job_title}`,
  text: [
    'Ada kandidat yang melamar lowongan Anda.',
    '',
    `Nama pelamar: ${data.applicant_name}`,
    `Email pelamar: ${data.applicant_email}`,
    `Tanggal lamaran: ${data.applied_at}`,
  ].join('\n'),
});

const start = async () => {
  const connection = await amqp.connect(connectionOptions());
  const channel = await connection.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });
  await channel.prefetch(1);

  // keluar kalau koneksi terputus, supaya tidak diam tanpa memproses apa pun
  connection.on('close', () => process.exit(1));

  await channel.consume(QUEUE, async (message) => {
    if (!message) return;

    try {
      const { application_id: applicationId } = JSON.parse(message.content.toString());
      const data = await getNotificationData(applicationId);

      if (data) {
        await sendNotification(data);
        console.log(`Email terkirim untuk ${applicationId}`);
      } else {
        console.log(`Tidak ada pemilik lowongan untuk ${applicationId}, dilewati`);
      }
      channel.ack(message);
    } catch (error) {
      console.error('Gagal memproses pesan:', error.message);
      channel.nack(message, false, false);
    }
  });

  console.log(`Consumer menunggu pesan di queue "${QUEUE}"`);
};

start().catch((error) => {
  console.error('Consumer gagal dijalankan:', error.message);
  process.exit(1);
});
