import nodemailer from "nodemailer";

const sendMail = async (to, subject, text) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_TRAP_SMTP_HOST,
      port: process.env.MAIL_TRAP_SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.MAIL_TRAP_SMTP_USER,
        pass: process.env.MAIL_TRAP_SMTP_PASS,
      },
    });
    const info = await transporter.sendMail({
      from: '"Ingest TMS',
      to,
      subject,
      text,
    });
    console.log("Message sent:", info.messageId);
    return info;
  } catch (err) {
    console.error("Mail error", err.message);
    throw err;
  }
};

export default sendMail;
