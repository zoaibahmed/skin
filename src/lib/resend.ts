import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_placeholder');

const businessInfo = {
  name: 'Epiphany Skincare',
  owner: 'Katrina',
  address: '24 N Tarragona St, Pensacola, Florida',
  phone: '+1 850-637-2001',
  email: 'contact@epiphanyskincare.com',
};

// Common email styling template wrapper
const getEmailWrapper = (title: string, bodyContent: string) => `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background-color: #FCFBF7;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        color: #1F2020;
      }
      .container {
        max-width: 600px;
        margin: 0 auto;
        padding: 40px 20px;
      }
      .card {
        background-color: #FAF6F0;
        border: 1px solid #EFE8DF;
        border-radius: 4px;
        padding: 40px;
        box-shadow: 0 4px 12px rgba(31, 32, 32, 0.03);
      }
      .header {
        text-align: center;
        border-bottom: 1px solid #EFE8DF;
        padding-bottom: 24px;
        margin-bottom: 30px;
      }
      .logo {
        font-size: 24px;
        font-weight: 300;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: #1F2020;
        margin: 0;
      }
      .tagline {
        font-size: 11px;
        letter-spacing: 0.4em;
        text-transform: uppercase;
        color: #AA7C11;
        margin: 4px 0 0 0;
      }
      .content {
        line-height: 1.6;
        font-size: 14px;
        color: #1F2020;
      }
      .footer {
        margin-top: 40px;
        border-top: 1px solid #EFE8DF;
        padding-top: 24px;
        text-align: center;
        font-size: 11px;
        color: #8C8C8C;
        line-height: 1.5;
      }
      .btn {
        display: inline-block;
        background-color: #D4AF37;
        color: #FFFFFF !important;
        text-decoration: none;
        padding: 12px 28px;
        font-size: 12px;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        font-weight: bold;
        border-radius: 2px;
        margin-top: 20px;
        text-align: center;
      }
      .highlight {
        color: #AA7C11;
        font-weight: 600;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="card">
        <div class="header">
          <h1 class="logo">Epiphany</h1>
          <p class="tagline">Skincare</p>
        </div>
        <div class="content">
          ${bodyContent}
        </div>
        <div class="footer">
          <p>
            <strong>${businessInfo.name}</strong><br>
            ${businessInfo.address}<br>
            Phone: ${businessInfo.phone} | Email: ${businessInfo.email}
          </p>
          <p>&copy; ${new Date().getFullYear()} Epiphany Skincare. All rights reserved.</p>
        </div>
      </div>
    </div>
  </body>
  </html>
`;

export async function sendWelcomeEmail(email: string, name: string) {
  const content = `
    <p>Dear ${name},</p>
    <p>Welcome to <strong>Epiphany Skincare</strong>. We are thrilled to accompany you on your journey to radiant, healthy, and rejuvenated skin.</p>
    <p>At Epiphany, Katrina offers custom clinical facials, acne therapies, and cellular anti-aging treatments within a luxury, spa-inspired sanctuary in Pensacola. Together with the organic botanicals of the <strong>ES Naturals</strong> line, our focus is to restore your skin''s natural health and glow.</p>
    <p>To celebrate your joining, enjoy <strong>10% off</strong> your first online order or service booking with code: <span class="highlight">WELCOME10</span>.</p>
    <p style="text-align: center;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/booking" class="btn">Book Your Consultation</a>
    </p>
    <p>Warmest regards,<br>Katrina & The Epiphany Skincare Team</p>
  `;

  return resend.emails.send({
    from: 'Epiphany Skincare <no-reply@epiphanyskincare.com>',
    to: email,
    subject: 'Welcome to Epiphany Skincare - Your Journey to Glowing Skin',
    html: getEmailWrapper('Welcome to Epiphany Skincare', content),
  });
}

export async function sendOrderConfirmationEmail(email: string, order: any, items: any[]) {
  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #EFE8DF;">${item.name} (x${item.quantity})</td>
      <td style="padding: 10px 0; text-align: right; border-bottom: 1px solid #EFE8DF;">$${(item.price * item.quantity).toFixed(2)}</td>
    </tr>
  `).join('');

  const content = `
    <p>Thank you for your order!</p>
    <p>We are preparing your premium skincare products. Here is a summary of your order <span class="highlight">#${order.id.slice(0, 8)}</span>:</p>
    <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin: 20px 0;">
      <thead>
        <tr style="border-bottom: 2px solid #EFE8DF;">
          <th style="text-align: left; padding-bottom: 8px;">Product</th>
          <th style="text-align: right; padding-bottom: 8px;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
        <tr>
          <td style="padding: 10px 0; font-weight: bold;">Subtotal</td>
          <td style="padding: 10px 0; text-align: right; font-weight: bold;">$${order.subtotal.toFixed(2)}</td>
        </tr>
        ${order.discount_amount > 0 ? `
          <tr>
            <td style="padding: 10px 0; color: #AA7C11;">Discount</td>
            <td style="padding: 10px 0; text-align: right; color: #AA7C11;">-${order.discount_amount.toFixed(2)}</td>
          </tr>
        ` : ''}
        <tr>
          <td style="padding: 10px 0;">Shipping</td>
          <td style="padding: 10px 0; text-align: right;">$${order.shipping_amount.toFixed(2)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; font-weight: bold; font-size: 15px; border-top: 1px solid #EFE8DF;">Total</td>
          <td style="padding: 10px 0; text-align: right; font-weight: bold; font-size: 15px; border-top: 1px solid #EFE8DF;">$${order.total.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>
    <p>You will receive another notification containing tracking information once your package has shipped.</p>
  `;

  return resend.emails.send({
    from: 'Epiphany Skincare <no-reply@epiphanyskincare.com>',
    to: email,
    subject: `Order Confirmation #${order.id.slice(0, 8)} - Epiphany Skincare`,
    html: getEmailWrapper('Order Confirmation', content),
  });
}

export async function sendBookingConfirmationEmail(email: string, appointment: any) {
  const content = `
    <p>Your appointment has been scheduled!</p>
    <p>We look forward to welcoming you to our sanctuary. Here are your booking details:</p>
    <div style="background-color: #FCFBF7; border: 1px solid #EFE8DF; padding: 20px; border-radius: 2px; margin: 20px 0; font-size: 13px;">
      <p style="margin: 0 0 10px 0;"><strong>Service:</strong> ${appointment.service_name}</p>
      <p style="margin: 0 0 10px 0;"><strong>Date:</strong> ${appointment.date}</p>
      <p style="margin: 0 0 10px 0;"><strong>Time:</strong> ${appointment.time}</p>
      <p style="margin: 0 0 10px 0;"><strong>Duration:</strong> ${appointment.duration} minutes</p>
      <p style="margin: 0;"><strong>Location:</strong> ${businessInfo.address}</p>
    </div>
    <p>If you need to reschedule or cancel your appointment, please contact us at least 24 hours in advance at <span class="highlight">${businessInfo.phone}</span>.</p>
    <p style="text-align: center;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/account" class="btn">View Appointment</a>
    </p>
  `;

  return resend.emails.send({
    from: 'Epiphany Skincare <bookings@epiphanyskincare.com>',
    to: email,
    subject: `Booking Confirmed: ${appointment.service_name} - Epiphany Skincare`,
    html: getEmailWrapper('Booking Confirmed', content),
  });
}

export async function sendContactFormNotification(contactMessage: any) {
  const content = `
    <p>A new inquiry was received from the Epiphany Skincare website contact form:</p>
    <div style="background-color: #FCFBF7; border: 1px solid #EFE8DF; padding: 20px; border-radius: 2px; margin: 20px 0; font-size: 13px;">
      <p style="margin: 0 0 10px 0;"><strong>Name:</strong> ${contactMessage.name}</p>
      <p style="margin: 0 0 10px 0;"><strong>Email:</strong> ${contactMessage.email}</p>
      <p style="margin: 0 0 10px 0;"><strong>Phone:</strong> ${contactMessage.phone || 'Not provided'}</p>
      <p style="margin: 0 0 10px 0;"><strong>Subject:</strong> ${contactMessage.subject || 'General Inquiry'}</p>
      <p style="margin: 0;"><strong>Message:</strong><br>${contactMessage.message}</p>
    </div>
    <p>Reply directly to this email or contact the client at <a href="mailto:${contactMessage.email}">${contactMessage.email}</a>.</p>
  `;

  return resend.emails.send({
    from: 'Epiphany Skincare System <system@epiphanyskincare.com>',
    to: businessInfo.email,
    subject: `New Contact Form Submission: ${contactMessage.subject || 'General Inquiry'}`,
    html: getEmailWrapper('New Contact Form Submission', content),
  });
}
