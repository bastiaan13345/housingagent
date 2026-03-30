import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Card from '../components/Card';
import Button from '../components/Button';
import { Badge, SourceBadge, StatusBadge, ScoreBadge } from '../components/Badge';

function StatCard({ label, value, icon, delay = 0 }) {
  return (
    <Card 
      className="relative overflow-hidden animate-slide-up group"
      style={{ animationDelay: `${delay}ms` }}
      padding="lg"
    >
      <div className="flex flex-col gap-4">
        <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-900 group-hover:scale-110 transition-transform duration-500 ease-out">
          {icon}
        </div>
        <div>
          <p className="text-[40px] leading-none font-semibold text-gray-900 tracking-tight mb-2">
            {value?.toLocaleString() ?? '--'}
          </p>
          <p className="text-sm font-medium text-gray-500">
            {label}
          </p>
        </div>
      </div>
    </Card>
  );
}

function StatSkeleton() {
  return (
    <Card padding="lg" className="animate-pulse">
      <div className="w-10 h-10 rounded-full bg-gray-100 mb-4" />
      <div className="h-10 w-24 bg-gray-100 rounded-lg mb-2" />
      <div className="h-4 w-16 bg-gray-100 rounded" />
    </Card>
  );
}

function ListingCard({ listing, index }) {
  const [imageError, setImageError] = useState(false);

  const defaultImage = listing.source === 'pararius' 
    ? 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop'
    : listing.source === 'funda'
    ? 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop'
    : 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop';

  return (
    <a 
      href={listing.url} 
      target="_blank" 
      rel="noopener noreferrer"
      className="block h-full outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded-2xl"
    >
      <Card 
        padding="none"
        className="group overflow-hidden animate-slide-up flex flex-col h-full"
        style={{ animationDelay: `${index * 50 + 300}ms` }}
      >
        <div className="relative h-48 overflow-hidden bg-gray-100">
          {!imageError ? (
            <img 
              src={listing.images?.[0] || defaultImage} 
              alt={listing.title}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-50">
              <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
          )}
          
          <div className="absolute top-3 left-3 flex gap-2">
            <SourceBadge source={listing.source} size="sm" />
            {listing.ai_score > 0 && <ScoreBadge score={listing.ai_score} size="sm" />}
          </div>

          <div className="absolute bottom-3 right-3">
            <div className="px-3 py-1.5 bg-white/90 backdrop-blur-md rounded-lg text-sm font-semibold text-gray-900 shadow-sm border border-white/20">
              €{listing.price_month?.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="p-5 flex flex-col flex-grow">
          <h3 className="font-semibold text-gray-900 line-clamp-1 mb-1 group-hover:text-primary transition-colors">
            {listing.title || 'Untitled Listing'}
          </h3>
          <p className="text-sm text-gray-500 line-clamp-1 mb-4">
            {listing.address || listing.neighborhood || listing.city || 'Groningen'}
          </p>

          <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3 text-xs font-medium text-gray-500">
              {listing.size_m2 && (
                <span>{listing.size_m2} m²</span>
              )}
              {listing.size_m2 && listing.rooms && <span className="w-1 h-1 rounded-full bg-gray-300" />}
              {listing.rooms && (
                <span>{listing.rooms} {listing.rooms === 1 ? 'room' : 'rooms'}</span>
              )}
            </div>
            <StatusBadge status={listing.status} size="sm" />
          </div>
        </div>
      </Card>
    </a>
  );
}

function ListingSkeleton() {
  return (
    <Card padding="none" className="overflow-hidden animate-pulse h-full flex flex-col">
      <div className="h-48 bg-gray-100" />
      <div className="p-5 flex flex-col flex-grow">
        <div className="h-5 w-3/4 bg-gray-100 rounded mb-2" />
        <div className="h-4 w-1/2 bg-gray-100 rounded mb-4" />
        <div className="mt-auto pt-4 border-t border-gray-50 flex justify-between">
          <div className="h-4 w-16 bg-gray-100 rounded" />
          <div className="h-5 w-14 bg-gray-100 rounded-full" />
        </div>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentListings, setRecentListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/listings/stats'),
      api.get('/listings?per_page=8&sort_by=scraped_at&sort_order=desc')
    ]).then(([statsRes, listingsRes]) => {
      setStats(statsRes.data);
      setRecentListings(listingsRes.data.listings || []);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  const statsData = [
    { 
      label: 'Total Listings', 
      value: stats?.total, 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      )
    },
    { 
      label: 'New Today', 
      value: stats?.today, 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    { 
      label: 'Auto-responded', 
      value: stats?.auto_responded, 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    },
    { 
      label: 'Active Sources', 
      value: stats?.active_sources, 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      )
    },
  ];

  return (
    <div className="min-h-screen pb-12">
      <div className="mb-10 animate-fade-in">
        <h1 className="text-[40px] leading-tight font-semibold text-gray-900 tracking-tight mb-2">
          Overview
        </h1>
        <p className="text-lg text-gray-500 font-medium">
          Your Groningen housing search at a glance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {loading ? (
          <>
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </>
        ) : (
          statsData.map((stat, index) => (
            <StatCard 
              key={stat.label} 
              {...stat} 
              delay={index * 50}
            />
          ))
        )}
      </div>

      {!loading && stats?.price_max > 0 && (
        <Card 
          className="mb-12 animate-slide-up" 
          style={{ animationDelay: '200ms' }}
          hover={false}
          padding="lg"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">
                Price Range
              </p>
              <p className="text-3xl font-semibold text-gray-900 tracking-tight">
                €{stats.price_min?.toLocaleString()} <span className="text-gray-400 font-normal mx-1">—</span> €{stats.price_max?.toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-8">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Median</p>
                <p className="text-xl font-semibold text-gray-900">€{stats.price_median?.toLocaleString()}</p>
              </div>
              <div className="w-px h-10 bg-gray-100"></div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Average</p>
                <p className="text-xl font-semibold text-gray-900">€{stats.price_avg?.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-8 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gray-900 rounded-full transition-all duration-1000 ease-out"
              style={{ width: '100%' }}
            />
          </div>
        </Card>
      )}

      <div className="mb-12">
        <div className="flex items-end justify-between mb-6">
          <div className="animate-slide-up" style={{ animationDelay: '250ms' }}>
            <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">
              Recent Listings
            </h2>
          </div>
          <div className="flex gap-3 animate-slide-up" style={{ animationDelay: '300ms' }}>
            <Button variant="secondary" as={Link} to="/listings">
              View All
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            <>
              <ListingSkeleton />
              <ListingSkeleton />
              <ListingSkeleton />
              <ListingSkeleton />
            </>
          ) : recentListings.length > 0 ? (
            recentListings.map((listing, index) => (
              <ListingCard key={listing.id} listing={listing} index={index} />
            ))
          ) : (
            <div className="col-span-full">
              <Card hover={false} className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-50 flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 tracking-tight">No listings yet</h3>
                <p className="text-gray-500 mb-8 max-w-sm mx-auto">
                  Start by scraping some sources to populate your dashboard with the latest properties.
                </p>
                <Button as={Link} to="/sources" size="lg">
                  Manage Sources
                </Button>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="animate-slide-up" style={{ animationDelay: '400ms' }}>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight mb-6">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/listings" className="block group">
            <Card className="h-full border border-transparent group-hover:border-gray-200 transition-colors" padding="lg">
              <div className="flex flex-col gap-4">
                <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-900 group-hover:scale-110 transition-transform duration-500 ease-out">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 tracking-tight mb-1">Search Listings</h3>
                  <p className="text-sm text-gray-500">Browse and filter all properties</p>
                </div>
              </div>
            </Card>
          </Link>
          
          <Link to="/criteria" className="block group">
            <Card className="h-full border border-transparent group-hover:border-gray-200 transition-colors" padding="lg">
              <div className="flex flex-col gap-4">
                <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-900 group-hover:scale-110 transition-transform duration-500 ease-out">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 tracking-tight mb-1">Set Criteria</h3>
                  <p className="text-sm text-gray-500">Define your ideal property</p>
                </div>
              </div>
            </Card>
          </Link>
          
          <Link to="/respond" className="block group">
            <Card className="h-full border border-transparent group-hover:border-gray-200 transition-colors" padding="lg">
              <div className="flex flex-col gap-4">
                <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-900 group-hover:scale-110 transition-transform duration-500 ease-out">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 tracking-tight mb-1">Generate Letters</h3>
                  <p className="text-sm text-gray-500">Create AI-powered applications</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
