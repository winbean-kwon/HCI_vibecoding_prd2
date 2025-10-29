
import React, { useState, useEffect, useCallback } from 'react';
import { Coordinates, Preferences, Recommendation, GroundingChunk } from './types';
import { INITIAL_PREFERENCES } from './constants';
import { fetchRecommendation } from './services/geminiService';
import PreferenceSelector from './components/PreferenceSelector';
import RecommendationCard from './components/RecommendationCard';

const LoadingState: React.FC<{ message: string }> = ({ message }) => (
  <div className="text-center p-8 space-y-4">
    <i className="fas fa-spinner fa-spin text-4xl text-indigo-500"></i>
    <p className="text-lg text-gray-600 font-semibold">{message}</p>
  </div>
);

const ErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="text-center p-8 bg-red-50 border border-red-200 rounded-lg max-w-md mx-auto">
    <i className="fas fa-exclamation-triangle text-4xl text-red-500 mb-4"></i>
    <p className="text-lg text-red-700 font-semibold mb-4">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="bg-red-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-red-600 transition-colors"
      >
        재시도
      </button>
    )}
  </div>
);

const App: React.FC = () => {
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(INITIAL_PREFERENCES);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [groundingChunks, setGroundingChunks] = useState<GroundingChunk[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    // Load preferences from local storage
    try {
      const savedPreferences = localStorage.getItem('lunch-preferences');
      if (savedPreferences) {
        setPreferences(JSON.parse(savedPreferences));
      }
    } catch (error) {
      console.error("Failed to load preferences from local storage", error);
    }

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLocationError(null);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationError("위치 정보를 가져올 수 없습니다. 브라우저 설정을 확인해주세요.");
          setIsLoading(false);
        }
      );
    } else {
      setLocationError("이 브라우저에서는 위치 정보 서비스를 지원하지 않습니다.");
      setIsLoading(false);
    }
  }, []);

  const handleGetRecommendation = useCallback(async () => {
    if (!location) return;

    setIsLoading(true);
    setApiError(null);
    try {
      const { recommendation, groundingChunks } = await fetchRecommendation(location, preferences);
      setRecommendation(recommendation);
      setGroundingChunks(groundingChunks);
    } catch (error) {
      if (error instanceof Error) {
        setApiError(error.message);
      } else {
        setApiError("알 수 없는 오류가 발생했습니다.");
      }
      setRecommendation(null);
      setGroundingChunks([]);
    } finally {
      setIsLoading(false);
    }
  }, [location, preferences]);

  useEffect(() => {
    if (location) {
      handleGetRecommendation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  const handlePreferenceChange = useCallback(<K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPreferences(prev => {
      const newPrefs = { ...prev, [key]: value };
      try {
        localStorage.setItem('lunch-preferences', JSON.stringify(newPrefs));
      } catch (error) {
        console.error("Failed to save preferences to local storage", error);
      }
      return newPrefs;
    });
  }, []);

  const handleRetry = () => {
    handleGetRecommendation();
  };

  const renderContent = () => {
    if (locationError) {
      return <ErrorState message={locationError} />;
    }
    if (isLoading && !recommendation) {
      return <LoadingState message="최적의 점심 메뉴를 찾고 있어요..." />;
    }
    if (apiError) {
      return <ErrorState message={apiError} onRetry={handleRetry} />;
    }
    if (recommendation) {
      return (
        <RecommendationCard
          recommendation={recommendation}
          groundingChunks={groundingChunks}
          onRetry={handleRetry}
          isLoading={isLoading}
        />
      );
    }
    return <div className="text-center p-8">추천을 받으려면 "다시 추천받기" 버튼을 누르세요.</div>;
  };
  
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans antialiased">
      <header className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 tracking-tight">
          오늘 점심 뭐 먹지? <i className="fas fa-utensils text-indigo-500"></i>
        </h1>
        <p className="text-gray-500 mt-2 max-w-xl mx-auto">
          매일 반복되는 점심 메뉴 고민, 이제 그만! 당신의 취향과 위치에 딱 맞는 메뉴를 추천해드려요.
        </p>
      </header>

      <main className="w-full flex flex-col items-center gap-8">
        <PreferenceSelector
          preferences={preferences}
          onPreferenceChange={handlePreferenceChange}
          disabled={isLoading}
        />
        
        <div className="w-full transition-all duration-500 ease-in-out">
          {renderContent()}
        </div>
      </main>

      <footer className="text-center text-gray-400 mt-12 text-sm">
        <p>Powered by Google Gemini</p>
      </footer>
    </div>
  );
};

export default App;
