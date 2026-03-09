import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config({});


const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

export const sendWelcomeEmail = async (userEmail, userName) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: 'Welcome to Job Portal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;
                    padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
          <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
            Welcome to Job Portal
          </h2>

          <p style="color: #666; font-size: 16px;">
            Dear <strong>${userName}</strong>,
          </p>

          <p style="color: #666; font-size: 16px; line-height: 1.6;">
            Your account has been created successfully. You can now log in,
            create your profile and start applying for jobs.
          </p>

          <p style="color: #666; font-size: 14px;">
            Best regards,<br/>
            <strong>The Hiring Team</strong>
          </p>

          <hr style="border: none; border-top: 1px solid #ddd; margin-top: 30px;">
          <p style="color: #999; font-size: 12px; text-align: center;">
            This is an automated email. Please do not reply to this email.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${userEmail}`);
    return true;
  } catch (error) {
    console.error('Error sending welcome email:', error);
    return false;
  }
};

export const sendLoginNotificationEmail = async (userEmail, userName) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: 'New Login to Your Account',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;
                    padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
          <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
            Login Alert
          </h2>

          <p style="color: #666; font-size: 16px;">
            Dear <strong>${userName}</strong>,
          </p>

          <p style="color: #666; font-size: 16px; line-height: 1.6;">
            A new login to your account was detected on
            <strong>${new Date().toLocaleString()}</strong>.
            If this was you, no further action is required.
            If you do not recognize this activity, please change your password immediately.
          </p>

          <p style="color: #666; font-size: 14px;">
            Best regards,<br/>
            <strong>The Hiring Team</strong>
          </p>

          <hr style="border: none; border-top: 1px solid #ddd; margin-top: 30px;">
          <p style="color: #999; font-size: 12px; text-align: center;">
            This is an automated email. Please do not reply to this email.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Login notification email sent to ${userEmail}`);
    return true;
  } catch (error) {
    console.error('Error sending login notification email:', error);
    return false;
  }
};


export const sendApplicationStatusEmail = async (applicantEmail, applicantName, jobTitle, status) => {
    try {
        const statusMessages = {
            accepted: `Congratulations! Your application for the position of ${jobTitle} has been <strong>ACCEPTED</strong>. Please check your email for further details.`,
            rejected: `Thank you for applying for the position of ${jobTitle}. Unfortunately, your application has been <strong>REJECTED</strong>. We appreciate your interest and encourage you to apply for future positions.`,
            pending: `Your application for the position of ${jobTitle} is under review. We will update you soon.`
        };

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: applicantEmail,
            subject: `Application Status Update - ${jobTitle}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
                    <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">Application Status Update</h2>
                    
                    <p style="color: #666; font-size: 16px;">Dear <strong>${applicantName}</strong>,</p>
                    
                    <p style="color: #666; font-size: 16px; line-height: 1.6;">
                        ${statusMessages[status] || statusMessages.pending}
                    </p>

                    <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p style="color: #666; margin: 5px 0;"><strong>Position:</strong> ${jobTitle}</p>
                        <p style="color: #666; margin: 5px 0;"><strong>Status:</strong> <span style="color: ${status === 'accepted' ? '#28a745' : status === 'rejected' ? '#dc3545' : '#ffc107'}; font-weight: bold; text-transform: uppercase;">${status}</span></p>
                    </div>

                    <p style="color: #666; font-size: 14px;">
                        If you have any questions, please don't hesitate to contact us.
                    </p>

                    <p style="color: #666; font-size: 14px;">
                        Best regards,<br>
                        <strong>The Hiring Team</strong>
                    </p>

                    <hr style="border: none; border-top: 1px solid #ddd; margin-top: 30px;">
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        This is an automated email. Please do not reply to this email.
                    </p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`Email sent successfully to ${applicantEmail}`);
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
};

export const sendApplicationConfirmationEmail = async (applicantEmail, applicantName, jobTitle) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: applicantEmail,
            subject: `Application Received - ${jobTitle}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
                    <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">Application Received</h2>
                    
                    <p style="color: #666; font-size: 16px;">Dear <strong>${applicantName}</strong>,</p>
                    
                    <p style="color: #666; font-size: 16px; line-height: 1.6;">
                        Thank you for submitting your application for the position of <strong>${jobTitle}</strong>. We have received your application and will review it shortly.
                    </p>

                    <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p style="color: #666; margin: 5px 0;"><strong>Position Applied:</strong> ${jobTitle}</p>
                        <p style="color: #666; margin: 5px 0;"><strong>Application Date:</strong> ${new Date().toLocaleDateString()}</p>
                        <p style="color: #666; margin: 5px 0;"><strong>Current Status:</strong> <span style="color: #ffc107; font-weight: bold; text-transform: uppercase;">Pending Review</span></p>
                    </div>

                    <p style="color: #666; font-size: 14px;">
                        We will notify you about the status of your application within 5-7 business days. Please keep an eye on your email inbox.
                    </p>

                    <p style="color: #666; font-size: 14px;">
                        Best regards,<br>
                        <strong>The Hiring Team</strong>
                    </p>

                    <hr style="border: none; border-top: 1px solid #ddd; margin-top: 30px;">
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        This is an automated email. Please do not reply to this email.
                    </p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`Confirmation email sent to ${applicantEmail}`);
        return true;
    } catch (error) {
        console.error('Error sending confirmation email:', error);
        return false;
    }
};
