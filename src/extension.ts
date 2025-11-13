import * as vscode from 'vscode';
import { RequestManager } from './requestManager';
import { SidebarProvider } from './sidebarProvider';
import { EnvironmentManager } from './environmentManager';
import { CollectionManager } from './collectionManager';

export function activate(context: vscode.ExtensionContext) {
  const requestManager = new RequestManager(context);
  const environmentManager = new EnvironmentManager(context);
  const collectionManager = new CollectionManager(context);
  const sidebarProvider = new SidebarProvider(context.extensionUri, requestManager, environmentManager, collectionManager);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('custom-api-client-sidebar', sidebarProvider)
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('custom-api-client.newRequest', () => {
      sidebarProvider.newRequest();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('custom-api-client.sendRequest', () => {
      sidebarProvider.sendRequest();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('custom-api-client.changeEnvironment', () => {
      sidebarProvider.changeEnvironment();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('custom-api-client.generateCode', () => {
      sidebarProvider.generateCode();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('custom-api-client.importCollection', () => {
      sidebarProvider.importCollection();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('custom-api-client.exportCollection', () => {
      sidebarProvider.exportCollection();
    })
  );
}

export function deactivate() {}
