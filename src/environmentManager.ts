import * as vscode from 'vscode';

interface Environment {
  name: string;
  variables: Record<string, string>;
}

export class EnvironmentManager {
  private environments: Environment[] = [];
  private activeEnvironment: string = '';

  constructor(private context: vscode.ExtensionContext) {
    this.loadEnvironmentsFromStorage();
  }

  async createEnvironment(name: string): Promise<void> {
    const existingEnv = this.environments.find(env => env.name === name);
    if (existingEnv) {
      throw new Error(`Environment '${name}' already exists`);
    }

    const newEnvironment: Environment = {
      name,
      variables: {}
    };

    this.environments.push(newEnvironment);
    await this.saveEnvironmentsToStorage();
  }

  async deleteEnvironment(name: string): Promise<void> {
    this.environments = this.environments.filter(env => env.name !== name);
    if (this.activeEnvironment === name) {
      this.activeEnvironment = '';
    }
    await this.saveEnvironmentsToStorage();
  }

  async setActiveEnvironment(name: string): Promise<void> {
    const env = this.environments.find(e => e.name === name);
    if (!env) {
      throw new Error(`Environment '${name}' not found`);
    }
    this.activeEnvironment = name;
    await this.saveEnvironmentsToStorage();
  }

  getActiveEnvironment(): Environment | undefined {
    return this.environments.find(env => env.name === this.activeEnvironment);
  }

  getEnvironments(): Environment[] {
    return this.environments;
  }

  async updateVariable(environmentName: string, key: string, value: string): Promise<void> {
    const env = this.environments.find(e => e.name === environmentName);
    if (!env) {
      throw new Error(`Environment '${environmentName}' not found`);
    }

    if (value.trim() === '') {
      delete env.variables[key];
    } else {
      env.variables[key] = value;
    }

    await this.saveEnvironmentsToStorage();
  }

  replaceVariables(text: string): string {
    const activeEnv = this.getActiveEnvironment();
    if (!activeEnv) {
      return text;
    }

    let result = text;
    for (const [key, value] of Object.entries(activeEnv.variables)) {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      result = result.replace(regex, value);
    }

    return result;
  }

  private async saveEnvironmentsToStorage(): Promise<void> {
    await this.context.globalState.update('environments', this.environments);
    await this.context.globalState.update('activeEnvironment', this.activeEnvironment);
  }

  private async loadEnvironmentsFromStorage(): Promise<void> {
    this.environments = this.context.globalState.get<Environment[]>('environments', [
      {
        name: 'Default',
        variables: {}
      }
    ]);
    this.activeEnvironment = this.context.globalState.get<string>('activeEnvironment', 'Default');
  }
}
