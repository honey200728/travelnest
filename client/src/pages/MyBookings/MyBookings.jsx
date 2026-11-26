
import "./MyBookings.css";
import { useEffect, useState } from "react";
import API from "../../services/api";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar/Navbar";

function MyBookings() {
  const [bookings, setBookings] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.id || user?._id;

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await API.get(
          `/bookings/my-bookings/${userId}`
        );

        const activeBookings = res.data.bookings.filter(
          (booking) => booking.status !== "Cancelled"
        );

        setBookings(activeBookings);
      } catch (err) {
        console.log(err);
        toast.error("Unable to load bookings");
      }
    };

    if (userId) {
      fetchBookings();
    }
  }, [userId]);

  const cancelBooking = async (id) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    try {
      await API.put(`/bookings/cancel/${id}`);

      toast.success("Booking Cancelled Successfully");

      setBookings((prev) =>
        prev.filter((booking) => booking._id !== id)
      );
    } catch (err) {
      console.log(err);
      toast.error("Failed to cancel booking");
    }
  };

  return (
    <>
      <Navbar />

      <main className="my-bookings-page">

        <h1 className="my-bookings-heading">
          My Bookings
        </h1>

        {bookings.length === 0 ? (
          <div className="my-bookings-empty">
            <h2>No Active Bookings</h2>
            <p>You don't have any active bookings.</p>
          </div>
        ) : (
          <div className="my-bookings-list">

            {bookings.map((booking) => (
              <div
                className="my-booking-item"
                key={booking._id}
              >

                <div className="my-booking-image">
                  <img
                    src={booking.propertyImage}
                    alt={booking.propertyName}
                  />
                </div>

                <div className="my-booking-info">

                  <h2>{booking.propertyName}</h2>

                  <p>
                    <b>Booking ID:</b> {booking.bookingId}
                  </p>

                  <p>
                    <b>Location:</b> {booking.location}
                  </p>

                  <p>
                    <b>Check In:</b> {booking.checkIn}
                  </p>

                  <p>
                    <b>Check Out:</b> {booking.checkOut}
                  </p>

                  <p>
                    <b>Guests:</b> {booking.guests}
                  </p>

                  <p>
                    <b>Payment:</b> {booking.paymentMethod}
                  </p>

                  <h3>₹ {booking.totalAmount}</h3>

                  <span className="my-booking-confirmed">
                    Confirmed
                  </span>

                  <button
                    onClick={() => cancelBooking(booking._id)}
                  >
                    Cancel Booking
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </main>
    </>
  );
}

export default MyBookings;
