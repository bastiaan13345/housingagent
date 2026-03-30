import React, { useEffect, useState } from 'react';
import api from '../api';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import { StatusBadge, ScoreBadge, SourceBadge } from '../components/Badge';
import { SkeletonCard, SkeletonListingRow } from '../components/Skeleton';

export default function Listings() {
  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    source: '', listing_type: '', status: '', price_min: '', price_max: '',
    keyword: '', furnished: '', sort_by: 'scraped_at', sort_order: 'desc',
  });
  const [viewMode, setViewMode] = useState('grid');
  const [isLoading, setIsLoading] = useState(true);

  const fetchListings = async () => {
    setIsLoading(true);
    try {
      const params = { page, per_page: 24, ...filters };
      Object.keys(params).forEach(k => { if (!params[k]) delete params[k]; });
      const res = await api.get('/listings', { params });
      setListings(res.data.listings);
      setTotal(res.data.total);
    } catch (error) {
      console.error("Failed to fetch listings", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchListings(); }, [page, filters]);

  const updateStatus = async (id, status) => {
    await api.patch(`/listings/${id}/status`, { status });
    fetchListings();
  };

  const sourceOptions = [
    { value: '', label: 'All Sources' },
    ...['Pararius','Huurwoningen','Funda','RentHunter','DirectWonen','Stekkies','Rentbird','123Wonen','HousingMatchers','Kamer.nl','Gruno Verhuur','DC Wonen','Rotsvast Groningen','DVW Vastgoed','Verhuurmakelaars Groningen','Campus Groningen','Solide Verhuur','StudioGroningen','Van der Meulen Makelaars','Nijestee','Lefier','De Huismeesters','Kamernet','Rent.nl','SSH'].map(s => ({ value: s, label: s }))
  ];

  const typeOptions = [
    { value: '', label: 'All Types' },
    { value: 'studio', label: 'Studio' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'room', label: 'Room' },
    { value: 'house', label: 'House' },
  ];

  const furnishedOptions = [
    { value: '', label: 'Any Furnished' },
    { value: 'furnished', label: 'Furnished' },
    { value: 'upholstered', label: 'Upholstered' },
    { value: 'unfurnished', label: 'Unfurnished' },
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'new', label: 'New' },
    { value: 'seen', label: 'Seen' },
    { value: 'applied', label: 'Applied' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'archived', label: 'Archived' },
  ];

  const filterBar = (
    <div className="sticky top-0 z-20 -mx-4 px-4 py-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 mb-8">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">
            Listings <span className="text-gray-400 font-normal text-lg ml-2">{total} found</span>
          </h2>
          
          <div className="flex items-center bg-gray-100/80 p-1 rounded-xl border border-gray-200/50">
            <button 
              onClick={() => setViewMode('grid')} 
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Grid
            </button>
            <button 
              onClick={() => setViewMode('list')} 
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${viewMode === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              List
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search keywords..."
            value={filters.keyword}
            onChange={e => setFilters(f => ({ ...f, keyword: e.target.value }))}
            className="w-full sm:w-48"
          />
          <Input.Select 
            options={sourceOptions}
            value={filters.source} 
            onChange={e => setFilters(f => ({ ...f, source: e.target.value }))} 
            className="w-full sm:w-40"
          />
          <Input.Select 
            options={typeOptions}
            value={filters.listing_type} 
            onChange={e => setFilters(f => ({ ...f, listing_type: e.target.value }))} 
            className="w-full sm:w-36"
          />
          <Input.Select 
            options={furnishedOptions}
            value={filters.furnished} 
            onChange={e => setFilters(f => ({ ...f, furnished: e.target.value }))} 
            className="w-full sm:w-40"
          />
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input 
              type="number" 
              placeholder="Min €" 
              value={filters.price_min} 
              onChange={e => setFilters(f => ({ ...f, price_min: e.target.value }))} 
              className="w-24" 
            />
            <span className="text-gray-400">-</span>
            <Input 
              type="number" 
              placeholder="Max €" 
              value={filters.price_max} 
              onChange={e => setFilters(f => ({ ...f, price_max: e.target.value }))} 
              className="w-24" 
            />
          </div>
          <Input.Select 
            options={statusOptions}
            value={filters.status} 
            onChange={e => setFilters(f => ({ ...f, status: e.target.value }))} 
            className="w-full sm:w-36"
          />
        </div>
      </div>
    </div>
  );

  const listingCard = (l, index) => (
    <div 
      key={l.id} 
      className="animate-slide-up"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <Card padding="none" className="flex flex-col overflow-hidden group">
        <div className="relative h-48 bg-gray-100 overflow-hidden">
          {l.images && l.images.length > 0 ? (
            <img 
              src={l.images[0]} 
              alt={l.title} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22800%22%20height%3D%22400%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%20400%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%22800%22%20height%3D%22400%22%20fill%3D%22%23f3f4f6%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22200%22%20fill%3D%22%239ca3af%22%20font-family%3D%22sans-serif%22%20font-size%3D%2224%22%20text-anchor%3D%22middle%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E';
              }} 
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400">
              <svg className="w-10 h-10 opacity-20" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4 4h16v16H4V4zm2 2v12h12V6H6zm3 3h2v2H9V9zm4 0h2v2h-2V9zm-4 4h6v2H9v-2z"/>
              </svg>
            </div>
          )}
          <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
            <StatusBadge status={l.status} />
            {l.ai_score > 0 && <ScoreBadge score={l.ai_score} />}
          </div>
          <div className="absolute top-3 right-3">
            <SourceBadge source={l.source} />
          </div>
        </div>
        
        <div className="p-5 flex flex-col flex-grow">
          <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-lg font-semibold text-gray-900 hover:text-primary transition-colors line-clamp-2 mb-1">
            {l.title || 'Untitled Listing'}
          </a>
          <p className="text-sm text-gray-500 mb-4 line-clamp-1">{l.address || 'No address provided'}</p>
          
          <div className="flex items-end justify-between mt-auto mb-5">
            <div>
              <span className="text-2xl font-bold text-gray-900 tracking-tight">€{l.price_month}</span>
              <span className="text-sm text-gray-500 ml-1">/mo</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
              {l.size_m2 && <span>{l.size_m2} m²</span>}
              {l.size_m2 && l.rooms && <span className="w-1 h-1 rounded-full bg-gray-300"></span>}
              {l.rooms && <span>{l.rooms} {l.rooms === 1 ? 'room' : 'rooms'}</span>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
            <Button variant="secondary" size="sm" onClick={() => updateStatus(l.id, 'seen')} className="flex-1">Seen</Button>
            <Button variant="secondary" size="sm" onClick={() => updateStatus(l.id, 'applied')} className="flex-1 text-success hover:text-success hover:bg-success/5 hover:border-success/30">Apply</Button>
            <Button variant="secondary" size="sm" onClick={() => updateStatus(l.id, 'rejected')} className="flex-1 text-error hover:text-error hover:bg-error/5 hover:border-error/30">Reject</Button>
            <Button variant="primary" size="sm" onClick={() => window.location.href = `/respond/${l.id}`} className="flex-1">Respond</Button>
          </div>
        </div>
      </Card>
    </div>
  );

  const listingRow = (l, index) => (
    <div 
      key={l.id} 
      className="animate-list-item"
      style={{ animationDelay: `${index * 30}ms` }}
    >
      <div className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-white border-b border-gray-100 hover:bg-gray-50/80 transition-colors last:border-0">
        <div className="flex-shrink-0 w-full sm:w-32 h-24 bg-gray-100 rounded-xl overflow-hidden relative">
          {l.images && l.images.length > 0 ? (
            <img src={l.images[0]} alt={l.title} className="w-full h-full object-cover" onError={(e) => e.target.style.display='none'} />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400">
              <svg className="w-6 h-6 opacity-20" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h16v16H4V4zm2 2v12h12V6H6zm3 3h2v2H9V9zm4 0h2v2h-2V9zm-4 4h6v2H9v-2z"/></svg>
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-base font-semibold text-gray-900 hover:text-primary truncate">
              {l.title || 'Untitled'}
            </a>
            <StatusBadge status={l.status} size="sm" />
            {l.ai_score > 0 && <ScoreBadge score={l.ai_score} size="sm" />}
          </div>
          <div className="text-sm text-gray-500 mb-2 flex items-center gap-2">
            <SourceBadge source={l.source} size="sm" />
            <span className="w-1 h-1 rounded-full bg-gray-300"></span>
            <span className="truncate">{l.address || 'No address'}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
            {l.size_m2 && <span>{l.size_m2} m²</span>}
            {l.size_m2 && l.rooms && <span className="w-1 h-1 rounded-full bg-gray-300"></span>}
            {l.rooms && <span>{l.rooms} {l.rooms === 1 ? 'room' : 'rooms'}</span>}
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-3 flex-shrink-0">
          <div className="text-xl font-bold text-gray-900 tracking-tight">€{l.price_month}</div>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="secondary" size="sm" onClick={() => updateStatus(l.id, 'seen')}>Seen</Button>
            <Button variant="secondary" size="sm" onClick={() => updateStatus(l.id, 'applied')} className="text-success">Apply</Button>
            <Button variant="primary" size="sm" onClick={() => window.location.href = `/respond/${l.id}`}>Respond</Button>
          </div>
        </div>
      </div>
    </div>
  );

  const totalPages = Math.ceil(total / 24);

  return (
    <div className="pb-12">
      {filterBar}
      
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div 
              key={i} 
              className="animate-fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <SkeletonCard />
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No listings found</h3>
          <p className="text-gray-500">Try adjusting your filters to see more results.</p>
          <Button variant="secondary" className="mt-6" onClick={() => setFilters({
            source: '', listing_type: '', status: '', price_min: '', price_max: '',
            keyword: '', furnished: '', sort_by: 'scraped_at', sort_order: 'desc',
          })}>
            Clear all filters
          </Button>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {listings.map((listing, index) => listingCard(listing, index))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
              {listings.map((listing, index) => listingRow(listing, index))}
            </div>
          )}
          
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              <Button 
                variant="secondary" 
                size="sm" 
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="w-10 h-10 p-0 rounded-full flex items-center justify-center"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </Button>
              
              <div className="flex items-center gap-1 bg-white p-1 rounded-full shadow-sm border border-gray-100">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum = page;
                  if (page <= 3) pageNum = i + 1;
                  else if (page >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = page - 2 + i;
                  
                  if (pageNum > 0 && pageNum <= totalPages) {
                    return (
                      <button 
                        key={pageNum} 
                        onClick={() => setPage(pageNum)} 
                        className={`w-10 h-10 rounded-full text-sm font-medium transition-all duration-200 ${page === pageNum ? 'bg-primary text-white shadow-button' : 'text-gray-600 hover:bg-gray-100'}`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                  return null;
                })}
              </div>

              <Button 
                variant="secondary" 
                size="sm" 
                disabled={page === totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="w-10 h-10 p-0 rounded-full flex items-center justify-center"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
