interface Request {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

export class CodeGenerator {
  static generateCurl(request: Request): string {
    let curl = `curl -X ${request.method} '${request.url}'`;

    // Add headers
    for (const [key, value] of Object.entries(request.headers)) {
      curl += ` \\\n  -H '${key}: ${value}'`;
    }

    // Add body
    if (request.body && ['POST', 'PUT', 'PATCH'].includes(request.method)) {
      curl += ` \\\n  -d '${request.body}'`;
    }

    return curl;
  }

  static generateJavaScript(request: Request): string {
    const headers = JSON.stringify(request.headers, null, 2);
    const body = request.body ? JSON.stringify(JSON.parse(request.body), null, 2) : 'null';

    return `// JavaScript fetch
fetch('${request.url}', {
  method: '${request.method}',
  headers: ${headers},
  body: ${body}
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));`;
  }

  static generateAxios(request: Request): string {
    const headers = JSON.stringify(request.headers, null, 2);
    const body = request.body ? JSON.stringify(JSON.parse(request.body), null, 2) : 'null';

    return `// Axios
const axios = require('axios');

const config = {
  method: '${request.method}',
  url: '${request.url}',
  headers: ${headers},
  data: ${body}
};

axios(config)
.then(response => console.log(JSON.stringify(response.data, null, 2)))
.catch(error => console.log(error));`;
  }

  static generatePython(request: Request): string {
    const headers = JSON.stringify(request.headers, null, 2);
    const body = request.body ? JSON.stringify(JSON.parse(request.body), null, 2) : 'None';

    return `# Python requests
import requests
import json

url = '${request.url}'
headers = ${headers}
data = ${body}

response = requests.${request.method.toLowerCase()}(url, headers=headers, json=data)
print(response.json())`;
  }

  static generatePHP(request: Request): string {
    const headers = Object.entries(request.headers)
      .map(([key, value]) => `  '${key}': '${value}'`)
      .join(',\n');

    const body = request.body ? `'${request.body}'` : 'null';

    return `<?php
// PHP cURL
$curl = curl_init();

curl_setopt_array($curl, [
  CURLOPT_URL => '${request.url}',
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_ENCODING => '',
  CURLOPT_MAXREDIRS => 10,
  CURLOPT_TIMEOUT => 0,
  CURLOPT_FOLLOWLOCATION => true,
  CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
  CURLOPT_CUSTOMREQUEST => '${request.method}',
  CURLOPT_POSTFIELDS => ${body},
  CURLOPT_HTTPHEADER => [
${headers}
  ],
]);

$response = curl_exec($curl);
curl_close($curl);
echo $response;
?>`;
  }

  static generateJava(request: Request): string {
    const headers = Object.entries(request.headers)
      .map(([key, value]) => `      request.setHeader("${key}", "${value}");`)
      .join('\n');

    const body = request.body ? `'${request.body}'` : 'null';

    return `// Java HttpClient
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

HttpClient client = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create("${request.url}"))
        .header("Content-Type", "application/json")
        .method("${request.method}", HttpRequest.BodyPublishers.ofString(${body}))
        .build();

HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.body());`;
  }
}
