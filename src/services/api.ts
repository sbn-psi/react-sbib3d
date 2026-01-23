const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9494/api';

export interface Target {
  id: number;
  name: string;
  modelPath: string;
  materialPath?: string;
  imagePath: string;
  version?: number;
  date?: string;
  fc?: string;
  vir?: string;
  note?: string;
  status?: string;
  comment?: string;
}

export class ApiService {
  async getTarget(id: number): Promise<Target> {
    const response = await fetch(`${API_BASE_URL}/targets/single/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch target: ${response.statusText}`);
    }
    const data = await response.json();
    return data[0]; // API returns array, we want first item
  }

  async getAllTargets(): Promise<Target[]> {
    const response = await fetch(`${API_BASE_URL}/targets/all`);
    if (!response.ok) {
      throw new Error(`Failed to fetch targets: ${response.statusText}`);
    }
    return await response.json();
  }
}

export const apiService = new ApiService();
