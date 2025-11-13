# Changelog

All notable changes to the Custom API Client extension will be documented in this file.

## [1.0.1] - 2025-11-13

### Fixed
- Fixed webview loading error in sidebar
- Corrected HTML file path resolution
- Added error handling for webview initialization

### Changed
- Updated README to English (primary language)
- Improved UI error messages
- Enhanced extension stability

### Technical
- Fixed `__dirname` path for webview.html loading
- Added try-catch blocks for better error handling
- Ensured webview.html is included in dist folder

## [1.0.0] - 2025-11-13

### Added
- 🚀 Initial release of Custom API Client
- 📡 HTTP request support (GET, POST, PUT, DELETE, PATCH)
- 🎨 Custom headers management
- 📝 JSON body support
- 📊 Beautiful response display with status, headers, body and timing
- 🌍 Environment management with variables
- 📁 Collection and folder organization
- 💻 Code generation for multiple languages (cURL, JavaScript, Python, PHP, Java)
- 📚 Request history and auto-save
- 🎯 Persian language interface
- ⚙️ Configurable settings (timeout, redirects)
- 📋 Import/Export collection functionality
- 🎨 Modern UI with tabs and responsive design

### Features
- **Environment Variables**: Use `{{variable}}` syntax in URLs, headers, and body
- **Code Generation**: Generate code in 6 different programming languages
- **Collection Management**: Organize requests in collections and folders
- **History Tracking**: Automatic saving and quick access to recent requests
- **Import/Export**: Share collections between projects and teams
- **Responsive UI**: Modern interface with dark/light theme support

### Technical
- Built with TypeScript for type safety
- Uses Axios for HTTP requests
- Webview-based UI with HTML/CSS/JavaScript
- Webpack for bundling and optimization
- VS Code extension API integration

### Documentation
- Comprehensive README with usage examples
- Inline help and tooltips
- Keyboard shortcuts support
- Command palette integration

---

## Development

### Build System
- TypeScript compilation with strict mode
- Webpack bundling for production
- Source maps for debugging
- Automated testing setup

### Dependencies
- Core: Axios for HTTP requests
- Development: TypeScript, Webpack, VS Code APIs
- UI: Modern HTML5/CSS3 with VS Code theming

---

## License

MIT License - see LICENSE file for details.
