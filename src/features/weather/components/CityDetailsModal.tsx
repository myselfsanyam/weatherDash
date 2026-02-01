import React from 'react';
import { X } from 'lucide-react';
import TemperatureChart from './TemperatureChart';
import ForecastList from './ForecastList';
import type { ForecastData } from '../weatherAPI';

interface CityDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    city: string;
    forecast: ForecastData | null;
}

const CityDetailsModal: React.FC<CityDetailsModalProps> = ({ isOpen, onClose, city, forecast }) => {
    if (!isOpen || !forecast) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity">
            <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                <div className="sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between z-10">
                    <div>
                        <h2 className="text-2xl font-bold">{city}</h2>
                        <p className="text-slate-500">Detailed Analytics</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl">
                        <TemperatureChart data={forecast.list} />
                    </div>
                    <div>
                        <ForecastList data={forecast.list} />
                    </div>
                </div>

                {/* Additional Metrics Grid could go here */}
                <div className="p-6 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-semibold mb-4 text-slate-500 uppercase tracking-wider">Detailed Metrics</h3>
                    {/* Add grid of UV, Pressure, Dew Point etc from forecast if available */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {/* Reusing cards logic later */}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CityDetailsModal;
