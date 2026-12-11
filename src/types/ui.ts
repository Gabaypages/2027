export type Language = 'fil' | 'ceb' | 'ilo' | 'en';
export type ComplexityMode = 'simple' | 'detailed';
export type SectorTopicId = 'doh' | 'agriculture' | 'irrigation';

export interface DetailedJumpTarget {
  searchQuery?: string;
  expandDeptId?: string;
}
