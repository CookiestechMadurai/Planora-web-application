import React, { useState } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import 'bootstrap/dist/css/bootstrap.min.css';

const cities = [
  { name: 'Chennai', image: `${process.env.PUBLIC_URL}/images/chennai.jpg` },
  { name: 'Madurai', image: `${process.env.PUBLIC_URL}/images/madurai.jpg` },
  { name: 'Kanchi', image: `${process.env.PUBLIC_URL}/images/kanchi.jpg` },
  { name: 'Thanjavur', image: `${process.env.PUBLIC_URL}/images/thanjavur.jpg` },
  { name: 'Coimbatore', image: `${process.env.PUBLIC_URL}/images/coimbatore.jpg` },
  { name: 'Tirunelveli', image: `${process.env.PUBLIC_URL}/images/tirunelveli.jpg` },
  { name: 'Trichy', image: `${process.env.PUBLIC_URL}/images/trichy.jpg` },
  { name: 'Hosur', image: `${process.env.PUBLIC_URL}/images/hosur.jpg` },
  { name: 'Kodaikanal', image: `${process.env.PUBLIC_URL}/images/kodaikanal.jpg` },
  { name: 'Thoothukudi', image: `${process.env.PUBLIC_URL}/images/kodaikanal.jpg` },
];

const PopularCities = () => {
  const [results, setResults] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');

  const handleCityClick = async (cityName) => {
    setSelectedCity(cityName);
    try {
      const q = query(collection(db, 'postorder'), where('location', '==', cityName));
      const snap = await getDocs(q);
      setResults(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching companies by city:', error);
    }
  };

  return (
    <div className="container py-5 bg-light">
      <h2 className="text-center mb-5 text-primary fw-bold">Popular Cities</h2>

      <div className="row justify-content-center gy-4">
        {cities.map((city, idx) => (
          <div key={idx} className="col-6 col-sm-4 col-md-3 col-lg-2 d-flex justify-content-center">
            <motion.div
              className="text-center p-3 rounded shadow-sm w-100"
              style={{
                backgroundColor: selectedCity === city.name ? '#4CAF50' : '#ffffff',
                cursor: 'pointer',
                maxWidth: '140px',
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              onClick={() => handleCityClick(city.name)}
            >
              <div style={styles.hexagon}>
                <img
                  src={city.image}
                  alt={city.name}
                  style={styles.cityImage}
                  onError={(e) => (e.target.style.display = 'none')}
                />
              </div>
              <p
                className="fw-bold mt-2 mb-0"
                style={{
                  color: selectedCity === city.name ? '#ffffff' : '#003f66',
                  fontSize: '14px',
                }}
              >
                {city.name}
              </p>
            </motion.div>
          </div>
        ))}
      </div>

      {selectedCity && (
        <div className="mt-5">
          <h3 className="text-center text-primary fw-bold mb-4">
            Companies in {selectedCity}
          </h3>
          {results.length === 0 ? (
            <p className="text-center text-muted fst-italic">
              No companies found in {selectedCity}
            </p>
          ) : (
            <div className="row gx-4 gy-4">
              {results.map((company) => (
                <div key={company.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
                  <Link to={`/company/${company.id}`} className="text-decoration-none">
                    <motion.div
                      className="p-3 rounded shadow-sm h-100 d-flex flex-column align-items-center"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      style={{ backgroundColor: '#fff' }}
                    >
                      <img
                        src={company.image || `${process.env.PUBLIC_URL}/images/default.jpg`}
                        alt={company.businessname}
                        className="img-fluid rounded mb-2"
                        style={{
                          height: '120px',
                          objectFit: 'cover',
                          width: '100%',
                        }}
                        onError={(e) => (e.target.style.display = 'none')}
                      />
                      <h5 className="text-primary fw-bold text-center text-truncate w-100 mb-1">
                        {company.businessname || 'No Name'}
                      </h5>
                      <p className="text-muted small text-center mb-0">
                        {company.location || 'Unknown Location'}
                      </p>
                    </motion.div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  hexagon: {
    width: '100px',
    height: '87px',
    clipPath: 'polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto',
  },
  cityImage: {
    width: '100px',
    height: '87px',
    objectFit: 'cover',
  },
};

export default PopularCities;
