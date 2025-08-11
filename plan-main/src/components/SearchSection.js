import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

const categories = [
  { name: 'Photography', image: process.env.PUBLIC_URL + '/images/photography.jpg' },
  { name: 'Food', image: process.env.PUBLIC_URL + '/images/food.jpg' },
  { name: 'Music', image: process.env.PUBLIC_URL + '/images/music.jpg' },
  { name: 'Catering', image: process.env.PUBLIC_URL + '/images/catering.jpg' },
  { name: 'Venue', image: process.env.PUBLIC_URL + '/images/venue.jpg' },
  { name: 'Return Gift', image: process.env.PUBLIC_URL + '/images/gifts.jpg' },
  { name: 'Travel', image: process.env.PUBLIC_URL + '/images/travel.jpg' },
  { name: 'DJ', image: process.env.PUBLIC_URL + '/images/dj.jpg' },
  { name: 'Cakes & Bakery', image: process.env.PUBLIC_URL + '/images/cakes.jpg' },
  { name: 'Decoration', image: process.env.PUBLIC_URL + '/images/decoration.jpg' },
  { name: 'Orchestra', image: process.env.PUBLIC_URL + '/images/orchestra.jpg' },
  { name: 'Wedding', image: process.env.PUBLIC_URL + '/images/wedding.jpg' },
  { name: 'Beautician', image: process.env.PUBLIC_URL + '/images/beautician.jpg' },
  { name: 'Other', image: process.env.PUBLIC_URL + '/images/other.jpg' }
];

const SearchSection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCategoryClick = (categoryName) => {
    navigate(`/category/${categoryName}`);
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: direction === 'left' ? -200 : 200, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (container) {
      let count = 0;
      const interval = setInterval(() => {
        if (count < 3) {
          container.scrollBy({ left: 100, behavior: 'smooth' });
          count++;
        } else {
          clearInterval(interval);
        }
      }, 800);
    }
  }, []);

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      .scroll-container::-webkit-scrollbar { display: none; }
      .scroll-container { scrollbar-width: none; -ms-overflow-style: none; }

      .scroll-item:hover {
        transform: scale(1.05);
        box-shadow: 0 10px 20px rgba(0,0,0,0.15);
      }

      @media (max-width: 768px) {
        .scroll-arrows { display: none !important; }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <div className="bg-light py-4 position-relative">
      <div className="container">
        <h4 className="text-center text-primary fw-semibold mb-3">Explore All Categories</h4>

        <div className="d-flex justify-content-center mb-4">
          <input
            type="text"
            placeholder="Search categories..."
            className="form-control"
            style={{
              maxWidth: '400px',
              fontSize: '14px',
              padding: '10px 16px',
              borderRadius: '20px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
              border: '1px solid #ccc',
            }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="d-flex align-items-center position-relative">
          {/* Left Arrow */}
          <button
            className="btn btn-sm btn-outline-secondary rounded-circle position-absolute start-0 scroll-arrows"
            style={{ zIndex: 2, width: '30px', height: '30px', fontSize: '1rem' }}
            onClick={() => scroll('left')}
          >
            ‹
          </button>

          {/* Scrollable Category List */}
          <div
            ref={scrollRef}
            className="scroll-container d-flex overflow-auto gap-3 px-2 py-2 w-100"
            style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
          >
            {filteredCategories.map((cat, index) => (
              <div
                key={index}
                className="scroll-item bg-white rounded-4 shadow-sm text-center p-3 flex-shrink-0"
                style={{
                  width: '140px',
                  scrollSnapAlign: 'start',
                  cursor: 'pointer',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                }}
                onClick={() => handleCategoryClick(cat.name)}
              >
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    margin: '0 auto 10px auto',
                    border: '2px solid #007bff',
                  }}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="img-fluid"
                    style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                    onError={(e) => (e.target.style.display = 'none')}
                  />
                </div>
                <small className="text-dark fw-semibold">{cat.name}</small>
              </div>
            ))}
          </div>

          {/* Right Arrow */}
          <button
            className="btn btn-sm btn-outline-secondary rounded-circle position-absolute end-0 scroll-arrows"
            style={{ zIndex: 2, width: '30px', height: '30px', fontSize: '1rem' }}
            onClick={() => scroll('right')}
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchSection;
