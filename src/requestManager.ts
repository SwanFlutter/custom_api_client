import axios, { AxiosRequestConfig } from 'axios';
import * as vscode from 'vscode';

interface Request {
  id: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  timestamp: number;
}

export class RequestManager {
  private requests: Request[] = [];

  constructor(private context: vscode.ExtensionContext) {
    this.loadRequestsFromStorage();
  }

  async sendRequest(request: any) {
    const startTime = Date.now();
    
    const config: AxiosRequestConfig = {
      method: request.method,
      url: request.url,
      headers: request.headers || {},
      timeout: vscode.workspace.getConfiguration('customApiClient').get('timeout', 30000),
      maxRedirects: vscode.workspace.getConfiguration('customApiClient').get('followRedirects', true) ? 5 : 0
    };

    if (request.body && ['POST', 'PUT', 'PATCH'].includes(request.method)) {
      try {
        config.data = JSON.parse(request.body);
        if (config.headers) {
          config.headers['Content-Type'] = 'application/json';
        }
      } catch {
        config.data = request.body;
      }
    }

    try {
      const response = await axios(config);
      const endTime = Date.now();

      return {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data,
        time: endTime - startTime
      };
    } catch (error: any) {
      const endTime = Date.now();
      
      if (error.response) {
        return {
          status: error.response.status,
          statusText: error.response.statusText,
          headers: error.response.headers,
          data: error.response.data,
          time: endTime - startTime
        };
      }
      
      throw new Error(error.message || 'Request failed');
    }
  }

  async saveRequest(request: any) {
    const newRequest: Request = {
      id: Date.now().toString(),
      method: request.method,
      url: request.url,
      headers: request.headers,
      body: request.body,
      timestamp: Date.now()
    };

    this.requests.unshift(newRequest);
    if (this.requests.length > 50) {
      this.requests = this.requests.slice(0, 50);
    }

    await this.context.globalState.update('savedRequests', this.requests);
  }

  async loadRequests(): Promise<Request[]> {
    return this.requests;
  }

  private async loadRequestsFromStorage() {
    const saved = this.context.globalState.get<Request[]>('savedRequests', []);
    this.requests = saved;
  }
}
