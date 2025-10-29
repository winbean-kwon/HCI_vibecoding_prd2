
import React from 'react';
import { Recommendation, GroundingChunk } from '../types';

interface RecommendationCardProps {
  recommendation: Recommendation;
  groundingChunks: GroundingChunk[];
  onRetry: () => void;
  isLoading: boolean;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({ recommendation, groundingChunks, onRetry, isLoading }) => {
  const imageUrl = `https://picsum.photos/seed/${encodeURIComponent(recommendation.menuName)}/800/600`;

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden transform hover:scale-105 transition-transform duration-300 ease-in-out">
      <div className="relative">
        <img className="w-full h-64 object-cover" src={imageUrl} alt={recommendation.menuName} />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-6">
          <h2 className="text-3xl font-bold text-white tracking-tight">{recommendation.menuName}</h2>
          <p className="text-indigo-200 font-semibold mt-1"><i className="fas fa-store mr-2"></i>{recommendation.restaurantName}</p>
        </div>
      </div>
      <div className="p-6">
        <p className="text-gray-600 mb-4">{recommendation.description}</p>
        
        {groundingChunks.length > 0 && (
          <div className="mb-6">
            <h4 className="font-semibold text-gray-800 mb-2">관련 식당 정보 (지도):</h4>
            <ul className="space-y-2">
              {groundingChunks.map((chunk, index) => (
                <li key={index}>
                  <a
                    href={chunk.maps.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 hover:underline"
                  >
                    <i className="fas fa-map-marker-alt"></i>
                    <span>{chunk.maps.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          onClick={onRetry}
          disabled={isLoading}
          className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-all duration-300 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <i className="fas fa-spinner animate-spin"></i>
              <span>추천 중...</span>
            </>
          ) : (
            <>
              <i className="fas fa-redo-alt"></i>
              <span>다시 추천받기</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default RecommendationCard;
