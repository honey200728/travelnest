
const Booking = require("../models/Booking");
const Property = require("../models/Property");
const mongoose = require("mongoose");

// ================= CREATE BOOKING =================

const createBooking = async (req, res) => {
  try {
    const {
      user,
      propertyId,
      fullName,
      phone,
      email,
      checkIn,
      checkOut,
      guests,
      paymentMethod,
    } = req.body;

    // Validate required details
    if (
      !user ||
      !propertyId ||
      !fullName ||
      !phone ||
      !checkIn ||
      !checkOut ||
      !paymentMethod
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(user) ||
      !mongoose.Types.ObjectId.isValid(propertyId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid user or property ID",
      });
    }

    const allowedMethods = [
      "UPI",
      "Credit Card",
      "Debit Card",
      "Net Banking",
      "Cash",
    ];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Validate dates
    const start = new Date(`${checkIn}T00:00:00Z`);
    const end = new Date(`${checkOut}T00:00:00Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start < today ||
      end <= start
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select valid check-in and check-out dates",
      });
    }

    const guestCount = Number(guests);

    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Guests must be between 1 and 6",
      });
    }

    // Get actual property from MongoDB
    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    // Calculate booking amount on backend
    const nights = Math.round(
      (end - start) / (1000 * 60 * 60 * 24)
    );

    const roomAmount = property.price * nights;
    const cleaningFee = 500;
    const serviceFee = 300;

    const gst = Math.round(
      (roomAmount + cleaningFee + serviceFee) * 0.18
    );

    const totalAmount =
      roomAmount + cleaningFee + serviceFee + gst;

    // Demo payment status
    const paymentStatus =
      paymentMethod === "Cash" ? "Pending" : "Demo Paid";

    const paymentReference =
      paymentMethod === "Cash"
        ? null
        : "TN-DEMO-" + Date.now();

    const bookingId = "TN" + Date.now();

    const booking = await Booking.create({
      bookingId,
      user,
      propertyId: property._id,

      fullName,
      phone,
      email,

      propertyName: property.title,
      propertyImage: property.image,
      location: property.location,

      checkIn,
      checkOut,
      guests: guestCount,

      paymentMethod,
      paymentStatus,
      paymentReference,

      totalAmount,

      // Reservation is confirmed even for cash payment.
      status: "Confirmed",
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
    });

  } catch (error) {
    console.error("BOOKING ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Booking failed",
    });
  }
};

// ================= GET MY BOOKINGS =================

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.params.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      bookings,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ================= GET ALL BOOKINGS =================

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      bookings,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ================= CANCEL BOOKING =================

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: "Cancelled" },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking Cancelled",
      booking,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  cancelBooking,
};
