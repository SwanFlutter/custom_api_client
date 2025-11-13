import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { RequestManager } from './requestManager';
import { EnvironmentManager } from './environmentManager';
import { CollectionManager } from './collectionManager';
import { CodeGenerator } from './codeGenerator';

export class SidebarProvider implements vscode.WebviewViewProvider {
  private _view?: vscode.WebviewView;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _requestManager: RequestManager,
    private readonly _environmentManager: EnvironmentManager,
    private readonly _collectionManager: CollectionManager
  ) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri]
    };

    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    webviewView.webview.onDidReceiveMessage(async (data: any) => {
      switch (data.type) {
        case 'sendRequest':
          await this._handleSendRequest(data.request);
          break;
        case 'saveRequest':
          await this._requestManager.saveRequest(data.request);
          break;
        case 'loadRequests':
          const requests = await this._requestManager.loadRequests();
          webviewView.webview.postMessage({ type: 'requestsLoaded', requests });
          break;
        case 'loadEnvironments':
          const environments = this._environmentManager.getEnvironments();
          const activeEnv = this._environmentManager.getActiveEnvironment();
          webviewView.webview.postMessage({ 
            type: 'environmentsLoaded', 
            environments,
            activeEnvironment: activeEnv?.name || ''
          });
          break;
        case 'setActiveEnvironment':
          await this._environmentManager.setActiveEnvironment(data.name);
          break;
        case 'createEnvironment':
          await this._environmentManager.createEnvironment(data.name);
          break;
        case 'updateEnvironmentVariable':
          await this._environmentManager.updateVariable(data.environment, data.key, data.value);
          break;
        case 'loadCollections':
          const collections = this._collectionManager.getCollections();
          webviewView.webview.postMessage({ type: 'collectionsLoaded', collections });
          break;
        case 'saveRequestToCollection':
          await this._collectionManager.saveRequest(data.collectionId, data.folderId, data.request);
          break;
        case 'generateCode':
          const code = this._generateCode(data.request, data.language);
          webviewView.webview.postMessage({ type: 'codeGenerated', code, language: data.language });
          break;
      }
    });
  }

  private async _handleSendRequest(request: any) {
    try {
      // Replace environment variables
      const processedRequest = {
        ...request,
        url: this._environmentManager.replaceVariables(request.url),
        headers: Object.fromEntries(
          Object.entries(request.headers || {}).map(([key, value]) => [
            key,
            this._environmentManager.replaceVariables(value as string)
          ])
        ),
        body: request.body ? this._environmentManager.replaceVariables(request.body) : request.body
      };

      const response = await this._requestManager.sendRequest(processedRequest);
      this._view?.webview.postMessage({ type: 'response', response });
    } catch (error: any) {
      this._view?.webview.postMessage({ 
        type: 'error', 
        error: error.message 
      });
    }
  }

  public newRequest() {
    this._view?.webview.postMessage({ type: 'newRequest' });
  }

  public sendRequest() {
    this._view?.webview.postMessage({ type: 'triggerSend' });
  }

  public changeEnvironment() {
    this._view?.webview.postMessage({ type: 'openEnvironmentDialog' });
  }

  public generateCode() {
    this._view?.webview.postMessage({ type: 'openCodeDialog' });
  }

  public async importCollection() {
    const options: vscode.OpenDialogOptions = {
      canSelectMany: false,
      openLabel: 'Import Collection',
      filters: {
        'JSON Files': ['json']
      }
    };

    const fileUri = await vscode.window.showOpenDialog(options);
    if (fileUri && fileUri[0]) {
      const content = await vscode.workspace.fs.readFile(fileUri[0]);
      const collectionData = Buffer.from(content).toString('utf8');
      
      try {
        await this._collectionManager.importCollection(collectionData);
        vscode.window.showInformationMessage('Collection imported successfully!');
      } catch (error: any) {
        vscode.window.showErrorMessage(`Failed to import collection: ${error.message}`);
      }
    }
  }

  public async exportCollection() {
    const collections = this._collectionManager.getCollections();
    if (collections.length === 0) {
      vscode.window.showInformationMessage('No collections to export');
      return;
    }

    const collectionNames = collections.map(c => c.name);
    const selected = await vscode.window.showQuickPick(collectionNames, {
      placeHolder: 'Select collection to export'
    });

    if (selected) {
      const collection = collections.find(c => c.name === selected);
      if (collection) {
        const exportData = await this._collectionManager.exportCollection(collection.id);
        const uri = await vscode.window.showSaveDialog({
          defaultUri: vscode.Uri.file(`${collection.name}.json`),
          filters: {
            'JSON Files': ['json']
          }
        });

        if (uri) {
          await vscode.workspace.fs.writeFile(uri, Buffer.from(exportData, 'utf8'));
          vscode.window.showInformationMessage('Collection exported successfully!');
        }
      }
    }
  }

  private _generateCode(request: any, language: string): string {
    switch (language) {
      case 'curl':
        return CodeGenerator.generateCurl(request);
      case 'javascript':
        return CodeGenerator.generateJavaScript(request);
      case 'axios':
        return CodeGenerator.generateAxios(request);
      case 'python':
        return CodeGenerator.generatePython(request);
      case 'php':
        return CodeGenerator.generatePHP(request);
      case 'java':
        return CodeGenerator.generateJava(request);
      default:
        return '// Unsupported language';
    }
  }

  private _getHtmlForWebview(webview: vscode.Webview) {
    try {
      const htmlPath = path.join(__dirname, 'webview.html');
      if (!fs.existsSync(htmlPath)) {
        return '<html><body><h1>Error: webview.html not found</h1></body></html>';
      }
      const htmlContent = fs.readFileSync(htmlPath, 'utf8');
      return htmlContent;
    } catch (error) {
      return `<html><body><h1>Error loading webview</h1><p>${error}</p></body></html>`;
    }
  }
}
