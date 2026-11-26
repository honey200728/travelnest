
import "./PropertyCard.css";

import {
  FaHeart,
  FaRegHeart,
  FaStar,
  FaMapMarkerAlt,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";

function PropertyCard({ property }) {
  const navigate = useNavigate();

  const {
    addToWishlist,
    removeFromWishlist,
    isWishlisted,
  } = useWishlist();

  // Always use the actual MongoDB ID
  const propertyId = property._id;

  const favourite = propertyId
    ? isWishlisted(propertyId)
    : false;

  const toggleWishlist = () => {
    if (!propertyId) return;

    if (favourite) {
      removeFromWishlist(propertyId);
    } else {
      addToWishlist({
        ...property,
        id: propertyId,
      });
    }
  };

  const openProperty = () => {
    if (!propertyId) {
      console.error("Property is missing its MongoDB ID");
      return;
    }

    navigate(`/property/${propertyId}`);
  };

  return (
    <div className="property-card">
      <div className="property-image">
        <img
          src={property.image}
          alt={property.title}
        />

        <button
          className="heart-btn"
          onClick={toggleWishlist}
          type="button"
        >
          {favourite ? (
            <FaHeart color="red" />
          ) : (
            <FaRegHeart />
          )}
        </button>
      </div>

      <div className="property-details">
        <div className="property-top">
          <h3>{property.title}</h3>

          <span>
            <FaStar />
            {property.rating}
          </span>
        </div>

        <p>
          <FaMapMarkerAlt />
          {property.location}
        </p>

        <h2>
          ₹ {property.price}
          <span>/night</span>
        </h2>

        <button
          className="details-btn"
          onClick={openProperty}
          type="button"
          disabled={!propertyId}
        >
          View Details
        </button>
      </div>
    </div>
  );
}

export default PropertyCard;
