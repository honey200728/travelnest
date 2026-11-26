import "./Properties.css";
import { useLocation } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import PropertyCard from "../../components/PropertyCard/PropertyCard";
import API from "../../services/api";

function Properties() {
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const searchLocation = (params.get("location") || "").trim();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await API.get("/properties");

        if (active) {
          setProperties(res.data.properties || []);
        }
      } catch (err) {
        console.error("Failed to fetch properties:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load properties. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProperties();

    return () => {
      active = false;
    };
  }, []);

  const filteredProperties = useMemo(() => {
    return properties.filter((item) =>
      (item.location || "")
        .toLowerCase()
        .includes(searchLocation.toLowerCase())
    );
  }, [properties, searchLocation]);

  return (
    <>
      <Navbar />

      <div className="properties-page">
        <h1>Available Properties</h1>

        <p>{filteredProperties.length} Properties Found</p>

        {loading && <h2>Loading Properties...</h2>}

        {!loading && error && (
          <div>
            <h2>{error}</h2>
            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="properties-grid">
            {filteredProperties.length > 0 ? (
              filteredProperties.map((property) => (
                <PropertyCard
                  key={property._id}
                  property={property}
                />
              ))
            ) : (
              <h2>No Properties Found</h2>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default Properties;