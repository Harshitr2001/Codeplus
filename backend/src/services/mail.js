import nodemailer from 'nodemailer';
import { config } from '../config.js';
import { ApiError } from '../utils/ApiError.js';

const transporter =
  config.mail.mode === 'smtp'
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: { user: config.mail.user, pass: config.mail.password },
      })
    : null;

const sendEmail = async message => {
  if (!transporter) {
    if (config.env === 'development') {
      console.log(
        `\n--- Email (not sent) ---\nTo: ${message.to}\nSubject: ${message.subject}\n\n${message.text}\n------------------------\n`
      );
    }
    return;
  }

  try {
    await transporter.sendMail({ from: config.mail.user, ...message });
  } catch (error) {
    console.error('Email could not be sent', error);
    throw new ApiError(502, 'We could not send the email. Please try again.');
  }
};

export const sendVerificationEmail = (to, token) =>
  sendEmail({
    to,
    subject: 'Codeplus Email Verification',
    text: `Please confirm your email address by opening this link:\n\n${config.frontendUrl}/verify/email/${token}\n\nThe link works for 24 hours.`,
  });

export const sendPasswordResetEmail = (to, token) =>
  sendEmail({
    to,
    subject: 'Codeplus Reset Password',
    text: `Open this link to choose a new password:\n\n${config.frontendUrl}/resetpassword/${token}\n\nThe link works for 15 minutes. If you did not ask for this, you can ignore this email.`,
  });

export const sendCourseRequestEmail = ({ name, email, course }) =>
  sendEmail({
    to: config.mail.requestsTo,
    replyTo: email,
    subject: 'Requesting for a course on Codeplus',
    text: `Name: ${name}\nEmail: ${email}\n\n${course}`,
  });
