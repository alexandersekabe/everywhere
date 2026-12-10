import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

function App() {
  const [countries, setCountries] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [towns, setTowns] = useState([]);
  const [listings, setListings] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedTown, setSelectedTown] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedListing, setSelectedListing] = useState(null);
  const [listingReviews, setListingReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [authUser, setAuthUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [sortBy, setSortBy] = useState('latest');
  const [listingFormOpen, setListingFormOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [hostListings, setHostListings] = useState([]);
  const [adminSettings, setAdminSettings] = useState(null);
  const [adminListings, setAdminListings] = useState([]);
  const [adminSubscriptions, setAdminSubscriptions] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('everywhere_access_token');
    if (!token) return;

    fetch(`${API_BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => setAuthUser(data.user))
      .catch(() => localStorage.removeItem('everywhere_access_token'));
  }, []);

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/locations/countries`);
        if (!response.ok) throw new Error('Unable to load countries');
        const data = await response.json();
        setCountries(data);
        if (data.length > 0) {
          setSelectedCountry(String(data[0].id));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadCountries();
  }, []);

  useEffect(() => {
    if (!selectedCountry) {
      setProvinces([]);
      setSelectedProvince('');
      return;
    }

    const loadProvinces = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/locations/provinces?countryId=${selectedCountry}`);
        if (!response.ok) throw new Error('Unable to load provinces');
        const data = await response.json();
        setProvinces(data);
        setSelectedProvince(data.length > 0 ? String(data[0].id) : '');
      } catch (err) {
        setError(err.message);
      }
    };

    loadProvinces();
  }, [selectedCountry]);

  useEffect(() => {
    if (!selectedProvince) {
      setTowns([]);
      setSelectedTown('');
      return;
    }

    const loadTowns = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/locations/towns?provinceId=${selectedProvince}`);
        if (!response.ok) throw new Error('Unable to load towns');
        const data = await response.json();
        setTowns(data);
        setSelectedTown(data.length > 0 ? String(data[0].id) : '');
      } catch (err) {
        setError(err.message);
      }
    };

    loadTowns();
  }, [selectedProvince]);

  useEffect(() => {
    if (!selectedTown) {
      setListings([]);
      return;
    }

    const loadListings = async () => {
      try {
        setLoading(true);
        const url = selectedType === 'all'
          ? `${API_BASE}/api/listings/search?townId=${selectedTown}`
          : `${API_BASE}/api/listings/search?townId=${selectedTown}&type=${selectedType}`;

        const response = await fetch(url);
        if (!response.ok) throw new Error('Unable to load listings');
        const data = await response.json();
        setListings(data);
      } catch (err) {
        setError(err.message);
        setListings([]);
      } finally {
        setLoading(false);
      }
    };

    loadListings();
  }, [selectedTown, selectedType]);

  const categorizedListings = useMemo(() => {
    const grouped = {
      accommodation: [],
      conference_venue: [],
      activity: [],
    };

    listings.forEach((item) => {
      if (grouped[item.type]) {
        grouped[item.type].push(item);
      }
    });

    return grouped;
  }, [listings]);

  const summary = useMemo(() => {
    const accommodationCount = listings.filter((item) => item.type === 'accommodation').reduce((sum, item) => sum + Number(item.beds || 0), 0);
    const conferenceCount = listings.filter((item) => item.type === 'conference_venue').length;
    const attractionCount = listings.filter((item) => item.type === 'activity').length;

    return {
      beds: accommodationCount || listings.filter((item) => item.type === 'accommodation').length,
      conference: conferenceCount,
      attractions: attractionCount,
    };
  }, [listings]);

  const selectedCountryName = countries.find((item) => String(item.id) === String(selectedCountry))?.name || 'your destination';
  const selectedProvinceName = provinces.find((item) => String(item.id) === String(selectedProvince))?.name || 'this region';
  const selectedTownName = towns.find((item) => String(item.id) === String(selectedTown))?.name || 'your selected town';

  const getListingMedia = (item) => {
    const baseMedia = [
      item.image_url || item.image || 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
      item.image_url_2 || 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
      item.image_url_3 || 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    ];

    if (item.video_url) {
      baseMedia.splice(1, 0, item.video_url);
    }

    return baseMedia.filter(Boolean);
  };

  const getListingImage = (item) => {
    if (item.image_url || item.image) return item.image_url || item.image;

    const fallbacks = {
      accommodation: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85',
      conference_venue: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=85',
      activity: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=1200&q=85',
    };

    return fallbacks[item.type] || fallbacks.accommodation;
  };

  const tabs = [
    { type: 'all', label: 'Home' },
    { type: 'accommodation', label: 'Beds', title: 'Beds & stays', blurb: 'Comfortable stays and guest-ready homes' },
    { type: 'conference_venue', label: 'Meetings', title: 'Conference & meeting spaces', blurb: 'Spaces for retreats, workshops, and business events' },
    { type: 'activity', label: 'Attractions', title: 'Tourist attractions', blurb: 'Unique local experiences travellers can enjoy' },
  ];
  const activeTab = tabs.find((tab) => tab.type === selectedType) || tabs[0];
  const isHome = selectedType === 'all';

  const sortOptions = [
    { value: 'latest', label: 'Latest' },
    { value: 'popular', label: 'Popular' },
    { value: 'price_low', label: 'Price: low to high' },
    { value: 'price_high', label: 'Price: high to low' },
  ];

  const visibleListings = useMemo(() => {
    const base = selectedType === 'all'
      ? [...categorizedListings.accommodation, ...categorizedListings.conference_venue, ...categorizedListings.activity]
      : [...(categorizedListings[selectedType] || [])];
    const created = (item) => new Date(item.created_at || 0).getTime();
    const price = (item) => Number(item.base_price || 0);
    const popularity = (item) => Number(item.rating || 0) * Number(item.review_count || 0);

    if (isHome) return base;
    const sorters = {
      latest: (a, b) => created(b) - created(a),
      popular: (a, b) => popularity(b) - popularity(a) || created(b) - created(a),
      price_low: (a, b) => price(a) - price(b),
      price_high: (a, b) => price(b) - price(a),
    };
    return base.sort(sorters[sortBy]);
  }, [categorizedListings, selectedType, sortBy, isHome]);

  const featuredListings = useMemo(() => {
    return [...listings]
      .sort((a, b) => Number(b.base_price || 0) - Number(a.base_price || 0))
      .slice(0, 3);
  }, [listings]);

  const carouselItems = useMemo(() => {
    return featuredListings.length > 0 ? featuredListings : [
      {
        id: 'default-1',
        title: 'Scenic stay in the mountains',
        description: 'Relax in a premium escape with flexible hosting options',
        image_url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
      },
      {
        id: 'default-2',
        title: 'Executive meeting venue',
        description: 'Ideal for workshops, strategy sessions, and retreats',
        image_url: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
      },
      {
        id: 'default-3',
        title: 'Cultural attraction',
        description: 'Discover local flavours, history, and memorable experiences',
        image_url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
      },
    ];
  }, [featuredListings]);

  useEffect(() => {
    if (carouselItems.length < 2) return;
    const timer = setInterval(() => {
      setActiveCarouselIndex((prev) => (prev + 1) % carouselItems.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [carouselItems.length]);

  useEffect(() => {
    if (!selectedListing) return;

    const controller = new AbortController();
    setActiveGalleryIndex(0);
    setReviewsLoading(true);
    setReviewError('');

    fetch(`${API_BASE}/api/listings/${selectedListing.id}/reviews`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Unable to load reviews.')))
      .then((reviews) => {
        setListingReviews(reviews);
        const ownReview = reviews.find((review) => Number(review.user_id) === Number(authUser?.id));
        setReviewRating(ownReview?.rating || 5);
        setReviewComment(ownReview?.comment || '');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setReviewError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setReviewsLoading(false);
      });

    return () => controller.abort();
  }, [selectedListing, authUser?.id]);

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthError('');
    setAuthOpen(true);
  };

  const handleAuth = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      email: form.get('email'),
      password: form.get('password'),
      ...(authMode === 'register' ? { fullName: form.get('fullName') } : {}),
    };

    try {
      setAuthBusy(true);
      setAuthError('');
      const response = await fetch(`${API_BASE}/api/auth/${authMode === 'register' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to sign in.');

      localStorage.setItem('everywhere_access_token', data.token);
      setAuthUser(data.user);
      setAuthOpen(false);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const signOut = () => {
    localStorage.removeItem('everywhere_access_token');
    setAuthUser(null);
  };

  const submitReview = async (event) => {
    event.preventDefault();
    if (!selectedListing) return;

    const token = localStorage.getItem('everywhere_access_token');
    if (!token) {
      openAuth('login');
      return;
    }

    try {
      setReviewBusy(true);
      setReviewError('');
      const response = await fetch(`${API_BASE}/api/listings/${selectedListing.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to save your review.');

      const savedReview = {
        ...data,
        full_name: authUser.fullName,
      };
      const nextReviews = [
        savedReview,
        ...listingReviews.filter((review) => Number(review.user_id) !== Number(authUser.id)),
      ];
      const nextRating = nextReviews.reduce((sum, review) => sum + Number(review.rating), 0) / nextReviews.length;
      const updatedListing = {
        ...selectedListing,
        rating: Number(nextRating.toFixed(1)),
        review_count: nextReviews.length,
      };

      setListingReviews(nextReviews);
      setSelectedListing(updatedListing);
      setListings((current) => current.map((listing) => listing.id === updatedListing.id ? updatedListing : listing));
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewBusy(false);
    }
  };

  const startBooking = () => {
    if (!authUser) {
      openAuth('login');
      return;
    }
    setBookingOpen(true);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <div className="brand-mark">E</div>
          <div>
            <p className="brand-title">Everywhere</p>
            <p className="brand-subtitle">Discover stays, meetings, and places to explore</p>
          </div>
        </div>
        <nav className="topbar-tabs" aria-label="Sections">
          {tabs.map((tab) => (
            <button
              key={tab.type}
              type="button"
              className={tab.type === selectedType ? 'tab active' : 'tab'}
              aria-current={tab.type === selectedType ? 'page' : undefined}
              onClick={() => setSelectedType(tab.type)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="topbar-actions">
          {authUser ? (
            <>
              <button className="account-button" type="button" onClick={() => { if (authUser.role === 'admin') setAdminOpen(true); else setListingFormOpen(true); }}>
                {authUser.role === 'admin' ? '⚙️ Admin' : '📋 My Listings'} · {authUser.fullName.split(' ')[0]}
              </button>
              <button className="account-button" type="button" onClick={signOut}>Sign out</button>
            </>
          ) : (
            <button className="account-button" type="button" onClick={() => openAuth('login')}>Sign in</button>
          )}
        </div>
      </header>

      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Curated travel and event discovery</p>
          <h1>Find beds, conference space, and attractions in one place.</h1>
          <p className="hero-text">
            Search by country, province, and town to uncover comfortable stays, professional meeting venues, and memorable local experiences.
          </p>
          <div className="summary-grid">
            <article className="summary-card">
              <span className="summary-title">Beds available</span>
              <strong>{summary.beds}</strong>
              <p>Comfortable stays and guest-ready homes</p>
            </article>
            <article className="summary-card">
              <span className="summary-title">Conference hosting</span>
              <strong>{summary.conference}</strong>
              <p>Spaces for retreats, workshops, and business events</p>
            </article>
            <article className="summary-card">
              <span className="summary-title">Tourist attractions</span>
              <strong>{summary.attractions}</strong>
              <p>Unique local experiences travellers can enjoy</p>
            </article>
          </div>
        </div>

        <div className="hero-panel">
          <div className="control-group">
            <label>Country</label>
            <select value={selectedCountry} onChange={(event) => {
              setSelectedCountry(event.target.value);
              setSelectedProvince('');
              setSelectedTown('');
              setListings([]);
            }}>
              {countries.map((country) => (
                <option key={country.id} value={country.id}>{country.name}</option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label>Province</label>
            <select value={selectedProvince} onChange={(event) => {
              setSelectedProvince(event.target.value);
              setSelectedTown('');
              setListings([]);
            }}>
              {provinces.map((province) => (
                <option key={province.id} value={province.id}>{province.name}</option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label>Town</label>
            <select value={selectedTown} onChange={(event) => setSelectedTown(event.target.value)}>
              {towns.map((town) => (
                <option key={town.id} value={town.id}>{town.name}</option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label>Focus</label>
            <select value={selectedType} onChange={(event) => setSelectedType(event.target.value)}>
              <option value="all">All experiences</option>
              <option value="accommodation">Beds & stays</option>
              <option value="conference_venue">Conference hosting</option>
              <option value="activity">Tourist attractions</option>
            </select>
          </div>
        </div>
      </section>

      {isHome && <section className="featured-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Top rated this week</p>
            <h2>Featured picks for your next trip</h2>
          </div>
        </div>

        <div className="carousel-shell">
          <div className="carousel-track" style={{ transform: `translateX(-${activeCarouselIndex * 100}%)` }}>
            {carouselItems.map((item) => (
              <article key={item.id} className="carousel-slide">
                <img src={item.image_url || item.image || 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80'} alt={item.title} />
                <div className="carousel-content">
                  <p className="featured-label">{item.type === 'conference_venue' ? 'Conference' : item.type === 'activity' ? 'Attraction' : 'Stay'}</p>
                  <h3>{item.title}</h3>
                  <p>{item.description || 'A curated local experience tailored to your trip.'}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="carousel-dots">
            {carouselItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={index === activeCarouselIndex ? 'dot active' : 'dot'}
                onClick={() => setActiveCarouselIndex(index)}
              />
            ))}
          </div>
        </div>
      </section>}

      {selectedListing && (
        <div className="modal-backdrop" onClick={() => setSelectedListing(null)}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" type="button" onClick={() => setSelectedListing(null)}>×</button>
            <div className="gallery-panel">
              {(() => {
                const media = getListingMedia(selectedListing);
                const activeMedia = media[activeGalleryIndex] || media[0];
                return (
                  <>
                    {activeMedia?.includes('youtube.com') || activeMedia?.includes('youtu.be') ? (
                      <iframe
                        src={activeMedia}
                        title={selectedListing.title}
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                      />
                    ) : (
                      <img src={activeMedia} alt={selectedListing.title} />
                    )}
                    {media.length > 1 && (
                      <div className="gallery-thumbnails">
                        {media.map((item, index) => (
                          <button
                            key={`${selectedListing.id}-${index}`}
                            type="button"
                            className={index === activeGalleryIndex ? 'thumb active' : 'thumb'}
                            onClick={() => setActiveGalleryIndex(index)}
                          >
                            {item.includes('youtube.com') || item.includes('youtu.be') ? 'Video' : `0${index + 1}`}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
            <div className="modal-body">
              <p className="eyebrow">{selectedListing.type === 'conference_venue' ? 'Conference hosting' : selectedListing.type === 'activity' ? 'Tourist attraction' : 'Stay'}</p>
              <h3>{selectedListing.title}</h3>
              <p>{selectedListing.description}</p>
              <div className="detail-badges">
                {selectedListing.type === 'accommodation' && (
                  <>
                    <span>{selectedListing.beds || 0} beds</span>
                    <span>{selectedListing.bedrooms || 0} bedrooms</span>
                    <span>{selectedListing.bathrooms || 0} bathrooms</span>
                  </>
                )}
                {selectedListing.type === 'conference_venue' && (
                  <>
                    <span>{selectedListing.seating_capacity || 0} seats</span>
                    <span>{selectedListing.has_projector ? 'Projector' : 'No projector'}</span>
                    <span>{selectedListing.has_sound_system ? 'Sound system' : 'Basic audio'}</span>
                  </>
                )}
                {selectedListing.type === 'activity' && (
                  <>
                    <span>{selectedListing.duration_minutes || 0} mins</span>
                    <span>{selectedListing.max_group_size || 0} max group</span>
                    <span>{selectedListing.includes_food ? 'Food included' : 'Bring your own'}</span>
                  </>
                )}
              </div>
              <section className="reviews-section">
                <div className="reviews-heading">
                  <div>
                    <p className="eyebrow">Traveller feedback</p>
                    <h4>Reviews & ratings</h4>
                  </div>
                  {Number(selectedListing.review_count) > 0 && (
                    <strong>★ {Number(selectedListing.rating).toFixed(1)}</strong>
                  )}
                </div>

                {reviewsLoading ? (
                  <p className="reviews-empty">Loading reviews…</p>
                ) : listingReviews.length > 0 ? (
                  <div className="review-list">
                    {listingReviews.map((review) => (
                      <article className="review-item" key={review.id}>
                        <div>
                          <strong>{review.full_name}</strong>
                          <span className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                            {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                          </span>
                        </div>
                        <p>{review.comment}</p>
                        <small>{new Date(review.created_at).toLocaleDateString()}</small>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="reviews-empty">No reviews yet. Be the first to share your experience.</p>
                )}

                {authUser ? (
                  <form className="review-form" onSubmit={submitReview}>
                    <fieldset>
                      <legend>{listingReviews.some((review) => Number(review.user_id) === Number(authUser.id)) ? 'Update your rating' : 'Rate this listing'}</legend>
                      <div className="rating-picker" aria-label="Rating">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            type="button"
                            className={rating <= reviewRating ? 'selected' : ''}
                            aria-label={`${rating} star${rating === 1 ? '' : 's'}`}
                            aria-pressed={reviewRating === rating}
                            onClick={() => setReviewRating(rating)}
                          >★</button>
                        ))}
                      </div>
                    </fieldset>
                    <textarea
                      rows="3"
                      minLength="5"
                      maxLength="1000"
                      required
                      value={reviewComment}
                      onChange={(event) => setReviewComment(event.target.value)}
                      placeholder="Share what travellers should know"
                    />
                    {reviewError && <p className="form-error">{reviewError}</p>}
                    <button type="submit" disabled={reviewBusy}>
                      {reviewBusy ? 'Saving…' : 'Save review'}
                    </button>
                  </form>
                ) : (
                  <button className="review-sign-in" type="button" onClick={() => openAuth('login')}>Sign in to write a review</button>
                )}
              </section>
              <div className="modal-footer">
                <div>
                  <p className="price">R {Number(selectedListing.base_price || 0).toLocaleString()}</p>
                  <p className="model">{selectedListing.price_model || 'Flexible pricing'}</p>
                </div>
                <button type="button" className="book-now" onClick={() => {
                  startBooking();
                  setSelectedListing(null);
                }}>Book now</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {authOpen && (
        <div className="modal-backdrop" onClick={() => setAuthOpen(false)}>
          <div className="modal-card auth-modal" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" type="button" aria-label="Close sign in" onClick={() => setAuthOpen(false)}>×</button>
            <div className="modal-body">
              <p className="eyebrow">Your Everywhere account</p>
              <h3>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h3>
              <p>{authMode === 'login' ? 'Sign in to request bookings and manage your trips.' : 'Create an account to save your booking requests.'}</p>
              <form className="booking-form" onSubmit={handleAuth}>
                {authMode === 'register' && <input required name="fullName" type="text" placeholder="Full name" autoComplete="name" />}
                <input required name="email" type="email" placeholder="Email address" autoComplete="email" />
                <input required name="password" type="password" minLength="8" placeholder="Password (at least 8 characters)" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} />
                {authError && <p className="form-error">{authError}</p>}
                <button type="submit" disabled={authBusy}>{authBusy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}</button>
              </form>
              <button className="auth-switch" type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}>
                {authMode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}
              </button>
            </div>
          </div>
        </div>
      )}

      {listingFormOpen && (
        <div className="modal-backdrop" onClick={() => setListingFormOpen(false)}>
          <div className="modal-card listing-form-modal" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" type="button" onClick={() => setListingFormOpen(false)}>×</button>
            <div className="modal-body">
              <p className="eyebrow">List Your Space</p>
              <h3>Share your property with travellers and event planners</h3>
              <ListingForm onSuccess={() => { setListingFormOpen(false); }} />
            </div>
          </div>
        </div>
      )}

      {adminOpen && authUser && (
        <div className="admin-panel">
          <AdminDashboard user={authUser} onClose={() => setAdminOpen(false)} />
        </div>
      )}

      {bookingOpen && (
        <div className="modal-backdrop" onClick={() => setBookingOpen(false)}>
          <div className="modal-card booking-modal" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" type="button" onClick={() => setBookingOpen(false)}>×</button>
            <div className="modal-body">
              <p className="eyebrow">Reserve your experience</p>
              <h3>Book now</h3>
              <p>Tell us a bit about your trip and we’ll help you confirm availability.</p>
              <form className="booking-form">
                <input type="text" placeholder="Your name" />
                <input type="email" placeholder="Email address" />
                <input type="tel" placeholder="Phone number" />
                <textarea rows="4" placeholder="Tell us your preferred dates and needs" />
                <button type="submit">Send booking request</button>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="sticky-cta">
        <span>Ready to plan your stay or event?</span>
        <div className="cta-buttons">
          <button type="button" onClick={startBooking}>Start your booking</button>
          <button type="button" onClick={() => authUser ? setListingFormOpen(true) : openAuth('login')} className="list-button">List Here</button>
        </div>
      </div>

      <section className="results-section" id="discover">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{isHome ? 'Live discovery' : activeTab.title}</p>
            <h2>Explore {selectedTownName} in {selectedProvinceName}, {selectedCountryName}</h2>
          </div>
          <p className="section-copy">{isHome ? 'Choose a location and discover the right fit for your stay, meeting, or itinerary.' : activeTab.blurb}</p>
        </div>

        {!isHome && (
          <div className="sort-bar" role="group" aria-label="Sort listings">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={option.value === sortBy ? 'chip active' : 'chip'}
                onClick={() => setSortBy(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        {error && <div className="status-box error">{error}</div>}
        {!loading && !error && listings.length === 0 && (
          <div className="status-box">No matching options are available for this location yet.</div>
        )}

        <div className="results-grid">
          {visibleListings.map((item) => {
            const typeLabel = item.type === 'accommodation' ? 'Stay' : item.type === 'conference_venue' ? 'Conference' : 'Attraction';
            const detailBadges = [];

            if (item.type === 'accommodation') {
              detailBadges.push(`${item.beds || 0} beds`);
              detailBadges.push(`${item.bedrooms || 0} bedrooms`);
              detailBadges.push(`${item.bathrooms || 0} bathrooms`);
            }

            if (item.type === 'conference_venue') {
              detailBadges.push(`${item.seating_capacity || 0} seats`);
              detailBadges.push(item.has_projector ? 'Projector' : 'No projector');
              detailBadges.push(item.has_sound_system ? 'Sound system' : 'Basic audio');
            }

            if (item.type === 'activity') {
              detailBadges.push(`${item.duration_minutes || 0} mins`);
              detailBadges.push(`${item.max_group_size || 0} max group`);
              detailBadges.push(item.includes_food ? 'Food included' : 'Bring your own');
            }

            const rating = Number(item.rating || 0);
            const reviewCount = Number(item.review_count || 0);
            const imageUrl = getListingImage(item);

            return (
              <article key={item.id} className={`listing-card ${item.type}`}>
                <div className="media-frame">
                  <img src={imageUrl} alt={item.title} />
                  <div className="card-tag">{typeLabel}</div>
                  <div className="place-label">⌖ {selectedTownName}</div>
                </div>
                <div className="card-body">
                  <div className="rating-row">
                    <span className="stars">{reviewCount ? `★ ${rating.toFixed(1)}` : 'Not rated yet'}</span>
                    <span className="review-count">
                      {reviewCount ? `${reviewCount} review${reviewCount === 1 ? '' : 's'}` : 'Be the first'}
                    </span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="listing-description">{item.description || `A hand-picked ${typeLabel.toLowerCase()} in ${selectedTownName}.`}</p>
                  <div className="detail-badges">
                    {detailBadges.map((badge) => (
                      <span key={badge}>{badge}</span>
                    ))}
                  </div>
                  <div className="listing-footer">
                    <div>
                      <p className="price">R {Number(item.base_price || 0).toLocaleString()}</p>
                      <p className="model">{item.price_model || 'Flexible pricing'}</p>
                    </div>
                    <button type="button" onClick={() => setSelectedListing(item)}>View option</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default App;

function ListingForm({ onSuccess }) {
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
  const [listingType, setListingType] = React.useState('accommodation');
  const [formData, setFormData] = React.useState({
    title: '', description: '', basePrice: '', landmark: '',
    maxGuests: 2, bedrooms: 1, beds: 2, bathrooms: 1, solar: true, parking: true,
    seats: 30, projector: true, sound: true, catering: true, power: true,
    minutes: 120, group: 10, meeting: '', food: false, fitness: 'Easy',
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('everywhere_access_token');
      const details = {
        accommodation: { maxGuests: Number(formData.maxGuests), bedrooms: Number(formData.bedrooms), beds: Number(formData.beds), bathrooms: Number(formData.bathrooms), solar: formData.solar, parking: formData.parking },
        conference_venue: { seats: Number(formData.seats), projector: formData.projector, sound: formData.sound, catering: formData.catering, power: formData.power },
        activity: { minutes: Number(formData.minutes), group: Number(formData.group), meeting: formData.meeting, food: formData.food, fitness: formData.fitness },
      };

      const response = await fetch(`${API_BASE}/api/host/listings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          type: listingType,
          basePrice: Number(formData.basePrice),
          landmark: formData.landmark,
          details: details[listingType],
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to create listing.');
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="listing-form">
      {error && <div className="form-error">{error}</div>}

      <div className="form-group">
        <label>What are you listing?</label>
        <select value={listingType} onChange={(e) => setListingType(e.target.value)}>
          <option value="accommodation">🛏️ Beds & Stays</option>
          <option value="conference_venue">🏢 Meeting Spaces</option>
          <option value="activity">🌍 Attractions & Activities</option>
        </select>
      </div>

      <div className="form-group">
        <label>Title</label>
        <input type="text" name="title" placeholder="e.g., Cosy Beach Cottage" value={formData.title} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea name="description" placeholder="Tell guests what makes your space special..." value={formData.description} onChange={handleChange} required rows="3" />
      </div>

      <div className="form-group">
        <label>Price ({listingType === 'accommodation' ? 'per night' : listingType === 'conference_venue' ? 'per day' : 'per person'})</label>
        <input type="number" name="basePrice" placeholder="R 0" value={formData.basePrice} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Landmark / Location Details</label>
        <input type="text" name="landmark" placeholder="e.g., Near Table Mountain viewpoint" value={formData.landmark} onChange={handleChange} />
      </div>

      {listingType === 'accommodation' && (
        <>
          <div className="form-row">
            <div className="form-group"><label>Guests</label><input type="number" name="maxGuests" value={formData.maxGuests} onChange={handleChange} /></div>
            <div className="form-group"><label>Bedrooms</label><input type="number" name="bedrooms" value={formData.bedrooms} onChange={handleChange} /></div>
            <div className="form-group"><label>Beds</label><input type="number" name="beds" value={formData.beds} onChange={handleChange} /></div>
            <div className="form-group"><label>Bathrooms</label><input type="number" name="bathrooms" value={formData.bathrooms} onChange={handleChange} /></div>
          </div>
          <div className="form-row">
            <div><label><input type="checkbox" name="solar" checked={formData.solar} onChange={handleChange} /> Solar Backup</label></div>
            <div><label><input type="checkbox" name="parking" checked={formData.parking} onChange={handleChange} /> Secure Parking</label></div>
          </div>
        </>
      )}

      {listingType === 'conference_venue' && (
        <>
          <div className="form-row">
            <div className="form-group"><label>Seating</label><input type="number" name="seats" value={formData.seats} onChange={handleChange} /></div>
          </div>
          <div className="form-row">
            <div><label><input type="checkbox" name="projector" checked={formData.projector} onChange={handleChange} /> Projector</label></div>
            <div><label><input type="checkbox" name="sound" checked={formData.sound} onChange={handleChange} /> Sound System</label></div>
            <div><label><input type="checkbox" name="catering" checked={formData.catering} onChange={handleChange} /> Catering</label></div>
            <div><label><input type="checkbox" name="power" checked={formData.power} onChange={handleChange} /> Generator/Inverter</label></div>
          </div>
        </>
      )}

      {listingType === 'activity' && (
        <>
          <div className="form-row">
            <div className="form-group"><label>Duration (minutes)</label><input type="number" name="minutes" value={formData.minutes} onChange={handleChange} /></div>
            <div className="form-group"><label>Max Group Size</label><input type="number" name="group" value={formData.group} onChange={handleChange} /></div>
          </div>
          <div className="form-group">
            <label>Meeting Point</label>
            <input type="text" name="meeting" placeholder="e.g., Main gate" value={formData.meeting} onChange={handleChange} />
          </div>
          <div className="form-row">
            <div><label><input type="checkbox" name="food" checked={formData.food} onChange={handleChange} /> Food Included</label></div>
            <div className="form-group"><label>Fitness Level</label><select name="fitness" value={formData.fitness} onChange={handleChange}><option>Easy</option><option>Moderate</option><option>Challenging</option></select></div>
          </div>
        </>
      )}

      <div className="pricing-notice">
        <strong>Special Launch Offer:</strong> List before February 28, 2025 and get 90% discount for 3 months! Regular rate: R200/month.
      </div>

      <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'List My Space'}</button>
    </form>
  );
}

function AdminDashboard({ user, onClose }) {
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
  const [tab, setTab] = React.useState('settings');
  const [settings, setSettings] = React.useState({});
  const [listings, setListings] = React.useState([]);
  const [subscriptions, setSubscriptions] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const token = localStorage.getItem('everywhere_access_token');

  React.useEffect(() => {
    if (tab === 'settings') loadSettings();
    else if (tab === 'listings') loadAllListings();
    else if (tab === 'subscriptions') loadSubscriptions();
  }, [tab]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/host/settings`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Unable to load settings');
      setSettings(await response.json());
    } catch (error) {
      console.error('Load settings error:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAllListings = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/host/all-listings`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Unable to load listings');
      setListings(await response.json());
    } catch (error) {
      console.error('Load listings error:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/host/subscriptions`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Unable to load subscriptions');
      setSubscriptions(await response.json());
    } catch (error) {
      console.error('Load subscriptions error:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key, value) => {
    try {
      const payload = {
        monthly_rate: key === 'monthly_rate' ? value : undefined,
        early_bird_discount: key === 'early_bird_discount' ? value : undefined,
        early_bird_until: key === 'early_bird_until' ? value : undefined,
      };
      const response = await fetch(`${API_BASE}/api/host/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Unable to update setting');
      setSettings(await response.json());
    } catch (error) {
      console.error('Update setting error:', error.message);
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
        <button type="button" onClick={onClose}>Close</button>
      </div>

      <div className="admin-tabs">
        <button className={tab === 'settings' ? 'active' : ''} onClick={() => setTab('settings')}>Settings</button>
        <button className={tab === 'listings' ? 'active' : ''} onClick={() => setTab('listings')}>All Listings</button>
        <button className={tab === 'subscriptions' ? 'active' : ''} onClick={() => setTab('subscriptions')}>Subscriptions</button>
      </div>

      <div className="admin-content">
        {tab === 'settings' && (
          <div className="admin-panel-section">
            <h3>Pricing & Offers</h3>
            <div className="admin-setting">
              <label>Monthly Rate (R)</label>
              <input type="number" value={settings.monthly_rate || 200} onChange={(e) => updateSetting('monthly_rate', e.target.value)} />
            </div>
            <div className="admin-setting">
              <label>Early Bird Discount (%)</label>
              <input type="number" value={settings.early_bird_discount || 90} onChange={(e) => updateSetting('early_bird_discount', e.target.value)} />
            </div>
            <div className="admin-setting">
              <label>Early Bird Until (Date)</label>
              <input type="date" value={settings.early_bird_until || '2025-02-28'} onChange={(e) => updateSetting('early_bird_until', e.target.value)} />
            </div>
          </div>
        )}

        {tab === 'listings' && (
          <div className="admin-panel-section">
            <h3>All Listings ({listings.length})</h3>
            <div className="admin-table">
              {listings.map((listing) => (
                <div key={listing.id} className="admin-row">
                  <div className="col-title">{listing.title}</div>
                  <div className="col-host">{listing.full_name}</div>
                  <div className="col-type">{listing.type}</div>
                  <div className="col-price">R {listing.base_price}</div>
                  <div className="col-bookings">{listing.booking_count} bookings</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'subscriptions' && (
          <div className="admin-panel-section">
            <h3>Subscriptions ({subscriptions.length})</h3>
            <div className="admin-table">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="admin-row">
                  <div className="col-title">{sub.title}</div>
                  <div className="col-host">{sub.full_name}</div>
                  <div className="col-rate">R {sub.monthly_rate}/mo</div>
                  <div className="col-discount">{sub.discount_percent}% off</div>
                  <div className="col-status">{sub.active ? '✓ Active' : '✗ Inactive'}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
