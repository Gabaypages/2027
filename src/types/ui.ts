export type Language = 'fil' | 'pag' | 'ceb' | 'ilo' | 'en';
export type ComplexityMode = 'simple' | 'detailed';
export type SectorTopicId = 'doh' | 'agriculture' | 'irrigation';
export type AppScope = 'pangasinan' | 'national';

export interface DetailedJumpTarget {
  searchQuery?: string;
  expandDeptId?: string;
}
