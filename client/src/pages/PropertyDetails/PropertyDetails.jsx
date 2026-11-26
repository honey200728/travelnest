
import "./PropertyDetails.css";

import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import API from "../../services/api";

import {
  FaMapMarkerAlt,
  FaStar,
  FaWifi,
  FaSwimmingPool,
  FaParking,
  FaSnowflake,
  FaTv,
} from "react-icons/fa";

function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [guests, setGuests] = useState(1);

  useEffect(() => {
    let active = true;

    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");
        setProperty(null);

        const res = await API.get(`/properties/${id}`);

        if (active) {
          if (res.data.success && res.data.property) {
            setProperty(res.data.property);
          } else {
            setError("Property Not Found");
          }
        }
      } catch (err) {
        console.error("Property details error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load property details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchProperty();
    } else {
      setError("Invalid Property ID");
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [id]);

  const handleReserve = () => {
    if (!property?._id) return;

    navigate(`/booking/${property._id}`, {
      state: {
        guests,
      },
    });
  };

  if (loading) {
    return (
      <h2 style={{ padding: "40px" }}>
        Loading Property Details...
      </h2>
    );
  }

  if (error || !property) {
    return (
      <div style={{ padding: "40px" }}>
        <h2>{error || "Property Not Found"}</h2>

        <button onClick={() => navigate("/properties")}>
          Back to Properties
        </button>
      </div>
    );
  }

  return (
    <div className="property-details-page">
      <div className="banner">
        <img
          src={property.image}
          alt={property.title}
        />
      </div>

      <div className="details-container">
        <div className="left">
          <h1>{property.title}</h1>

          <p className="location">
            <FaMapMarkerAlt />
            {property.location}
          </p>

          <div className="rating">
            <FaStar />
            {property.rating}
          </div>

          <h2>
            ₹ {property.price}
            <span>/night</span>
          </h2>

          <h3>Description</h3>

          <p>
            {property.description || "No description available."}
          </p>

          <h3>Amenities</h3>

          <div className="amenities">
            <div>
              <FaWifi />
              Free Wifi
            </div>

            <div>
              <FaSwimmingPool />
              Swimming Pool
            </div>

            <div>
              <FaParking />
              Free Parking
            </div>

            <div>
              <FaSnowflake />
              Air Conditioning
            </div>

            <div>
              <FaTv />
              Smart TV
            </div>
          </div>
        </div>

        <div className="right">
          <div className="booking-card">
            <h1>
              ₹ {property.price}
              <span>/night</span>
            </h1>

            <div className="guest-box">
              <label>Guests</label>

              <select
                value={guests}
                onChange={(e) =>
                  setGuests(Number(e.target.value))
                }
              >
                {[1, 2, 3, 4, 5, 6].map((number) => (
                  <option key={number} value={number}>
                    {number} {number === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="reserve-btn"
              onClick={handleReserve}
            >
              Reserve Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetails;
