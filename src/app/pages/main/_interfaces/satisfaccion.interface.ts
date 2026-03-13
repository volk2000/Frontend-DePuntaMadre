export type Period = 'week' | 'month' | 'quarter';

export interface Review {
  id:          number;
  name:        string;
  initials:    string;
  avatarColor: string;
  score:       number;
  food:        number;
  service:     number;
  speed:       number;
  ambience:    number;
  overall:     number;
  comment:     string | null;
  waiterId:    number;
  time:        string;
  mesa:        string;
}

export interface Waiter {
  id:       number;
  name:     string;
  initials: string;
  color:    string;
}

export interface Dim {
  id:    string;
  label: string;
  icon:  string;
  color: string;
}

export interface NpsData {
  promoters:   number;
  passives:    number;
  detractors:  number;
  score:       number;
}

export interface TrendData {
  labels: string[];
  values: number[];
}

export interface TooltipInfo {
  visible: boolean;
  label:   string;
  value:   string;
  x:       number;
  y:       number;
}