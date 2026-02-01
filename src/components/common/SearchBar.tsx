import React, { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { fetchCitySuggestions } from '../../features/weather/weatherAPI';

import { useNavigate } from 'react-router-dom';

const SearchBar: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, '-');

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Default suggestions
    const POPULAR_CITIES = [
        { name: "New York", country: "US", state: "NY" },
        { name: "London", country: "GB", state: "England" },
        { name: "Tokyo", country: "JP", state: "" },
        { name: "Dubai", country: "AE", state: "" },
        { name: "Singapore", country: "SG", state: "" }
    ];

    useEffect(() => {
        const fetchSuggestions = async () => {
            if (searchTerm.length >= 1) {
                setIsLoading(true);
                setShowSuggestions(true);
                try {
                    const results = await fetchCitySuggestions(searchTerm);
                    setSuggestions(results);
                } catch (error) {
                    console.error("Failed to fetch suggestions", error);
                    setSuggestions([]);
                } finally {
                    setIsLoading(false);
                }
            } else if (searchTerm.length === 0) {
                // Show popular cities when empty
                setSuggestions(POPULAR_CITIES);
                // Don't auto-show here to avoid annoyance, only on focus
            } else {
                setSuggestions([]);
                setShowSuggestions(false);
            }
        };

        const timeoutId = setTimeout(fetchSuggestions, 300); // 300ms debounce
        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/city/${slugify(searchTerm.trim())}`);
            setSearchTerm('');
            setShowSuggestions(false);
        }
    };

    const handleSuggestionClick = (suggestion: any) => {
        navigate(`/city/${slugify(suggestion.name)}`);
        setSearchTerm('');
        setShowSuggestions(false);
    };

    const handleFocus = () => {
        if (searchTerm.length === 0) {
            setSuggestions(POPULAR_CITIES);
            setShowSuggestions(true);
        } else if (suggestions.length > 0) {
            setShowSuggestions(true);
        }
    };

    return (
        <div ref={wrapperRef} className="relative w-full max-w-md">
            <form onSubmit={handleSubmit} className="relative w-full">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search city..."
                    className="w-full px-4 py-2 pl-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-shadow"
                    onFocus={handleFocus}
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
            </form>

            {showSuggestions && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                    <ul className="max-h-60 overflow-y-auto">
                        {isLoading ? (
                            <li className="px-4 py-3 text-slate-500 flex items-center justify-center">
                                <span className="animate-pulse">Searching...</span>
                            </li>
                        ) : suggestions.length > 0 ? (
                            suggestions.map((suggestion, index) => (
                                <li
                                    key={`${suggestion.name}-${index}`}
                                    onClick={() => handleSuggestionClick(suggestion)}
                                    className="px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer flex items-center justify-between border-b border-slate-50 dark:border-slate-700 last:border-0"
                                >
                                    <div>
                                        <span className="font-medium">{suggestion.name}</span>
                                        <span className="text-sm text-slate-500 ml-2">
                                            {suggestion.state ? `${suggestion.state}, ` : ''}{suggestion.country}
                                        </span>
                                    </div>
                                </li>
                            ))
                        ) : (
                            <li className="px-4 py-3 text-slate-500 text-center">
                                No cities found
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default SearchBar;
