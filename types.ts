
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type CuisineType = '한식' | '중식' | '일식' | '양식' | '분식' | '아무거나';
export type SpiceLevel = '안맵게' | '조금 맵게' | '맵게' | '상관없음';

export interface Preferences {
  cuisine: CuisineType;
  spiceLevel: SpiceLevel;
}

export interface Recommendation {
  menuName: string;
  restaurantName: string;
  description: string;
}

export interface GroundingChunk {
  maps: {
    uri: string;
    title: string;
  }
}
