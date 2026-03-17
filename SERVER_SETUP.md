# Server Setup Instructions

You need to serve the files through a web server. Choose one of the methods below:

## Option 1: Node.js (Recommended)

### If you have Node.js installed:

1. Open PowerShell in the FormFill folder
2. Run this command:
```powershell
node server.js
```

3. Open your browser to: **http://localhost:8000**

If Node.js is not installed, download from https://nodejs.org/

---

## Option 2: Python (No Installation Needed on Most Windows)

### Python 3.x:
```powershell
python -m http.server 8000
```

### Python 2.x:
```powershell
python -m SimpleHTTPServer 8000
```

Then open: **http://localhost:8000**

---

## Option 3: Windows Live Server Extension (Easiest)

If you use VS Code:

1. Install "Live Server" extension (by Ritwick Dey)
2. Right-click `index.html` → "Open with Live Server"
3. Browser opens automatically at correct address

---

## Option 4: Quick PowerShell HTTP Server

Run this in PowerShell in the FormFill folder:

```powershell
$ROOT = Get-Location
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:8000/")
$listener.Start()
Write-Host "Server running at http://localhost:8000"

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    
    $path = $request.Url.LocalPath
    if ($path -eq "/") { $path = "/index.html" }
    
    $file = Join-Path $ROOT $path
    
    if (Test-Path $file) {
        $content = [System.IO.File]::ReadAllBytes($file)
        $response.ContentLength64 = $content.Length
        $response.OutputStream.Write($content, 0, $content.Length)
    } else {
        $response.StatusCode = 404
    }
    $response.Close()
}
```

---

## ✅ Once Server is Running

1. Open http://localhost:8000 in your browser
2. Allow microphone access when prompted
3. Click the microphone button
4. Start speaking!

---

## 🆘 Troubleshooting

**"Port 8000 already in use"**
- Use a different port: Change `8000` to `8001` or `8002`

**"Command not found" (Node.js)**
- Node.js not installed. Use Python option instead, or install from nodejs.org

**"Command not found" (Python)**
- Python not installed. Use Node.js option or install from python.org

**Browser says "Cannot GET /index.html"**
- Make sure you're running the server from the FormFill folder
- Check the server startup message confirms correct directory

---

**My recommendation:** Use Option 1 (Node.js) or Option 3 (VS Code Live Server) - they're the easiest!
