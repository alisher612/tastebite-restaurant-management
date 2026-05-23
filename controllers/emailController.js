const nodemailer = require('nodemailer');

// =====================
// Setup transporter
// =====================
const transporter = nodemailer.createTransport({
  service: 'Gmail', // or use another SMTP provider
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// =====================
// Send email to customer
// type: 'order' or 'reservation'
// =====================
exports.sendEmailCustomer = async (customerEmail, data, type) => {
  try {
    let subject = '';
    let html = '';

    if(type === 'order'){
      subject = 'TasteBite – Your Order is Confirmed';
      html = `
        <h2>Thank you for your order!</h2>
        <p>Order ID: ${data._id}</p>
        <p>Total Price: $${data.totalPrice}</p>
        <p>Status: ${data.status}</p>
        <p>We will deliver your food soon. Enjoy your meal!</p>
      `;
    } else if(type === 'reservation'){
      subject = 'TasteBite – Table Reservation Confirmed';
      html = `
        <h2>Your Table is Reserved!</h2>
        <p>Date: ${data.date.toDateString()}</p>
        <p>Time: ${data.time}</p>
        <p>Guests: ${data.guests}</p>
        <p>Status: ${data.status}</p>
      `;
    }

    await transporter.sendMail({
      from: `"TasteBite" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject,
      html
    });

    console.log(`✅ Customer ${type} email sent to ${customerEmail}`);

  } catch(err) {
    console.error('❌ Customer email error:', err);
  }
};

// =====================
// Send email to admin
// type: 'order-cancel' or 'reservation-cancel'
// =====================
exports.sendEmailAdmin = async (customer, data, type) => {
  try {
    let subject = '';
    let html = '';

    if(type === 'order-cancel'){
      subject = 'TasteBite – Order Cancelled by Customer';
      html = `
        <h2>Order Cancelled</h2>
        <p>Customer: ${customer.fullName}</p>
        ${customer.profileImage ? `<img src="${customer.profileImage}" width="50">` : ''}
        <p>Order ID: ${data._id}</p>
        <p>Total Price: $${data.totalPrice}</p>
        <p>Status: ${data.status}</p>
      `;
    } else if(type === 'reservation-cancel'){
      subject = 'TasteBite – Table Reservation Cancelled by Customer';
      html = `
        <h2>Reservation Cancelled</h2>
        <p>Customer: ${customer.fullName}</p>
        ${customer.profileImage ? `<img src="${customer.profileImage}" width="50">` : ''}
        <p>Date: ${data.date.toDateString()}</p>
        <p>Time: ${data.time}</p>
        <p>Guests: ${data.guests}</p>
        <p>Status: ${data.status}</p>
      `;
    }

    await transporter.sendMail({
      from: `"TasteBite" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject,
      html
    });

    console.log(`✅ Admin ${type} email sent for ${customer.fullName}`);

  } catch(err) {
    console.error('❌ Admin email error:', err);
  }
};
