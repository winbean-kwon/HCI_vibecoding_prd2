
import { CuisineType, SpiceLevel } from './types';

export const CUISINE_OPTIONS: CuisineType[] = ['한식', '중식', '일식', '양식', '분식', '아무거나'];
export const SPICE_LEVEL_OPTIONS: SpiceLevel[] = ['안맵게', '조금 맵게', '맵게', '상관없음'];

export const INITIAL_PREFERENCES = {
  cuisine: '아무거나' as CuisineType,
  spiceLevel: '상관없음' as SpiceLevel,
};
