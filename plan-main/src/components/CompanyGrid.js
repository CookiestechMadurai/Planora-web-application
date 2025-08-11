import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const CompanyGrid = () => {
  const [companies, setCompanies] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDocs(collection(db, 'postorder'));
        const list = snap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter((item, index, self) =>
            index === self.findIndex(t =>
              (t.businessname?.toLowerCase() === item.businessname?.toLowerCase()) &&
              (t.image === item.image)
            )
          )
          .sort((a, b) =>
            (a.businessname || '').toLowerCase().localeCompare((b.businessname || '').toLowerCase())
          );
        setCompanies(list);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  const totalPages = Math.ceil(companies.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentCompanies = companies.slice(startIndex, startIndex + itemsPerPage);

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.heading}>Discover Top Vendors</h2>

      <div style={styles.gridContainer}>
        {currentCompanies.map(c => (
          <div
            key={c.id}
            style={styles.card}
            className="vendor-card"
            onClick={() => navigate(`/company/${c.id}`)}
          >
            <div style={styles.imageWrapper}>
              <img
                src={c.image || '/images/default.jpg'}
                alt={c.businessname}
                style={styles.image}
                loading="lazy"
                onError={e => (e.currentTarget.style.display = 'none')}
              />
            </div>
            <div style={styles.details}>
              <h3 style={styles.name}>{c.businessname || 'Unknown'}</h3>
              <button style={styles.viewButton}>View Details</button>
            </div>
          </div>
        ))}
      </div>

      <div style={styles.pagination}>
        <button onClick={handlePrev} disabled={currentPage === 1} style={styles.pageButton}>
          Previous
        </button>
        <span style={styles.pageInfo}>Page {currentPage} of {totalPages}</span>
        <button onClick={handleNext} disabled={currentPage === totalPages} style={styles.pageButton}>
          Next
        </button>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    background: 'linear-gradient(to right, #f0f4ff, #e1f4ff)',
    padding: '40px 20px',
    minHeight: '100vh',
  },
  heading: {
    color: '#003f66',
    textAlign: 'center',
    fontSize: '28px',
    fontWeight: 700,
    marginBottom: '30px',
  },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '25px',
    justifyItems: 'center',
  },
  card: {
    background: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)',
    cursor: 'pointer',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    width: '200px',
    height: '280px',
  },
  imageWrapper: {
    width: '100%',
    height: '150px',
    overflow: 'hidden',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.5s ease',
  },
  details: {
    padding: '15px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    flex: 1,
    width: '100%',
  },
  name: {
    color: '#003f66',
    fontSize: '16px',
    fontWeight: 600,
    marginBottom: '10px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  viewButton: {
    backgroundColor: '#003f66',
    color: '#ffffff',
    padding: '8px 14px',
    borderRadius: '20px',
    border: 'none',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'background-color 0.3s, transform 0.3s',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: '30px',
    gap: '15px',
  },
  pageButton: {
    backgroundColor: '#003f66',
    color: '#ffffff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'background-color 0.3s ease',
  },
  pageInfo: {
    fontSize: '16px',
    color: '#003f66',
    fontWeight: 600,
  }
};

// Add hover effects via CSS block
const extraStyles = `
  .vendor-card:hover {
    transform: translateY(-8px) scale(1.02);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.2);
  }
  .vendor-card:hover img {
    transform: scale(1.1);
  }
  .vendor-card:hover button {
    background-color: #005080;
    transform: scale(1.05);
  }
`;

const styleSheet = document.createElement('style');
styleSheet.type = 'text/css';
styleSheet.innerText = extraStyles;
document.head.appendChild(styleSheet);

export default CompanyGrid;
