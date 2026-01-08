import nodemailer from "nodemailer";
import config from "../config";

const emailSender = async (email: string, html: string, subject: string) => {
  const transporter = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
    port: 2525,
    secure: false,
    auth: {
      user: "995215002@smtp-brevo.com", 
      pass: "xCRWz4VvcmgUqNHa", 
    },
  });
  

  const info = await transporter.sendMail({
    from: "jaydipbela007@gmail.com",
    to: email,
    subject: subject,
    html,
  });

  
};

export default emailSender;