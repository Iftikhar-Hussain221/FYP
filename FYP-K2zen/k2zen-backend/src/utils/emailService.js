const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendEmail(options) {
    const mailOptions = {
      from: `"K2Zen Adventure" <${process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      html: options.html
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent: %s', info.messageId);
      return info;
    } catch (error) {
      console.error('Email error:', error);
      throw error;
    }
  }

  async sendWelcomeEmail(user) {
    const html = `
      <h1>Welcome to K2Zen Adventure!</h1>
      <p>Dear ${user.name},</p>
      <p>Thank you for registering with K2Zen Adventure. We're excited to have you on board!</p>
      <p>Start exploring our amazing tour packages and create unforgettable memories.</p>
      <br>
      <p>Best regards,</p>
      <p>K2Zen Adventure Team</p>
    `;

    return this.sendEmail({
      email: user.email,
      subject: 'Welcome to K2Zen Adventure',
      html
    });
  }

  async sendBookingConfirmation(booking, user) {
    const html = `
      <h1>Booking Confirmed!</h1>
      <p>Dear ${user.name},</p>
      <p>Your booking has been confirmed. Here are the details:</p>
      <ul>
        <li>Booking ID: ${booking.bookingId}</li>
        <li>Booking Type: ${booking.bookingType}</li>
        <li>Total Amount: ${booking.finalAmount}</li>
        <li>Status: ${booking.bookingStatus}</li>
      </ul>
      <p>Thank you for choosing K2Zen Adventure!</p>
    `;

    return this.sendEmail({
      email: user.email,
      subject: `Booking Confirmed - ${booking.bookingId}`,
      html
    });
  }

  async sendPasswordReset(user, resetToken) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const html = `
      <h1>Password Reset Request</h1>
      <p>Dear ${user.name},</p>
      <p>You requested to reset your password. Click the link below to proceed:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>This link will expire in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `;

    return this.sendEmail({
      email: user.email,
      subject: 'Password Reset Request - K2Zen Adventure',
      html
    });
  }

  async sendCustomPackageApprovalEmail(user, pkg, finalPrice) {
    const html = `
      <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
        <h1 style="color: #059669; text-align: center;">Your Custom Adventure is Ready!</h1>
        <p>Dear <strong>${user.name}</strong>,</p>
        <p>We are thrilled to inform you that your custom travel request has been reviewed and approved. Our team has crafted an itinerary based on your preferences.</p>
        
        <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="margin-top: 0; font-size: 18px; color: #111;">Package Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #666;">Destination:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right; text-transform: capitalize;">${pkg.destination}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Duration:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right;">${pkg.duration.totalDays} Days</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Travelers:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right;">${pkg.numberOfPeople} People</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Accommodation:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right; text-transform: capitalize;">${pkg.accommodation?.replace('_', ' ')}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Transport:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right; text-transform: capitalize;">${pkg.transport === 'with_car' ? `Private ${pkg.carType}` : 'Own Transport'}</td>
            </tr>
          </table>
          
          <div style="margin-top: 15px;">
            <p style="margin-bottom: 5px; color: #666; font-size: 14px;">Activities Included:</p>
            <div>
              ${pkg.activities.map(a => `<span style="background: #ecfdf5; color: #065f46; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-right: 5px; display: inline-block;">${a}</span>`).join('')}
            </div>
          </div>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <p style="text-transform: uppercase; tracking: 1px; font-size: 12px; color: #999; margin-bottom: 5px;">Final Price</p>
          <p style="font-size: 32px; font-weight: 900; color: #059669; margin: 0;">PKR ${new Intl.NumberFormat().format(finalPrice)}</p>
        </div>

        <p>Please log in to your dashboard to view the full itinerary and complete your booking.</p>
        
        <div style="text-align: center; margin-top: 30px;">
          <a href="${process.env.FRONTEND_URL}/dashboard/custom-packages" style="background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">View Package & Pay</a>
        </div>

        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="font-size: 12px; color: #999; text-align: center;">K2Zen Adventure - Your Gateway to the Himalayas</p>
      </div>
    `;

    return this.sendEmail({
      email: user.email,
      subject: `Approved: Your Custom Trip to ${pkg.destination.charAt(0).toUpperCase() + pkg.destination.slice(1)}`,
      html
    });
  }

  async sendBookingApprovalEmail(booking, user) {
    let nextStepsHtml = '';
    let itemTitle = '';

    switch (booking.bookingType) {
      case 'package':
        itemTitle = booking.package?.title || 'Tour Package';
        nextStepsHtml = `
          <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 15px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #16a34a;">Next Steps:</h3>
            <ul style="padding-left: 20px;">
              <li>Our team will contact you within 24 hours to discuss the detailed itinerary.</li>
              <li>Please check your dashboard for the final travel documents.</li>
              <li>Ensure you have the necessary gear as mentioned in the package details.</li>
            </ul>
          </div>
        `;
        break;
      case 'hotel':
        itemTitle = booking.hotel?.name || 'Hotel Room';
        nextStepsHtml = `
          <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 15px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #16a34a;">Next Steps:</h3>
            <ul style="padding-left: 20px;">
              <li>Your reservation is confirmed. Please show your Booking ID <strong>${booking.bookingId}</strong> at the reception.</li>
              <li>Check-in time is usually after 2:00 PM.</li>
              <li>For any special requests, please contact the hotel directly or reply to this email.</li>
            </ul>
          </div>
        `;
        break;
      case 'car':
        itemTitle = `${booking.car?.make} ${booking.car?.model}` || 'Rental Car';
        nextStepsHtml = `
          <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 15px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #16a34a;">Next Steps:</h3>
            <ul style="padding-left: 20px;">
              <li>Your car booking is approved. Our representative will contact you regarding the pickup location.</li>
              <li>Please have your original CNIC and License ready at the time of pickup.</li>
              <li>Drive safely and enjoy your journey!</li>
            </ul>
          </div>
        `;
        break;
      case 'custom_package':
        itemTitle = `Custom Trip to ${booking.customPackage?.destination}` || 'Custom Package';
        nextStepsHtml = `
          <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 15px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #16a34a;">Next Steps:</h3>
            <ul style="padding-left: 20px;">
              <li>Your custom trip layout is approved.</li>
              <li>Our travel experts will reach out to finalize the day-to-day plan.</li>
              <li>You can now proceed with the final payment through your dashboard.</li>
            </ul>
          </div>
        `;
        break;
    }

    const recipientEmail = booking.contactInfo?.email || user.email;
    const recipientName = booking.contactInfo?.fullName || user.name;

    const html = `
      <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
        <h1 style="color: #059669; text-align: center;">Booking Approved!</h1>
        <p>Dear <strong>${recipientName}</strong>,</p>
        <p>We are happy to inform you that your booking for <strong>${itemTitle}</strong> has been approved by our team.</p>
        
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h2 style="margin-top: 0; font-size: 16px; color: #111;">Booking Summary</h2>
          <table style="width: 100%;">
            <tr>
              <td style="color: #666;">Booking ID:</td>
              <td style="font-weight: bold; text-align: right;">${booking.bookingId}</td>
            </tr>
            <tr>
              <td style="color: #666;">Item:</td>
              <td style="font-weight: bold; text-align: right;">${itemTitle}</td>
            </tr>
            <tr>
              <td style="color: #666;">Total Amount:</td>
              <td style="font-weight: bold; text-align: right;">PKR ${new Intl.NumberFormat().format(booking.finalAmount)}</td>
            </tr>
          </table>
        </div>

        ${nextStepsHtml}

        <p>You can view all your booking details and manage your trip from your dashboard.</p>
        
        <div style="text-align: center; margin-top: 30px;">
          <a href="${process.env.FRONTEND_URL}/dashboard/bookings" style="background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Go to Dashboard</a>
        </div>

        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="font-size: 12px; color: #999; text-align: center;">K2Zen Adventure - Your Gateway to the Himalayas</p>
      </div>
    `;

    return this.sendEmail({
      email: recipientEmail,
      subject: `Booking APPROVED - ${booking.bookingId} - K2Zen Adventure`,
      html
    });
  }

  async sendCashBookingConfirmationEmail(booking, user) {
    let itemTitle = '';
    switch (booking.bookingType) {
      case 'package': itemTitle = booking.package?.title || 'Tour Package'; break;
      case 'hotel': itemTitle = booking.hotel?.name || 'Hotel Room'; break;
      case 'car': itemTitle = `${booking.car?.make} ${booking.car?.model}` || 'Rental Car'; break;
      case 'custom_package': itemTitle = `Custom Trip to ${booking.customPackage?.destination}`; break;
    }

    const recipientEmail = booking.contactInfo?.email || user.email;
    const recipientName = booking.contactInfo?.fullName || user.name;

    const html = `
      <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
        <h1 style="color: #059669; text-align: center;">Booking Confirmed (Cash Payment)</h1>
        <p>Dear <strong>${recipientName}</strong>,</p>
        <p>Your booking for <strong>${itemTitle}</strong> has been confirmed. Since you selected <strong>Cash Payment</strong>, please follow the instructions below to coordinate your payment.</p>
        
        <div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #b45309;">Payment Instructions:</h3>
          <p><strong>Payment Method:</strong> Cash</p>
          <p><strong>Amount to Pay:</strong> PKR ${new Intl.NumberFormat().format(booking.finalAmount)}</p>
          <ul style="padding-left: 20px;">
            <li>You can pay at our office or to our representative on arrival.</li>
            <li>Please keep your Booking ID <strong>${booking.bookingId}</strong> ready for verification.</li>
            <li>Our team will contact you at <strong>${booking.contactInfo?.phone || user.phone || 'your registered number'}</strong> to coordinate the collection/meeting.</li>
          </ul>
        </div>

        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; font-size: 16px;">Office Details & Contact</h3>
          <p><strong>Address:</strong> K2Zen Adventure Office, Main Skardu Road, Gilgit-Baltistan</p>
          <p><strong>Contact Person:</strong> Mr. Ahmed (Operations Manager)</p>
          <p><strong>Phone/WhatsApp:</strong> +92 300 1234567</p>
        </div>

        <p>You can track your booking and payment status anytime from your dashboard.</p>
        
        <div style="text-align: center; margin-top: 30px;">
          <a href="${process.env.FRONTEND_URL}/dashboard/bookings" style="background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">View Booking in Dashboard</a>
        </div>

        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="font-size: 12px; color: #999; text-align: center;">K2Zen Adventure - Your Gateway to the Himalayas</p>
      </div>
    `;

    return this.sendEmail({
      email: recipientEmail,
      subject: `Booking CONFIRMED (Cash) - ${booking.bookingId} - K2Zen Adventure`,
      html
    });
  }

  async sendContactReplyEmail(contact, replyMessage) {
    const html = `
      <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
        <h1 style="color: #059669; text-align: center;">Response to Your Inquiry</h1>
        <p>Dear <strong>${contact.name}</strong>,</p>
        <p>Thank you for reaching out to K2Zen Adventure. We have reviewed your inquiry regarding "<strong>${contact.subject}</strong>" and here is our response:</p>
        
        <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #059669;">
          <p style="margin-top: 0; font-weight: bold; color: #111;">Our Response:</p>
          <p style="white-space: pre-wrap; color: #374151; line-height: 1.6;">${replyMessage}</p>
        </div>

        <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin-top: 20px;">
          <p style="margin-top: 0; font-size: 13px; font-weight: bold; color: #6b7280;">Your Original Message:</p>
          <p style="font-size: 13px; color: #4b5563; margin-bottom: 0;">${contact.message}</p>
        </div>

        <p style="margin-top: 30px;">If you have any further questions or need more details, please feel free to reply to this email or visit our website.</p>
        
        <div style="text-align: center; margin-top: 30px;">
          <a href="${process.env.FRONTEND_URL}" style="color: #059669; text-decoration: none; font-weight: bold;">Visit K2Zen Adventure</a>
        </div>

        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
        <div style="font-size: 12px; color: #999; text-align: center;">
          <p><strong>K2Zen Adventure Team</strong></p>
          <p>Main Skardu Road, Gilgit-Baltistan, Pakistan</p>
          <p>Your Gateway to the Himalayas</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      email: contact.email,
      subject: `RE: ${contact.subject} - K2Zen Adventure`,
      html
    });
  }
}

module.exports = new EmailService();