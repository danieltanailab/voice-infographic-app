export type Metric = {
  label: string;
  value: string;
};

export type TimelineItem = {
  dateOrPhase: string;
  description: string;
};

export type Section = {
  heading: string;
  bullets: string[];
};

export type StructuredData = {
  title: string;
  summary?: string;
  sections: Section[];
  metrics?: Metric[];
  timeline?: TimelineItem[];
  actionItems?: string[];
};

