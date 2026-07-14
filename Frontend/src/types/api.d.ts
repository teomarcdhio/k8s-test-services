// API Response Interfaces for Backend Services

export interface TimeResponse {
  timestamp: string;
}

export interface RandomPost {
  id?: number | null;
  title: string;
  content: string;
  published_at?: string;
}

export interface MessageDto {
  message_id: number | null;
  sender_name: string;
  receiver_name: string;
  subject: string;
  body_text: string;
  created_date: Date | string;
  is_read_flag: boolean;
}