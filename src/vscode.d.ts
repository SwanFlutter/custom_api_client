declare module 'vscode' {
  export interface ExtensionContext {
    globalState: {
      get<T>(key: string, defaultValue?: T): T;
      update(key: string, value: any): Thenable<void>;
    };
    subscriptions: { dispose(): any }[];
  }

  export interface WebviewView {
    webview: Webview;
  }

  export interface Webview {
    options: {
      enableScripts: boolean;
      localResourceRoots: readonly Uri[];
    };
    html: string;
    postMessage(message: any): void;
    onDidReceiveMessage(listener: (e: any) => any): Disposable;
  }

  export interface WebviewViewResolveContext {
    [key: string]: any;
  }

  export interface WebviewViewProvider {
    resolveWebviewView(
      webviewView: WebviewView,
      context: WebviewViewResolveContext,
      token: CancellationToken
    ): void | Thenable<void>;
  }

  export interface CancellationToken {
    isCancellationRequested: boolean;
    onCancellationRequested: (listener: () => any) => Disposable;
  }

  export interface Disposable {
    dispose(): void;
  }

  export interface Uri {
    fsPath: string;
  }

  export interface WorkspaceConfiguration {
    get<T>(section: string, defaultValue?: T): T;
  }

  export namespace window {
    export function registerWebviewViewProvider(
      viewId: string,
      provider: WebviewViewProvider
    ): Disposable;

    export function showInformationMessage(message: string): Thenable<void>;
    export function showErrorMessage(message: string): Thenable<void>;
    export function showQuickPick(
      items: string[] | Thenable<string[]>,
      options?: { placeHolder?: string }
    ): Thenable<string | undefined>;
    export function showOpenDialog(
      options?: OpenDialogOptions
    ): Thenable<Uri[] | undefined>;
    export function showSaveDialog(
      options?: SaveDialogOptions
    ): Thenable<Uri | undefined>;
  }

  export interface OpenDialogOptions {
    canSelectMany?: boolean;
    openLabel?: string;
    filters?: { [name: string]: string[] };
  }

  export interface SaveDialogOptions {
    defaultUri?: Uri;
    filters?: { [name: string]: string[] };
  }

  export namespace commands {
    export function registerCommand(
      command: string,
      callback: (...args: any[]) => any
    ): Disposable;
  }

  export namespace workspace {
    export function getConfiguration(section?: string): WorkspaceConfiguration;
    export const fs: {
      readFile(uri: Uri): Thenable<Uint8Array>;
      writeFile(uri: Uri, content: Uint8Array): Thenable<void>;
    };
  }

  export namespace Uri {
    export function joinPath(base: Uri, ...pathSegments: string[]): Uri;
    export function file(path: string): Uri;
  }

  export namespace env {
    export const appName: string;
  }
}
