
import React from 'react';
import { Hospital } from '../types';

interface Props {
  hospital: Hospital;
}

const HospitalCard: React.FC<Props> = ({ hospital }) => {
  const getAvailabilityColor = (count: number, total: number) => {
    const ratio = count / total;
    if (count === 0) return 'text-red-600 bg-red-50';
    if (ratio < 0.1) return 'text-orange-600 bg-orange-50';
    return 'text-green-600 bg-green-50';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all">
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${hospital.type === 'Private' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {hospital.type}
            </span>
            <h3 className="text-lg font-bold text-slate-800 mt-1 leading-tight">{hospital.name}</h3>
            <p className="text-sm text-slate-500 line-clamp-1">{hospital.address}</p>
          </div>
          <div className="text-right">
            <span className="text-blue-600 font-bold text-sm">{hospital.distance}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className={`p-2 rounded-lg text-center ${getAvailabilityColor(hospital.availability.icu, 5)}`}>
            <p className="text-[10px] font-medium uppercase opacity-80">ICU</p>
            <p className="text-lg font-bold">{hospital.availability.icu}</p>
          </div>
          <div className={`p-2 rounded-lg text-center ${getAvailabilityColor(hospital.availability.ventilator, 3)}`}>
            <p className="text-[10px] font-medium uppercase opacity-80">Vent</p>
            <p className="text-lg font-bold">{hospital.availability.ventilator}</p>
          </div>
          <div className={`p-2 rounded-lg text-center ${getAvailabilityColor(hospital.availability.general, 20)}`}>
            <p className="text-[10px] font-medium uppercase opacity-80">Gen</p>
            <p className="text-lg font-bold">{hospital.availability.general}</p>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          {hospital.mapUri && (
            <a 
              href={hospital.mapUri} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex-1 bg-slate-900 text-white text-center py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              Navigate
            </a>
          )}
          <button 
            className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
            onClick={() => window.open(`tel:${hospital.phone}`, '_self')}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
          </button>
        </div>
        
        <div className="mt-3 flex justify-between items-center text-[10px] text-slate-400 font-medium">
          <span>Updated {hospital.lastUpdated}</span>
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            {hospital.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default HospitalCard;
