import * as vscode from 'vscode';

interface Request {
  id: string;
  name: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  description?: string;
}

interface Collection {
  id: string;
  name: string;
  description?: string;
  requests: Request[];
  folders?: Folder[];
}

interface Folder {
  id: string;
  name: string;
  description?: string;
  requests: Request[];
}

export class CollectionManager {
  private collections: Collection[] = [];

  constructor(private context: vscode.ExtensionContext) {
    this.loadCollectionsFromStorage();
  }

  async createCollection(name: string, description?: string): Promise<string> {
    const collection: Collection = {
      id: Date.now().toString(),
      name,
      description,
      requests: [],
      folders: []
    };

    this.collections.push(collection);
    await this.saveCollectionsToStorage();
    return collection.id;
  }

  async deleteCollection(collectionId: string): Promise<void> {
    this.collections = this.collections.filter(c => c.id !== collectionId);
    await this.saveCollectionsToStorage();
  }

  async createFolder(collectionId: string, name: string, description?: string): Promise<string> {
    const collection = this.collections.find(c => c.id === collectionId);
    if (!collection) {
      throw new Error('Collection not found');
    }

    const folder: Folder = {
      id: Date.now().toString(),
      name,
      description,
      requests: []
    };

    if (!collection.folders) {
      collection.folders = [];
    }
    collection.folders.push(folder);
    await this.saveCollectionsToStorage();
    return folder.id;
  }

  async saveRequest(collectionId: string, folderId: string | null, request: Omit<Request, 'id'>): Promise<string> {
    const collection = this.collections.find(c => c.id === collectionId);
    if (!collection) {
      throw new Error('Collection not found');
    }

    const newRequest: Request = {
      ...request,
      id: Date.now().toString()
    };

    if (folderId) {
      const folder = collection.folders?.find(f => f.id === folderId);
      if (!folder) {
        throw new Error('Folder not found');
      }
      folder.requests.push(newRequest);
    } else {
      collection.requests.push(newRequest);
    }

    await this.saveCollectionsToStorage();
    return newRequest.id;
  }

  async updateRequest(collectionId: string, folderId: string | null, requestId: string, updates: Partial<Request>): Promise<void> {
    const collection = this.collections.find(c => c.id === collectionId);
    if (!collection) {
      throw new Error('Collection not found');
    }

    let requests: Request[];
    if (folderId) {
      const folder = collection.folders?.find(f => f.id === folderId);
      if (!folder) {
        throw new Error('Folder not found');
      }
      requests = folder.requests;
    } else {
      requests = collection.requests;
    }

    const requestIndex = requests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) {
      throw new Error('Request not found');
    }

    requests[requestIndex] = { ...requests[requestIndex], ...updates };
    await this.saveCollectionsToStorage();
  }

  async deleteRequest(collectionId: string, folderId: string | null, requestId: string): Promise<void> {
    const collection = this.collections.find(c => c.id === collectionId);
    if (!collection) {
      throw new Error('Collection not found');
    }

    if (folderId) {
      const folder = collection.folders?.find(f => f.id === folderId);
      if (!folder) {
        throw new Error('Folder not found');
      }
      folder.requests = folder.requests.filter(r => r.id !== requestId);
    } else {
      collection.requests = collection.requests.filter(r => r.id !== requestId);
    }

    await this.saveCollectionsToStorage();
  }

  getCollections(): Collection[] {
    return this.collections;
  }

  getCollection(collectionId: string): Collection | undefined {
    return this.collections.find(c => c.id === collectionId);
  }

  async exportCollection(collectionId: string): Promise<string> {
    const collection = this.collections.find(c => c.id === collectionId);
    if (!collection) {
      throw new Error('Collection not found');
    }

    return JSON.stringify(collection, null, 2);
  }

  async importCollection(collectionData: string): Promise<string> {
    try {
      const collection: Collection = JSON.parse(collectionData);
      
      // Generate new IDs to avoid conflicts
      collection.id = Date.now().toString();
      collection.requests = collection.requests.map(req => ({
        ...req,
        id: Date.now().toString() + Math.random()
      }));

      if (collection.folders) {
        collection.folders = collection.folders.map(folder => ({
          ...folder,
          id: Date.now().toString() + Math.random(),
          requests: folder.requests.map(req => ({
            ...req,
            id: Date.now().toString() + Math.random()
          }))
        }));
      }

      this.collections.push(collection);
      await this.saveCollectionsToStorage();
      return collection.id;
    } catch (error) {
      throw new Error('Invalid collection format');
    }
  }

  private async saveCollectionsToStorage(): Promise<void> {
    await this.context.globalState.update('collections', this.collections);
  }

  private async loadCollectionsFromStorage(): Promise<void> {
    this.collections = this.context.globalState.get<Collection[]>('collections', []);
  }
}
