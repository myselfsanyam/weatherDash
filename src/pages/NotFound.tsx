import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, CloudOff } from 'lucide-react';
import { useAppDispatch } from '../app/hooks';
import { clearSearch } from '../features/weather/weatherSlice';

const NotFound: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-4">
            <div className="relative mb-8">
                <CloudOff className="h-32 w-32 text-slate-200 dark:text-slate-800" />
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl font-black text-amber-500 opacity-20">404</span>
            </div>

            <h1 className="text-4xl font-bold mb-4">Oops! City Lost in the Clouds</h1>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8">
                We couldn't find the city or page you're looking for. It might have drifted away or the name might be incorrect.
            </p>

            <button
                onClick={() => {
                    dispatch(clearSearch());
                    navigate('/');
                }}
                className="flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-all hover:scale-105 shadow-lg shadow-amber-500/20"
            >
                <Home className="h-5 w-5" />
                Back to Home
            </button>
        </div>
    );
};

export default NotFound;
