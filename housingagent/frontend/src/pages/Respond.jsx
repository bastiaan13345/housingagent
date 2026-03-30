import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';


function SegmentedControl({ options, value, onChange, label }) {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-600 mb-2">
          {label}
        </label>
      )}
      <div className="flex bg-gray-100 rounded-xl p-1">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`
              flex-1 px-4 py-2 text-sm font-medium rounded-lg
              transition-all duration-200 ease-apple
              ${value === option.value
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
              }
            `}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CopyIcon({ className }) {
  return (
    <svg 
      className={className} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor" 
      strokeWidth={2}
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" 
      />
    </svg>
  );
}

function CheckIcon({ className }) {
  return (
    <svg 
      className={className} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor" 
      strokeWidth={2}
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        d="M5 13l4 4L19 7" 
      />
    </svg>
  );
}

function ExternalLinkIcon({ className }) {
  return (
    <svg 
      className={className} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor" 
      strokeWidth={2}
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" 
      />
    </svg>
  );
}

export default function Respond() {
  const { listingId } = useParams();
  const [listing, setListing] = useState(null);
  const [letter, setLetter] = useState('');
  const [loading, setLoading] = useState(false);
  const [tone, setTone] = useState('friendly');
  const [length, setLength] = useState('standard');
  const [language, setLanguage] = useState('auto');
  const [allListings, setAllListings] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (listingId) {
      api.get(`/listings/${listingId}`).then(r => setListing(r.data));
    } else {
      api.get('/listings?per_page=20&status=new').then(r => setAllListings(r.data.listings));
    }
  }, [listingId]);

  const generateLetter = async () => {
    if (!listing) return toast.error('Select a listing first');
    setLoading(true);
    try {
      const res = await api.post('/ai/generate-letter', {
        listing_id: listing.id, tone, length, language,
      });
      setLetter(res.data.letter);
      toast.success('Letter generated');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Generation failed');
    }
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const toneOptions = [
    { value: 'professional', label: 'Professional' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'student', label: 'Student' },
    { value: 'expat', label: 'Expat' },
  ];

  const lengthOptions = [
    { value: 'short', label: 'Short' },
    { value: 'standard', label: 'Standard' },
    { value: 'detailed', label: 'Detailed' },
  ];

  const languageOptions = [
    { value: 'auto', label: 'Auto' },
    { value: 'nl', label: 'Dutch' },
    { value: 'en', label: 'English' },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight mb-2">
          AI Response Generator
        </h1>
        <p className="text-gray-500">
          Generate personalized motivation letters for rental applications
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          {!listingId && (
            <Card padding="lg">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Select a Listing</h2>
              <div className="max-h-72 overflow-y-auto space-y-2 -mx-2 px-2">
                {allListings.length === 0 ? (
                  <p className="text-sm text-gray-400 py-4 text-center">
                    No listings available. Go to Sources to scrape listings first.
                  </p>
                ) : (
                  allListings.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => setListing(l)}
                      className={`
                        w-full text-left p-3 rounded-xl transition-all duration-200
                        ${listing?.id === l.id
                          ? 'bg-primary-50 border-2 border-primary'
                          : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                        }
                      `}
                    >
                      <div className="font-medium text-gray-900 text-sm truncate">
                        {l.title || 'Untitled'}
                      </div>
                      <div className="text-gray-500 text-xs mt-1">
                        €{l.price_month} · {l.address || l.source}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </Card>
          )}

          {listing && (
            <Card padding="none" className="overflow-hidden">
              <div className="relative h-40 bg-gray-100">
                {listing.images?.[0] ? (
                  <img
                    src={listing.images[0]}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div 
                  className={`absolute inset-0 bg-gray-100 flex items-center justify-center ${listing.images?.[0] ? 'hidden' : 'flex'}`}
                >
                  <svg className="w-12 h-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
                <div className="absolute top-3 left-3">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-xs font-medium text-gray-700 shadow-sm">
                    {listing.source}
                  </span>
                </div>
              </div>
              
              <div className="p-5">
                <h3 className="font-semibold text-gray-900 text-lg leading-tight mb-2 line-clamp-2">
                  {listing.title}
                </h3>
                <div className="flex items-center gap-3 text-sm mb-4">
                  <span className="font-semibold text-primary">
                    €{listing.price_month}/mo
                  </span>
                  <span className="text-gray-400">·</span>
                  <span className="text-gray-500">
                    {listing.size_m2 || '—'} m²
                  </span>
                  {listing.rooms && (
                    <>
                      <span className="text-gray-400">·</span>
                      <span className="text-gray-500">{listing.rooms} rooms</span>
                    </>
                  )}
                </div>
                <div className="flex items-center text-gray-500 text-sm mb-4">
                  <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="truncate">{listing.address || 'No address'}</span>
                </div>
                <a
                  href={listing.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-sm text-primary hover:text-primary-600 transition-colors"
                >
                  View original listing
                  <ExternalLinkIcon className="w-3.5 h-3.5 ml-1" />
                </a>
              </div>
            </Card>
          )}

          <Card padding="lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Letter Settings</h2>
            <div className="space-y-5">
              <SegmentedControl
                label="Tone"
                options={toneOptions}
                value={tone}
                onChange={setTone}
              />
              <SegmentedControl
                label="Length"
                options={lengthOptions}
                value={length}
                onChange={setLength}
              />
              <SegmentedControl
                label="Language"
                options={languageOptions}
                value={language}
                onChange={setLanguage}
              />
              
              <div className="pt-2">
                <Button
                  onClick={generateLetter}
                  disabled={!listing || loading}
                  loading={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? 'Generating...' : 'Generate Letter'}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card padding="none" className="h-full">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Generated Letter</h2>
                {letter && (
                  <p className="text-sm text-gray-400 mt-0.5">
                    {letter.split(/\s+/).filter(Boolean).length} words
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={generateLetter}
                  disabled={!listing || loading}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Regenerate
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={copyToClipboard}
                  disabled={!letter}
                  className="min-w-[100px]"
                >
                  {copied ? (
                    <>
                      <CheckIcon className="w-4 h-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <CopyIcon className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="p-5">
              {letter ? (
                <div className="relative">
                  <textarea
                    value={letter}
                    onChange={(e) => setLetter(e.target.value)}
                    className="w-full h-[450px] p-4 bg-gray-50 rounded-xl text-sm leading-relaxed text-gray-700 resize-none font-body border-0 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all duration-200"
                    placeholder=""
                  />
                </div>
              ) : (
                <div className="h-[450px] flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-xl">
                  <svg className="w-16 h-16 mb-4 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-sm font-medium">Your generated letter will appear here</p>
                  <p className="text-xs mt-1">Select a listing and click Generate</p>
                </div>
              )}
            </div>

            {letter && (
              <div className="px-5 py-4 bg-gray-50 rounded-b-xl border-t border-gray-100">
                <p className="text-xs text-gray-400">
                  <span className="font-medium">Tip:</span> Edit the letter above to personalize it further before copying.
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}