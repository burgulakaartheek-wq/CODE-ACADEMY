export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: string;
  category: string;
  duration: string;
  icon: string;
  published: boolean;
  sort_order: number;
}

export interface Lesson {
  id: string;
  course_id: string;
  title: string;
  content: string;
  content_html: string | null;
  quiz: QuizQuestion[];
  sort_order: number;
}

export interface Profile {
  id: string;
  display_name: string;
  created_at: string;
}
