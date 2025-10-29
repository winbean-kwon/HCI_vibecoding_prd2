import React from 'react';
import { Preferences, CuisineType, SpiceLevel } from '../types';
import { CUISINE_OPTIONS, SPICE_LEVEL_OPTIONS } from '../constants';

interface PreferenceSelectorProps {
  preferences: Preferences;
  onPreferenceChange: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
  disabled: boolean;
}

// Fix: Refactored PreferenceButton to be a standalone function component with a dedicated props type.
// This corrects the TypeScript error by improving how generic types are handled in JSX.
// It also improves performance by preventing the component from being redefined on every render.
type PreferenceButtonProps<T extends string> = {
  value: T;
  selectedValue: T;
  onClick: (value: T) => void;
  disabled: boolean;
  iconClass: string;
};

function PreferenceButton<T extends string>({
  value,
  selectedValue,
  onClick,
  disabled,
  iconClass,
}: PreferenceButtonProps<T>) {
  const isSelected = value === selectedValue;
  return (
    <button
      onClick={() => onClick(value)}
      disabled={disabled}
      className={`
        flex-1 px-3 py-2 text-sm md:text-base rounded-lg transition-all duration-200
        flex items-center justify-center gap-2
        ${isSelected ? 'bg-indigo-600 text-white shadow-lg transform -translate-y-1' : 'bg-white text-gray-700 hover:bg-gray-200'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <i className={iconClass}></i>
      <span>{value}</span>
    </button>
  );
}

const PreferenceSelector: React.FC<PreferenceSelectorProps> = ({ preferences, onPreferenceChange, disabled }) => {
  
  const cuisineIcons: Record<CuisineType, string> = {
    '한식': 'fas fa-utensils',
    '중식': 'fas fa-cloud',
    '일식': 'fas fa-fish',
    '양식': 'fas fa-pizza-slice',
    '분식': 'fas fa-cookie-bite',
    '아무거나': 'fas fa-random',
  };

  const spiceIcons: Record<SpiceLevel, string> = {
    '안맵게': 'fas fa-leaf',
    '조금 맵게': 'fas fa-pepper-hot',
    '맵게': 'fas fa-fire',
    '상관없음': 'fas fa-random',
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2 text-center">어떤 종류의 음식을 원하세요?</h3>
        <div className="flex gap-2 p-1 bg-gray-200 rounded-xl">
          {CUISINE_OPTIONS.map(cuisine => (
            <PreferenceButton
              key={cuisine}
              value={cuisine}
              selectedValue={preferences.cuisine}
              onClick={(value) => onPreferenceChange('cuisine', value)}
              disabled={disabled}
              iconClass={cuisineIcons[cuisine]}
            />
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2 text-center">맵기는 어느 정도로 할까요?</h3>
        <div className="flex gap-2 p-1 bg-gray-200 rounded-xl">
          {SPICE_LEVEL_OPTIONS.map(level => (
            <PreferenceButton
              key={level}
              value={level}
              selectedValue={preferences.spiceLevel}
              onClick={(value) => onPreferenceChange('spiceLevel', value)}
              disabled={disabled}
              iconClass={spiceIcons[level]}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default PreferenceSelector;
