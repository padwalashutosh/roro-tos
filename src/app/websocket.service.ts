import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private socket!: WebSocket;
  private messageSubject = new Subject<any>();
  public messages$ = this.messageSubject.asObservable();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private fakeDataInterval: any;

  constructor() {
    this.connect();
  }

  connect(url: string = 'wss://your-api-endpoint/containers/ws'): void {
    try {
      if (this.socket) {
        this.socket.close();
      }

      this.socket = new WebSocket(url);

      this.socket.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.stopFakeData();
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.messageSubject.next(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.startFakeData();
      };

      this.socket.onclose = (event) => {
        console.log(`WebSocket closed: ${event.reason}`);
        if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
          setTimeout(() => {
            this.reconnectAttempts++;
            console.log(`Reconnecting attempt ${this.reconnectAttempts}...`);
            this.connect(url);
          }, this.reconnectDelay);
        } else {
          this.startFakeData();
        }
      };

    } catch (error) {
      console.error('WebSocket initialization error:', error);
      this.startFakeData();
    }
  }

  private startFakeData(): void {
    if (this.fakeDataInterval) return;

    console.log('Starting fake data generation');
    
    // Initial load simulation
    setTimeout(() => {
      this.messageSubject.next({
        type: 'initial-load',
        data: this.generateFakeContainers(100)
      });
    }, 1000);

    // Periodic updates
    this.fakeDataInterval = setInterval(() => {
      this.messageSubject.next({
        type: 'container-updates',
        data: this.generateFakeUpdates(10)
      });
    }, 3000);
  }

  private stopFakeData(): void {
    if (this.fakeDataInterval) {
      clearInterval(this.fakeDataInterval);
      this.fakeDataInterval = null;
    }
  }

  private generateFakeContainers(count: number): any[] {
    const containers = [];
    const types = ['dry', 'reefer', 'hazardous', 'special'];
    const statuses = ['empty', 'loaded'];
    
    for (let i = 0; i < count; i++) {
      containers.push({
        id: `CTN-FAKE-${1000 + i}`,
        latitude: 12.9716 + (Math.random() * 0.1 - 0.05),
        longitude: 77.5946 + (Math.random() * 0.1 - 0.05),
        row: Math.floor(Math.random() * 20),
        tier: Math.floor(Math.random() * 5),
        size: Math.random() > 0.3 ? '40ft' : '20ft',
        status: statuses[Math.floor(Math.random() * statuses.length)],
        type: types[Math.floor(Math.random() * types.length)]
      });
    }
    return containers;
  }

  private generateFakeUpdates(count: number): any[] {
    const updates = [];
    const statuses = ['empty', 'loaded'];
    
    for (let i = 0; i < count; i++) {
      updates.push({
        id: `CTN-FAKE-${1000 + Math.floor(Math.random() * 100)}`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        position: {
          x: Math.random() * 1000 - 500,
          y: Math.floor(Math.random() * 5) * 2.6,
          z: Math.random() * 1000 - 500
        },
        color: `#${Math.floor(Math.random()*16777215).toString(16)}`
      });
    }
    return updates;
  }

  sendMessage(message: any): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    } else {
      console.log('Simulating WebSocket message:', message);
      // For fake data, echo back highlight messages
      if (message.type === 'container-highlight') {
        setTimeout(() => {
          this.messageSubject.next({
            type: 'container-highlight',
            containerId: message.containerId
          });
        }, 200);
      }
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.close();
    }
    this.stopFakeData();
  }

  getConnectionState(): string {
    if (!this.socket) return 'disconnected';
    
    switch (this.socket.readyState) {
      case WebSocket.CONNECTING: return 'connecting';
      case WebSocket.OPEN: return 'connected';
      case WebSocket.CLOSING: return 'closing';
      case WebSocket.CLOSED: return 'disconnected';
      default: return 'unknown';
    }
  }
}