import SibApiV3Sdk from 'sib-api-v3-sdk';

// Configure Brevo API client using the same pattern as your working portfolio
const configureBrevo = () => {
    try {
        if (!process.env.BREVO_API_KEY) {
            throw new Error('BREVO_API_KEY is not set in .env');
        }

        // Initialize the default client (same as portfolio)
        const defaultClient = SibApiV3Sdk.ApiClient.instance;

        // Configure API key authorization (same as portfolio)
        const apiKey = defaultClient.authentications['api-key'];
        apiKey.apiKey = process.env.BREVO_API_KEY;

        // Return the transactional emails API instance (same as portfolio)
        return new SibApiV3Sdk.TransactionalEmailsApi();
    } catch (error) {
        console.error('Brevo configuration error:', error.message);
        throw error;
    }
};

// Send email using Brevo API (following portfolio pattern exactly)
export const sendEmail = async ({ to, subject, htmlContent }) => {
    try {
        console.log('Attempting to send email...');

        // Use the same configuration pattern as portfolio
        const defaultClient = SibApiV3Sdk.ApiClient.instance;
        const apiKey = defaultClient.authentications['api-key'];
        apiKey.apiKey = process.env.BREVO_API_KEY;

        // Setup API instance (same as portfolio)
        const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

        const sender = {
            email: process.env.SENDER_EMAIL || 'no-reply@Piyushlms.com',
            name: process.env.SENDER_NAME || 'PiyushLMS'
        };

        // Configure email using Brevo's SendSmtpEmail model (same as portfolio)
        const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();
        sendSmtpEmail.sender = sender;
        sendSmtpEmail.to = [{ email: to }];
        sendSmtpEmail.subject = subject;
        sendSmtpEmail.htmlContent = htmlContent;

        console.log('Sending email with configuration:', {
            to,
            subject,
            sender: sender.email,
            senderName: sender.name
        });

        // Send email (same method as portfolio)
        const response = await apiInstance.sendTransacEmail(sendSmtpEmail);
        console.log('Email sent successfully via Brevo API');
        console.log('Message ID:', response.messageId);

        return { success: true, messageId: response.messageId };
    } catch (error) {
        console.error('Error sending email via Brevo:', error.message);

        // Log more details about the error for debugging
        if (error.response) {
            console.error('Brevo API Error Response:', error.response.text || error.response.body);
        }

        throw error;
    }
};

// Email templates
export const emailTemplates = {
    // Author registration email with credentials
    RegistrationEmail: (username, temporaryPassword, loginLink, role) => ({
        subject: 'Welcome to KITM - Your Account Has Been Created',
        htmlContent: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 650px; margin: 0 auto; padding: 0; background-color: #f8f9fa;">
                <!-- Header -->
                <div style="background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); padding: 30px 20px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 300;">
                        Kantipur Institute of Technology & Management
                    </h1>
                    <p style="color: #e3f2fd; margin: 10px 0 0 0; font-size: 14px;">
                        Excellence in IT Education & Professional Training
                    </p>
                </div>
                
                <!-- Main Content -->
                <div style="background-color: white; padding: 40px 30px;">
                    <h2 style="color: #1e3c72; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                        Welcome to KITM Author Portal!
                    </h2>
                    
                    <p style="color: #333; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                        Dear <strong>${username}</strong>,
                    </p>
                    
                    <p style="color: #333; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                        Your author account has been successfully created by the KITM administration. You now have access to our content management system with <strong>${role}</strong> privileges.
                    </p>
                    
                    <!-- Credentials Box -->
                    <div style="background-color: #f8f9ff; border: 2px solid #e3f2fd; border-radius: 8px; padding: 25px; margin: 25px 0;">
                        <h3 style="color: #1e3c72; margin: 0 0 15px 0; font-size: 18px;">
                            📋 Your Login Credentials
                        </h3>
                        <div style="background-color: white; border-radius: 6px; padding: 20px; border-left: 4px solid #2a5298;">
                            <p style="margin: 0 0 10px 0; color: #333;">
                                <strong>Username:</strong> <code style="background-color: #f1f3f4; padding: 4px 8px; border-radius: 4px; color: #1e3c72; font-weight: 600;">${username}</code>
                            </p>
                            <p style="margin: 0 0 10px 0; color: #333;">
                                <strong>Temporary Password:</strong> <code style="background-color: #f1f3f4; padding: 4px 8px; border-radius: 4px; color: #1e3c72; font-weight: 600;">${temporaryPassword}</code>
                            </p>
                            <p style="margin: 0; color: #333;">
                                <strong>Role:</strong> <span style="background-color: #e8f5e8; color: #2e7d32; padding: 4px 8px; border-radius: 4px; font-weight: 600;">${role}</span>
                            </p>
                        </div>
                    </div>
                    
                    <!-- Login Button -->
                    <div style="text-align: center; margin: 35px 0;">
                        <a href="${loginLink}" 
                           style="background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); 
                                  color: white; 
                                  padding: 15px 35px; 
                                  text-decoration: none; 
                                  border-radius: 6px; 
                                  display: inline-block; 
                                  font-weight: 600; 
                                  font-size: 16px;
                                  box-shadow: 0 4px 12px rgba(30, 60, 114, 0.3);
                                  transition: all 0.3s ease;">
                            🚀 Access KITM Author Portal
                        </a>
                    </div>
                    
                    <!-- Important Notes -->
                    <div style="background-color: #fff3cd; border: 1px solid #ffeeba; border-radius: 6px; padding: 20px; margin: 25px 0;">
                        <h4 style="color: #856404; margin: 0 0 10px 0; font-size: 16px;">
                            ⚠️ Important Security Notes:
                        </h4>
                        <ul style="color: #856404; margin: 0; padding-left: 20px; line-height: 1.6;">
                            <li>Please change your temporary password immediately after first login</li>
                            <li>Keep your credentials secure and do not share them with anyone</li>
                            <li>If you have trouble accessing your account, contact the IT support team</li>
                        </ul>
                    </div>
                    
                    <p style="color: #666; font-size: 14px; line-height: 1.6; margin: 25px 0 0 0;">
                        If the login button doesn't work, copy and paste this URL into your browser:<br>
                        <span style="word-break: break-all; color: #1e3c72; font-family: monospace;">${loginLink}</span>
                    </p>
                </div>
                
                <!-- Footer -->
                <div style="background-color: #f1f3f4; padding: 25px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                    <p style="color: #666; margin: 0 0 10px 0; font-size: 14px; line-height: 1.6;">
                        <strong>Kantipur Institute of Technology & Management</strong><br>
                        Excellence in IT Education & Professional Training<br>
                        Affiliated with Rajarahi Janak University
                    </p>
                    <p style="color: #888; margin: 0; font-size: 12px;">
                        📧 <a href="mailto:info@kitm.edu.np" style="color: #1e3c72; text-decoration: none;">info@kitm.edu.np</a> | 
                        📱 +977-9803864719, +977-9851137540 | 
                        🌐 <a href="https://kitm.edu.np" style="color: #1e3c72; text-decoration: none;">kitm.edu.np</a>
                    </p>
                </div>
            </div>
        `
    }),

    passwordResetEmail: (userName, resetLink) => ({
        subject: 'Reset Your PiyushLMS Password',
        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333; text-align: center;">Reset Your Password</h1>
                <p>Dear ${userName},</p>
                <p>You requested to reset your password for your PiyushLMS account. Click the button below to reset it:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetLink}" 
                       style="background-color: #dc3545; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                        Reset Password
                    </a>
                </div>
                <p>If the button doesn't work, you can also copy and paste this link into your browser:</p>
                <p style="word-break: break-all">${resetLink}</p>
                <p>This reset link will expire in 1 hour.</p>
                <p>If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
                <p>Best regards,<br><strong>PiyushLMS Team</strong></p>
            </div>
        `
    }),

    welcomeEmail: (userName) => ({
        subject: 'Welcome to PiyushLMS',
        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333; text-align: center;">Welcome to PiyushLMS!</h1>
                <p>Dear ${userName},</p>
                <p>Welcome to PiyushLMS - your learning management system. We're excited to have you on board!</p>
                <p>You can now access all your courses and learning materials through our platform.</p>
                <p>If you have any questions, feel free to reach out to our support team.</p>
                <p>Best regards,<br><strong>PiyushLMS Team</strong></p>
            </div>
        `
    }),
    // verificationEmail: (userName, verificationLink) => ({
    //     subject: 'Verify Your PiyushLMS Account',
    //     htmlContent: `
    //         <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
    //             <h1 style="color: #333; text-align: center;">Verify Your Account</h1>
    //             <p>Dear ${userName},</p>
    //             <p>Thank you for signing up with PiyushLMS! Please verify your email address by clicking the button below:</p>
    //             <div style="text-align: center; margin: 30px 0;">
    //                 <a href="${verificationLink}" 
    //                    style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
    //                     Verify Email Address
    //                 </a>
    //             </div>
    //             <p>If the button doesn't work, you can also copy and paste this link into your browser:</p>
    //             <p style="word-break: break-all;">${verificationLink}</p>
    //             <p>This verification link will expire in 24 hours.</p>
    //             <p>If you didn't create an account with us, please ignore this email.</p>
    //             <p>Best regards,<br><strong>PiyushLMS Team</strong></p>
    //         </div>
    //     `
    // }),



    enrollmentConfirmation: (userName, courseName, semester) => ({
        subject: 'Enrollment Request Submitted - PiyushLMS',
        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333; text-align: center;">Enrollment Request Submitted</h1>
                <p>Dear ${userName},</p>
                <p>Your enrollment request for the following course has been submitted:</p>
                <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p><strong>Course:</strong> ${courseName}</p>
                    <p><strong>Starting Semester:</strong> ${semester}</p>
                </div>
                <p>Your request is currently pending approval. You will receive another email once your enrollment is approved or rejected.</p>
                <p>Best regards,<br><strong>PiyushLMS Team</strong></p>
            </div>
        `
    }),

    enrollmentApproved: (userName, courseName, semester) => ({
        subject: 'Enrollment Approved - PiyushLMS',
        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #28a745; text-align: center;">Enrollment Approved!</h1>
                <p>Dear ${userName},</p>
                <p>Great news! Your enrollment request has been approved.</p>
                <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p><strong>Course:</strong> ${courseName}</p>
                    <p><strong>Current Semester:</strong> ${semester}</p>
                </div>
                <p>You can now access your course materials and start learning. Log in to your account to get started.</p>
                <p>Best regards,<br><strong>PiyushLMS Team</strong></p>
            </div>
        `
    }),

    enrollmentRejected: (userName, courseName, semester) => ({
        subject: 'Enrollment Request Status - PiyushLMS',
        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #dc3545; text-align: center;">Enrollment Request Status</h1>
                <p>Dear ${userName},</p>
                <p>We regret to inform you that your enrollment request has been rejected.</p>
                <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p><strong>Course:</strong> ${courseName}</p>
                    <p><strong>Requested Semester:</strong> ${semester}</p>
                </div>
                <p>If you have any questions about this decision, please contact our support team.</p>
                <p>Best regards,<br><strong>PiyushLMS Team</strong></p>
            </div>
        `
    }),

    semesterUpgrade: (userName, courseName, newSemester) => ({
        subject: 'Semester Upgrade Confirmation - PiyushLMS',
        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333; text-align: center;">Semester Upgrade Confirmation</h1>
                <p>Dear ${userName},</p>
                <p>Your semester has been successfully upgraded.</p>
                <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p><strong>Course:</strong> ${courseName}</p>
                    <p><strong>New Semester:</strong> ${newSemester}</p>
                </div>
                <p>You can now access the materials for your new semester. Log in to your account to view the updated content.</p>
                <p>Best regards,<br><strong>PiyushLMS Team</strong></p>
            </div>
        `
    })
};

export const generateTemporaryPassword = (length = 12) => {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';

    // Ensure at least one of each type
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; // Uppercase
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; // Lowercase
    password += '0123456789'[Math.floor(Math.random() * 10)]; // Number
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)]; // Special character

    // Fill the rest randomly
    for (let i = password.length; i < length; i++) {
        password += charset[Math.floor(Math.random() * charset.length)];
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
};