// Service Client - connects to backend services  
// Backend: TimeService / RandomPostService / MessageService

const TIME_SERVICE_URL = window.ENV?.TIME_SERVICE_URL ?? 'http://localhost:8001';
const RANDOM_POST_SERVICE_URL = window.ENV?.RANDOM_POST_SERVICE_URL ?? 'http://localhost:8002';
const MESSAGE_SERVICE_URL = window.ENV?.MESSAGE_SERVICE_URL ?? 'http://localhost:8003';

export interface TimeResponse {
  time: string;
}

export const fetchTime = async (): Promise<TimeResponse> => {
  const response = await fetch(`${TIME_SERVICE_URL}/time`);
  if (!response.ok) {
    throw new Error(`TimeService returned ${response.status}`);
  }
  return response.json();
};

export interface RandomPostResponse {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export const fetchRandomPost = async (): Promise<RandomPostResponse> => {
  const response = await fetch(`${RANDOM_POST_SERVICE_URL}/randomPost`);
  if (!response.ok) {
    throw new Error(`RandomPostService returned ${response.status}`);
  }
  return response.json();
};

export interface Message {
  id: number;
  content: string;
}

export interface CreateMessagePayload {
  content: string;
}

export const createMessage = async (payload: CreateMessagePayload): Promise<Message> => {
  const response = await fetch(`${MESSAGE_SERVICE_URL}/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`MessageService returned ${response.status}`);
  }
  return response.json();
};

export const fetchMessage = async (id: number): Promise<Message> => {
  const response = await fetch(`${MESSAGE_SERVICE_URL}/message/${id}`);
  if (!response.ok) {
    throw new Error(`MessageService returned ${response.status}`);
  }
  return response.json();
};

export const fetchAllMessages = async (): Promise<Message[]> => {
  const response = await fetch(`${MESSAGE_SERVICE_URL}/messages`);
  if (!response.ok) {
    throw new Error(`MessageService returned ${response.status}`);
  }
  return response.json();
};