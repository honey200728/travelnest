
import "./Booking.css";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../../services/api";
import { toast } from "react-toastify";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
}

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getUser();

  const [property, setProperty] = useState(null);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const [loading, setLoading] = useState(false);

  const [fullName, setFullName] = useState(user.fullName || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [email] = useState(user.email || "");

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);

  const [paymentMethod, setPaymentMethod] = useState("UPI");

  // Demo payment fields: never sent to or stored in the backend.
  const [upiId, setUpiId] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [bankName, setBankName] = useState("");

  useEffect(() => {
    let active = true;

    const fetchProperty = async () => {
      try {
        setLoadingProperty(true);

        const res = await API.get(`/properties/${id}`);

        if (active) {
          setProperty(res.data.property || null);
        }
      } catch (err) {
        console.error("Property error:", err);
        if (active) setProperty(null);
      } finally {
        if (active) setLoadingProperty(false);
      }
    };

    fetchProperty();

    return () => {
      active = false;
    };
  }, [id]);

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 1;

    const start = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${checkOut}T00:00:00`);

    return Math.round(
      (end - start) / (1000 * 60 * 60 * 24)
    );
  };

  const nights = calculateNights();

  const roomAmount =
    property ? property.price * Math.max(nights, 1) : 0;

  const cleaningFee = 500;
  const serviceFee = 300;

  const gst = Math.round(
    (roomAmount + cleaningFee + serviceFee) * 0.18
  );

  const total = roomAmount + cleaningFee + serviceFee + gst;

  const validatePayment = () => {
    if (paymentMethod === "UPI") {
      const upiPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/;

      if (!upiPattern.test(upiId.trim())) {
        toast.error("Enter a valid demo UPI ID, e.g. demo@bank");
        return false;
      }
    }

    if (
      paymentMethod === "Credit Card" ||
      paymentMethod === "Debit Card"
    ) {
      if (cardName.trim().length < 3) {
        toast.error("Enter the cardholder name");
        return false;
      }

      if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ""))) {
        toast.error("Enter a 16-digit demo card number");
        return false;
      }

      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        toast.error("Enter expiry in MM/YY format");
        return false;
      }

      const [month, year] = cardExpiry.split("/");
      const expiryDate = new Date(
        2000 + Number(year),
        Number(month),
        0
      );

      if (expiryDate < new Date(new Date().getFullYear(), new Date().getMonth(), 1)) {
        toast.error("Card expiry date has passed");
        return false;
      }

      if (!/^\d{3,4}$/.test(cardCvv)) {
        toast.error("Enter a valid demo CVV");
        return false;
      }
    }

    if (paymentMethod === "Net Banking" && !bankName) {
      toast.error("Please select your bank");
      return false;
    }

    return true;
  };

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!user._id && !user.id) {
      toast.error("Please login before booking");
      navigate("/login");
      return;
    }

    if (!fullName.trim() || !phone.trim()) {
      toast.error("Please enter your name and phone number");
      return;
    }

    if (!/^\d{10}$/.test(phone.replace(/\D/g, ""))) {
      toast.error("Enter a valid 10-digit phone number");
      return;
    }

    if (!checkIn || !checkOut) {
      toast.error("Please select your travel dates");
      return;
    }

    if (checkIn < getToday() || nights <= 0) {
      toast.error("Please select valid check-in and check-out dates");
      return;
    }

    if (guests < 1 || guests > 6) {
      toast.error("Guests must be between 1 and 6");
      return;
    }

    if (!validatePayment()) return;

    try {
      setLoading(true);

      const res = await API.post("/bookings/create", {
        user: user._id || user.id,
        propertyId: property._id,
        fullName,
        phone,
        email,
        checkIn,
        checkOut,
        guests,
        paymentMethod,
      });

      if (!res.data.success) {
        throw new Error(res.data.message || "Booking failed");
      }

      const booking = res.data.booking;

      toast.success(
        paymentMethod === "Cash"
          ? "Reservation confirmed! Payment pending at property."
          : "Demo payment successful! Booking confirmed."
      );

      navigate("/my-bookings", {
        state: {
          newBooking: booking,
        },
      });

    } catch (err) {
      console.error("Booking error:", err);

      toast.error(
        err.response?.data?.message ||
        err.message ||
        "Booking Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingProperty) {
    return <h2 style={{ padding: "40px" }}>Loading...</h2>;
  }

  if (!property) {
    return <h2 style={{ padding: "40px" }}>Property Not Found</h2>;
  }

  return (
    <div className="booking-page">
      <div className="booking-container">

        <div className="booking-left">
          <img src={property.image} alt={property.title} />

          <h1>{property.title}</h1>
          <p>{property.location}</p>

          <h2>
            ₹ {property.price}
            <span>/Night</span>
          </h2>

          <div className="price-box">
            <div>
              <span>Number of Nights</span>
              <b>{Math.max(nights, 1)}</b>
            </div>

            <div>
              <span>Room Price</span>
              <b>₹ {roomAmount}</b>
            </div>

            <div>
              <span>Cleaning Fee</span>
              <b>₹ {cleaningFee}</b>
            </div>

            <div>
              <span>Service Fee</span>
              <b>₹ {serviceFee}</b>
            </div>

            <div>
              <span>GST (18%)</span>
              <b>₹ {gst}</b>
            </div>

            <hr />

            <div className="total">
              <span>Total</span>
              <b>₹ {total}</b>
            </div>
          </div>
        </div>

        <div className="booking-right">
          <form className="booking-form" onSubmit={handleBooking}>

            <h2>Complete Booking</h2>

            <label>Full Name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <label>Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />

            <label>Email</label>
            <input value={email} disabled />

            <label>Check In</label>
            <input
              type="date"
              min={getToday()}
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);
                if (checkOut && e.target.value >= checkOut) {
                  setCheckOut("");
                }
              }}
              required
            />

            <label>Check Out</label>
            <input
              type="date"
              min={checkIn || getToday()}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              required
            />

            <label>Guests</label>
            <input
              type="number"
              min="1"
              max="6"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              required
            />

            <h3>Payment Method</h3>

            <div className="payment-options">
              {[
                "UPI",
                "Credit Card",
                "Debit Card",
                "Net Banking",
                "Cash",
              ].map((method) => (
                <label
                  key={method}
                  className={
                    paymentMethod === method ? "selected" : ""
                  }
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                  />

                  {method === "Cash" ? "Cash at Property" : method}
                </label>
              ))}
            </div>

            {/* UPI DETAILS */}
            {paymentMethod === "UPI" && (
              <div className="payment-details">
                <h3>UPI Details</h3>

                <label>UPI ID</label>
                <input
                  type="text"
                  placeholder="example@bank"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  required
                />

                <p className="demo-note">
                  Demo payment only. Do not enter your real UPI PIN.
                </p>
              </div>
            )}

            {/* CREDIT / DEBIT CARD DETAILS */}
            {(paymentMethod === "Credit Card" ||
              paymentMethod === "Debit Card") && (
              <div className="payment-details">
                <h3>{paymentMethod} Details</h3>

                <label>Cardholder Name</label>
                <input
                  type="text"
                  placeholder="Name on card"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  required
                />

                <label>Demo Card Number</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength="16"
                  placeholder="16-digit demo number"
                  value={cardNumber}
                  onChange={(e) =>
                    setCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16))
                  }
                  required
                />

                <div className="card-fields">
                  <div>
                    <label>Expiry (MM/YY)</label>
                    <input
                      type="text"
                      maxLength="5"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, "").slice(0, 4);
                        if (value.length > 2) {
                          value = value.slice(0, 2) + "/" + value.slice(2);
                        }
                        setCardExpiry(value);
                      }}
                      required
                    />
                  </div>

                  <div>
                    <label>Demo CVV</label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength="4"
                      placeholder="CVV"
                      value={cardCvv}
                      onChange={(e) =>
                        setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                      }
                      required
                    />
                  </div>
                </div>

                <p className="demo-note">
                  Use fake demo details only. Card details are not stored.
                </p>
              </div>
            )}

            {/* NET BANKING */}
            {paymentMethod === "Net Banking" && (
              <div className="payment-details">
                <h3>Choose Your Bank</h3>

                <label>Select Bank</label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  required
                >
                  <option value="">Select Bank</option>
                  <option value="SBI">State Bank of India</option>
                  <option value="HDFC">HDFC Bank</option>
                  <option value="ICICI">ICICI Bank</option>
                  <option value="Axis">Axis Bank</option>
                  <option value="Kotak">Kotak Mahindra Bank</option>
                  <option value="Other">Other Bank</option>
                </select>

                <p className="demo-note">
                  Demo bank selection only. No banking password is required.
                </p>
              </div>
            )}

            {/* CASH */}
            {paymentMethod === "Cash" && (
              <div className="payment-details">
                <h3>Cash at Property</h3>
                <p>
                  Your reservation will be saved as confirmed.
                  Payment will remain pending until you pay at the property.
                </p>
              </div>
            )}

            <button type="submit" disabled={loading}>
              {loading
                ? "Processing..."
                : paymentMethod === "Cash"
                ? "Confirm Reservation"
                : "Pay & Confirm Booking"}
            </button>

            <p className="demo-note">
              TravelNest demo payment system. No real payment is processed.
            </p>

          </form>
        </div>

      </div>
    </div>
  );
}

export default Booking;
