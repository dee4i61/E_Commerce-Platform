const NotificationModel = require('../models/notification.model');
const B2b = require('../models/b2b.model');
const sendEmail = require('../utils/sendMail');

exports.generateLink = async (req, res) => {
  try {
    const { message, amount, customer_id } = req.body;

    if (!message || !amount) {
      return res.status(400).json({ message: 'Message and amount are required.' });
    }

    const staff_id = req.user._id;

    const notification = await NotificationModel.create({
      message,
      amount,
      staff_id,
      customer_id,
      notifie_to: 'customer_b2b',
    });

    const link = `https://yourdomain.com/payment/notify/${notification._id}`;

    return res.status(201).json({
      message: 'Payment link generated successfully',
      link,
      notificationId: notification._id
    });
  } catch (error) {
    console.error('Error in generateLink:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};


exports.sendNotificationEmail = async (req, res) => {
  try {
    const { notificationId } = req.body;

    if (!notificationId) {
      return res.status(400).json({ message: 'notificationId is required' });
    }

    const notification = await NotificationModel.findById(notificationId);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    const customer = await B2b.findById(notification.customer_id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    // Message + link
    const paymentLink = `https://yourdomain.com/payment/notify/${notification._id}`;
    const emailMessage = `
      <p>${notification.message}</p>
      <p>Payment Link: <a href="${paymentLink}">Click here to pay</a></p>
      <p>Amount: ${notification.amount}</p>
    `;

    const company = null; 

    const emailSent = await sendEmail(customer.email, 'Payment Link Notification', emailMessage, company);

    if (!emailSent) {
      return res.status(500).json({ message: 'Failed to send email' });
    }

    return res.status(200).json({ message: `Email sent successfully to ${customer.email}` });
  } catch (error) {
    console.error('Error in sendNotificationEmail:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


exports.getPaymentPage = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const notification = await NotificationModel.findById(notificationId);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (!notification.read) {
      notification.read = true;
      await notification.save();
    }

    res.json({
      message: notification.message,
      amount: notification.amount || 0,
      notificationId: notification._id
    });
  } catch (error) {
    console.error('Error fetching notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


