
import React, { useState, useEffect, useCallback } from 'react';
import { AppView, Hospital, TriageResult } from './types';
import { getHospitalsNearby, runTriageAssistant } from './services/geminiService';
import HospitalCard from './components/HospitalCard';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [triageInput, setTriageInput] = useState('');
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => {
          console.warn("Location access denied, defaulting to Lucknow.");
          setLocation({ lat: 26.8467, lng: 80.9462 });
        }
      );
    }
  }, []);

  const handleSearch = useCallback(async (q?: string) => {
    if (!location) return;
    setLoading(true);
    const result = await getHospitalsNearby(location.lat, location.lng, q || searchQuery);
    setHospitals(result.hospitals);
    setLoading(false);
    setView(AppView.SEARCH);
  }, [location, searchQuery]);

  const handleTriage = async () => {
    if (!triageInput.trim()) return;
    setLoading(true);
    const result = await runTriageAssistant(triageInput);
    setTriageResult(result);
    setLoading(false);
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold mb-2">Emergency Help Needed?</h2>
        <p className="text-blue-100 text-sm mb-6">Find the nearest specialized facility with real-time bed availability.</p>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => handleSearch('ICU bed availability')}
            className="bg-white/10 hover:bg-white/20 border border-white/20 p-4 rounded-xl flex flex-col items-center gap-2 transition-all"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
            <span className="text-sm font-semibold">ICU & Vents</span>
          </button>
          <button 
            onClick={() => handleSearch('Cardiac emergency care')}
            className="bg-white/10 hover:bg-white/20 border border-white/20 p-4 rounded-xl flex flex-col items-center gap-2 transition-all"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            <span className="text-sm font-semibold">Cardiac Care</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Nearest Facilities</h3>
          <button onClick={() => handleSearch()} className="text-blue-600 text-sm font-semibold">View All</button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          {hospitals.slice(0, 3).map(h => (
            <div key={h.id} className="min-w-[280px]">
              <HospitalCard hospital={h} />
            </div>
          ))}
          {hospitals.length === 0 && !loading && (
            <div className="w-full text-center py-8 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
              Tap specialized buttons above to load hospitals
            </div>
          )}
        </div>
      </div>

      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 flex items-start gap-4">
        <div className="bg-emerald-500 p-2 rounded-lg text-white">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
        </div>
        <div>
          <h4 className="font-bold text-emerald-900">Health Triage AI</h4>
          <p className="text-sm text-emerald-700 mb-3">Not sure where to go? Describe symptoms and let our AI guide you.</p>
          <button 
            onClick={() => setView(AppView.TRIAGE)}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            Start Triage
          </button>
        </div>
      </div>
    </div>
  );

  const renderSearch = () => (
    <div className="space-y-4">
      <div className="relative">
        <input 
          type="text"
          placeholder="Search by facility or medical need..."
          className="w-full bg-white border border-slate-200 rounded-xl px-11 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <svg className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Scanning live facility data...</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">{hospitals.length} facilities found</span>
            <button className="text-blue-600 font-semibold flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"/></svg>
              Nearby
            </button>
          </div>
          {hospitals.map(h => (
            <HospitalCard key={h.id} hospital={h} />
          ))}
        </div>
      )}
    </div>
  );

  const renderTriage = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-2">Smart Triage</h3>
        <p className="text-slate-500 text-sm mb-4">Describe the symptoms or emergency details below. Our AI will suggest the best type of care.</p>
        <textarea 
          className="w-full border border-slate-200 rounded-xl p-4 h-32 focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
          placeholder="e.g. Sharp chest pain radiating to left arm, difficulty breathing..."
          value={triageInput}
          onChange={(e) => setTriageInput(e.target.value)}
        />
        <button 
          onClick={handleTriage}
          disabled={loading || !triageInput}
          className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Assess Symptoms'}
        </button>
      </div>

      {triageResult && (
        <div className={`rounded-2xl p-6 border animate-in slide-in-from-bottom-4 duration-500 ${
          triageResult.severity === 'Emergency' ? 'bg-red-50 border-red-200' : 
          triageResult.severity === 'High' ? 'bg-orange-50 border-orange-200' : 'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex justify-between items-center mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
              triageResult.severity === 'Emergency' ? 'bg-red-600 text-white' : 
              triageResult.severity === 'High' ? 'bg-orange-600 text-white' : 'bg-blue-600 text-white'
            }`}>
              Severity: {triageResult.severity}
            </span>
          </div>
          <h4 className="text-lg font-bold text-slate-800 mb-2">Recommendation</h4>
          <p className="text-slate-700 leading-relaxed mb-4">{triageResult.recommendation}</p>
          <div className="bg-white/50 p-4 rounded-xl">
            <p className="text-xs text-slate-500 font-bold uppercase mb-1">Suggested Facility</p>
            <p className="font-bold text-slate-800">{triageResult.suggestedFacilityType}</p>
          </div>
          <button 
            onClick={() => {
              setSearchQuery(triageResult.suggestedFacilityType);
              handleSearch(triageResult.suggestedFacilityType);
            }}
            className="mt-4 w-full bg-slate-900 text-white py-2 rounded-xl text-sm font-bold"
          >
            Find Matching Facilities
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-md mx-auto min-h-screen pb-24 px-4 bg-slate-50">
      <header className="sticky top-0 z-50 py-4 glass mb-4 px-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold italic">S</div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">SwiftHealth</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Live Updates</span>
          </div>
        </div>
      </header>

      <main>
        {view === AppView.DASHBOARD && renderDashboard()}
        {view === AppView.SEARCH && renderSearch()}
        {view === AppView.TRIAGE && renderTriage()}
      </main>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm glass border border-slate-200 shadow-xl rounded-2xl px-2 py-2 flex justify-around items-center z-50">
        <button 
          onClick={() => setView(AppView.DASHBOARD)}
          className={`p-3 rounded-xl transition-all ${view === AppView.DASHBOARD ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
        </button>
        <button 
          onClick={() => {
            if (view !== AppView.SEARCH) handleSearch();
            setView(AppView.SEARCH);
          }}
          className={`p-3 rounded-xl transition-all ${view === AppView.SEARCH ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </button>
        <button 
          onClick={() => setView(AppView.TRIAGE)}
          className={`p-3 rounded-xl transition-all ${view === AppView.TRIAGE ? 'bg-emerald-50 text-emerald-600' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>
        </button>
        <button className="bg-red-600 text-white p-3 rounded-xl shadow-lg shadow-red-200">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
        </button>
      </nav>
    </div>
  );
};

export default App;
