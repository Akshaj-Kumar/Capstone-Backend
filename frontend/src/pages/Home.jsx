import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Heart, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import { petsApi, favouritesApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PetCard from '../components/PetCard';

const Home = () => {
  const [featuredPets, setFeaturedPets] = useState([]);
  const [userFavIds, setUserFavIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { isAuthenticated, isAdopter } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await petsApi.getAll({ limit: 6, status: 'available' });
        setFeaturedPets(res.data.pets || []);
      } catch (err) {
        console.error('Error fetching featured pets:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  useEffect(() => {
    if (isAuthenticated && isAdopter) {
      favouritesApi
        .getFavourites()
        .then((res) => {
          const ids = new Set((res.data.favourites || []).map((f) => f.pet?._id || f.pet));
          setUserFavIds(ids);
        })
        .catch(() => {});
    } else {
      setUserFavIds(new Set());
    }
  }, [isAuthenticated, isAdopter]);

  const speciesCategories = [
    { name: 'Dogs', icon: '🐶', slug: 'dog', count: 'Loving & Loyal' },
    { name: 'Cats', icon: '🐱', slug: 'cat', count: 'Playful & Cuddly' },
    { name: 'Rabbits', icon: '🐰', slug: 'rabbit', count: 'Gentle & Quiet' },
    { name: 'Birds', icon: '🦜', slug: 'bird', count: 'Vibrant & Cheerful' }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <div className="hero-pill">
              <Sparkles size={16} /> Every Pet Deserves A Loving Forever Home
            </div>
            <h1 className="hero-title">
              Find Your New <span className="highlight">Best Friend</span> & Companion Today.
            </h1>
            <p className="hero-subtitle">
              PawHome connects compassionate adopters with certified animal shelters.
              Browse hundreds of vaccinated, loving pets ready to bring happiness into your family.
            </p>

            {/* Quick Hero Search */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = searchQuery.trim();
                navigate(trimmed ? `/pets?search=${encodeURIComponent(trimmed)}` : '/pets');
              }}
              className="hero-search-box"
            >
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="Search dog, cat, retriever, puppy..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="hero-search-input"
              />
              <button type="submit" className="btn btn-primary hero-search-btn">
                Find Pets
              </button>
            </form>

            <div className="hero-stats-row">
              <div className="hero-stat-item">
                <span className="stat-number">500+</span>
                <span className="stat-label">Happy Adoptions</span>
              </div>
              <div className="stat-divider"></div>
              <div className="hero-stat-item">
                <span className="stat-number">40+</span>
                <span className="stat-label">Partner Shelters</span>
              </div>
              <div className="stat-divider"></div>
              <div className="hero-stat-item">
                <span className="stat-number">100%</span>
                <span className="stat-label">Health & Vax Checked</span>
              </div>
            </div>
          </div>

          <div className="hero-image-wrap">
            <img
              src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1000&q=80"
              alt="Two happy rescue dogs running together"
              className="hero-main-img"
            />
            <div className="floating-badge badge-top-right">
              <Heart size={20} fill="#ef4444" color="#ef4444" />
              <div>
                <strong>Over 200+ Pets</strong>
                <span>Waiting for love</span>
              </div>
            </div>
            <div className="floating-badge badge-bottom-left">
              <ShieldCheck size={20} className="text-success" />
              <div>
                <strong>Certified Health</strong>
                <span>Vaccinated & Neutered</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Species Categories */}
      <section className="container categories-section">
        <div className="section-header text-center">
          <h2 className="section-title">Explore by Animal Category</h2>
          <p className="section-subtitle">Choose the perfect pet companion that matches your lifestyle and home.</p>
        </div>

        <div className="categories-grid">
          {speciesCategories.map((cat) => (
            <Link key={cat.slug} to={`/pets?species=${cat.slug}`} className="category-card">
              <span className="cat-emoji">{cat.icon}</span>
              <h3 className="cat-name">{cat.name}</h3>
              <span className="cat-tagline">{cat.count}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Pets Section */}
      <section className="featured-section bg-alt">
        <div className="container">
          <div className="section-header-flex">
            <div>
              <span className="section-eyebrow">Meet Our Rescues</span>
              <h2 className="section-title">Pets Ready for Adoption</h2>
              <p className="section-subtitle">Every pet is examined by shelter vets and ready to meet you.</p>
            </div>
            <Link to="/pets" className="btn btn-outline view-all-btn">
              View All Pets <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Finding adorable pets near you...</p>
            </div>
          ) : featuredPets.length > 0 ? (
            <div className="pets-grid">
              {featuredPets.map((pet) => (
                <PetCard
                  key={pet._id}
                  pet={pet}
                  isInitiallyFavourited={userFavIds.has(pet._id)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No featured pets currently listed. Run the seed script or create a listing!</p>
            </div>
          )}
        </div>
      </section>

      {/* How Adoption Works */}
      <section className="container how-it-works-section">
        <div className="section-header text-center">
          <span className="section-eyebrow">Simple & Transparent</span>
          <h2 className="section-title">How PawHome Adoption Works</h2>
          <p className="section-subtitle">
            Our streamlined adoption process ensures loving homes and smooth transitions for pets.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">1</div>
            <h3>Search & Discover</h3>
            <p>Filter pets by species, breed, age, and vaccination status to find your ideal match.</p>
          </div>
          <div className="step-card">
            <div className="step-number">2</div>
            <h3>Submit Application</h3>
            <p>Fill out our simple digital adoption form with your home environment and pet experience.</p>
          </div>
          <div className="step-card">
            <div className="step-number">3</div>
            <h3>Shelter Review</h3>
            <p>The shelter reviews your application, answers questions, and schedules a meet-and-greet.</p>
          </div>
          <div className="step-card">
            <div className="step-number">4</div>
            <h3>Welcome Home</h3>
            <p>Once approved, bring your furry friend home and start making unforgettable memories!</p>
          </div>
        </div>
      </section>

      {/* Shelter CTA Banner */}
      <section className="shelter-cta-section">
        <div className="container cta-banner">
          <div className="cta-content">
            <h2>Are You An Animal Shelter or Rescue Group?</h2>
            <p>
              Partner with PawHome to showcase your animals to thousands of loving families in your region.
              Manage pet listings, receive verified adoption applications, and view real-time adoption metrics.
            </p>
            <div className="cta-actions">
              <Link to="/register" className="btn btn-light">
                Register Your Shelter
              </Link>
              <Link to="/login" className="btn btn-outline-light">
                Shelter Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
