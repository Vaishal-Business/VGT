#!/usr/bin/env node
import { Command } from "commander";
import fs from "fs";
import path from "path";
import express from "express";
import chalk from "chalk";
import { glob } from "glob";

const program = new Command();

program
  .option("-i, --input <folder>", "Input VGT_CONFIG folder", "VGT_CONFIG")
  .option("-s, --serve <directory>", "Directory to serve HTML files from", ".")
  .option("--port <port>", "Port to run the server on", "3000")
  .action(async (options) => {
    if (!fs.existsSync(options.input)) {
      console.log(chalk.red(`❌ Input folder does not exist: ${options.input}`));
      return;
    }

    if (!fs.existsSync(options.serve)) {
      console.log(chalk.red(`❌ Serve directory does not exist: ${options.serve}`));
      return;
    }

    const app = express();
    const port = parseInt(options.port);

    // Serve static files from the specified directory (but NOT on the root path)
    app.use('/files', express.static(options.serve));
    app.use(express.json());

    // Main route - serves the translation interface
    app.get('/', (req, res) => {
      res.send(`
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>VGT Translation Interface</title>
    <style>
        :root {
            --bg-primary: #1a1a1a;
            --bg-secondary: #2d2d2d;
            --bg-tertiary: #1f1f1f;
            --text-primary: #e0e0e0;
            --text-secondary: #a0a0a0;
            --accent-primary: #646cff;
            --accent-secondary: #535bf2;
            --border-color: #444;
            --success: #4caf50;
            --warning: #ff9800;
            --error: #f44336;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: var(--bg-primary);
            color: var(--text-primary);
            line-height: 1.6;
            padding: 20px;
        }

        .container {
            max-width: 1400px;
            margin: 0 auto;
        }

        header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 1px solid var(--border-color);
        }

        h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            color: var(--accent-primary);
            background: linear-gradient(45deg, var(--accent-primary), var(--accent-secondary));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .subtitle {
            color: var(--text-secondary);
            font-size: 1.1rem;
        }

        .card {
            background: var(--bg-secondary);
            border: 1px solid var(--border-color);
            border-radius: 12px;
            padding: 25px;
            margin: 15px 0;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .card h2 {
            color: var(--accent-primary);
            margin-bottom: 20px;
            font-size: 1.5rem;
        }

        .settings-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
        }

        .setting-item {
            display: flex;
            flex-direction: column;
        }

        label {
            margin-bottom: 8px;
            color: var(--text-secondary);
            font-weight: 500;
        }

        select, button {
            padding: 12px 15px;
            border-radius: 8px;
            border: 1px solid var(--border-color);
            background: var(--bg-tertiary);
            color: var(--text-primary);
            font-size: 1rem;
            transition: all 0.3s ease;
        }

        select:focus, button:focus {
            outline: none;
            border-color: var(--accent-primary);
            box-shadow: 0 0 0 2px rgba(100, 108, 255, 0.2);
        }

        button {
            background: var(--accent-primary);
            color: white;
            border: none;
            cursor: pointer;
            font-weight: 600;
            margin: 5px;
        }

        button:hover {
            background: var(--accent-secondary);
        }

        button:disabled {
            background: #555;
            cursor: not-allowed;
            opacity: 0.6;
        }

        .btn-primary {
            background: var(--accent-primary);
        }

        .btn-primary:hover {
            background: var(--accent-secondary);
        }

        .btn-secondary {
            background: var(--bg-tertiary);
            border: 1px solid var(--border-color);
        }

        .btn-secondary:hover {
            background: #3a3a3a;
        }

        .status {
            background: var(--bg-tertiary);
            padding: 15px;
            border-radius: 8px;
            margin: 10px 0;
            font-family: monospace;
            white-space: pre-wrap;
            min-height: 100px;
            max-height: 200px;
            overflow-y: auto;
            border: 1px solid var(--border-color);
        }

        .status.loading {
            color: var(--warning);
        }

        .status.success {
            color: var(--success);
        }

        .status.error {
            color: var(--error);
        }

        .file-list {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 15px;
            margin-top: 15px;
        }

        .file-item {
            background: var(--bg-tertiary);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: 15px;
            transition: all 0.3s ease;
        }

        .file-item:hover {
            border-color: var(--accent-primary);
            transform: translateY(-2px);
        }

        .file-name {
            font-weight: 600;
            color: var(--accent-primary);
            margin-bottom: 8px;
        }

        .file-langs {
            color: var(--text-secondary);
            font-size: 0.9rem;
            margin-bottom: 10px;
        }

        .file-path {
            font-size: 0.8rem;
            color: var(--text-secondary);
            font-family: monospace;
            margin-bottom: 8px;
        }

        .lang-tag {
            display: inline-block;
            background: rgba(100, 108, 255, 0.1);
            color: var(--accent-primary);
            padding: 3px 8px;
            border-radius: 12px;
            font-size: 0.8rem;
            margin: 2px;
        }

        .preview {
            margin-top: 20px;
            border-top: 1px solid var(--border-color);
            padding-top: 20px;
        }

        .preview h3 {
            color: var(--accent-primary);
            margin-bottom: 15px;
        }

        .progress-bar {
            width: 100%;
            height: 8px;
            background: var(--bg-tertiary);
            border-radius: 4px;
            overflow: hidden;
            margin: 10px 0;
        }

        .progress-fill {
            height: 100%;
            background: var(--accent-primary);
            width: 0%;
            transition: width 0.3s ease;
        }

        .stats {
            display: flex;
            gap: 20px;
            margin-top: 10px;
            flex-wrap: wrap;
        }

        .stat-item {
            background: var(--bg-tertiary);
            padding: 10px 15px;
            border-radius: 8px;
            min-width: 120px;
        }

        .stat-value {
            font-size: 1.2rem;
            font-weight: bold;
            color: var(--accent-primary);
        }

        .stat-label {
            font-size: 0.8rem;
            color: var(--text-secondary);
        }

        @media (max-width: 768px) {
            .settings-grid {
                grid-template-columns: 1fr;
            }

            .file-list {
                grid-template-columns: 1fr;
            }

            h1 {
                font-size: 2rem;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>🚀 VGT Translation Interface</h1>
            <p class="subtitle">Browser-based HTML translation with ONNX models</p>
        </header>

        <div class="card">
            <h2>Translation Settings</h2>
            <div class="settings-grid">
                <div class="setting-item">
                    <label for="srcLang">Source Language</label>
                    <select id="srcLang">
                        <option value="eng_Latn">English (eng_Latn)</option>
                        <option value="spa_Latn">Spanish (spa_Latn)</option>
                        <option value="fra_Latn">French (fra_Latn)</option>
                        <option value="jpn_Jpan">Japanese (jpn_Jpan)</option>
                        <option value="deu_Latn">German (deu_Latn)</option>
                        <option value="zho_Hans">Chinese (zho_Hans)</option>
                        <option value="ara_Arab">Arabic (ara_Arab)</option>
                        <option value="rus_Cyrl">Russian (rus_Cyrl)</option>
                    </select>
                </div>

                <div class="setting-item">
                    <label for="tgtLang">Target Language</label>
                    <select id="tgtLang">
                        <option value="spa_Latn">Spanish (spa_Latn)</option>
                        <option value="fra_Latn">French (fra_Latn)</option>
                        <option value="jpn_Jpan">Japanese (jpn_Jpan)</option>
                        <option value="eng_Latn">English (eng_Latn)</option>
                        <option value="deu_Latn">German (deu_Latn)</option>
                        <option value="zho_Hans">Chinese (zho_Hans)</option>
                        <option value="ara_Arab">Arabic (ara_Arab)</option>
                        <option value="rus_Cyrl">Russian (rus_Cyrl)</option>
                    </select>
                </div>
            </div>

            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button id="loadTranslatorBtn" class="btn-primary" onclick="loadTranslator()">
                    🚀 Load Translator
                </button>
                <button id="translateBtn" class="btn-primary" onclick="translatePage()" disabled>
                    🌍 Translate Page
                </button>
                <button id="resetBtn" class="btn-secondary" onclick="resetPage()">
                    🔄 Reset
                </button>
            </div>

            <div class="progress-bar" style="display: none;">
                <div class="progress-fill" id="progressFill"></div>
            </div>
        </div>

        <div class="card">
            <h2>Available HTML Files</h2>
            <div id="fileList" class="file-list">
                <div class="file-item">
                    <div class="file-name">Loading files...</div>
                </div>
            </div>
        </div>

        <div class="card">
            <h2>Translation Status</h2>
            <div id="status" class="status">Ready to start translation. Load a translator first.</div>

            <div class="stats">
                <div class="stat-item">
                    <div class="stat-value" id="fileCount">0</div>
                    <div class="stat-label">Files</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value" id="textCount">0</div>
                    <div class="stat-label">Text Entries</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value" id="langCount">0</div>
                    <div class="stat-label">Languages</div>
                </div>
            </div>
        </div>

        <div id="content" class="card preview">
            <h3>Page Preview</h3>
            <div id="htmlPreview" style="min-height: 300px; padding: 20px; background: var(--bg-tertiary); border-radius: 8px;">
                <p style="color: var(--text-secondary); text-align: center;">Select a file to preview</p>
            </div>
        </div>
    </div>

    <script type="importmap">
        {
            "imports": {
                "@xenova/transformers": "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.3.0/+esm"
            }
        }
    </script>

    <script type="module">
        import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.3.0';
        env.allowLocalModels = false; // Skip check for models hosted locally

        let translator = null;
        let currentDict = {};
        let currentHtml = '';
        let currentFileName = '';
        let currentFilePath = '';
        let availableFiles = [];

        // Load available files
        fetch('/api/files')
            .then(response => response.json())
            .then(data => {
                availableFiles = data.files;
                updateFileList();
                updateStats();
            });

        function updateFileList() {
            const fileList = document.getElementById('fileList');
            fileList.innerHTML = '';

            availableFiles.forEach(file => {
                const fileDiv = document.createElement('div');
                fileDiv.className = 'file-item';

                const langsHtml = file.langs.map(lang => 
                    \`<span class="lang-tag">\${lang}</span>\`
                ).join('');

                fileDiv.innerHTML = \`
                    <div class="file-name">\${file.name}</div>
                    <div class="file-path">Path: \${file.path}</div>
                    <div class="file-langs">Target languages:</div>
                    <div>\${langsHtml}</div>
                    <button onclick="loadFile('\${file.name}', '\${encodeURIComponent(file.dict)}', '\${encodeURIComponent(file.langs.join(','))}', '\${encodeURIComponent(file.path)}')" style="margin-top: 10px; width: 100%;">
                        📄 Load File
                    </button>
                \`;
                fileList.appendChild(fileDiv);
            });
        }

        function updateStats() {
            document.getElementById('fileCount').textContent = availableFiles.length;

            let totalTexts = 0;
            let allLangs = new Set();

            availableFiles.forEach(file => {
                const lines = file.dict.split('\\n');
                totalTexts += lines.filter(line => line.includes('=')).length;
                file.langs.forEach(lang => allLangs.add(lang));
            });

            document.getElementById('textCount').textContent = totalTexts;
            document.getElementById('langCount').textContent = allLangs.size;
        }

        window.loadTranslator = async function() {
            const srcLang = document.getElementById('srcLang').value;
            const tgtLang = document.getElementById('tgtLang').value;

            const status = document.getElementById('status');
            status.className = 'status loading';
            status.textContent = 'Loading translator... This may take a moment...';
            document.getElementById('loadTranslatorBtn').disabled = true;
            document.getElementById('progressFill').parentElement.style.display = 'block';

            try {
                translator = await pipeline('translation', 'Xenova/nllb-200-distilled-600M', {
                    progress_callback: (x) => {
                        if (x.status === "downloading") {
                            status.textContent += \`\\nDownloading: \${x.file} (\${Math.round(x.progress * 100)}%)\`;
                        } else if (x.status === "done") {
                            status.textContent += \`\\nDownloaded: \${x.file}\`;
                        } else if (x.status === "ready") {
                            status.textContent += \`\\nModel ready! ✅\`;
                        }
                    }
                });

                status.className = 'status success';
                status.textContent = 'Translator loaded successfully! Ready to translate.';
                document.getElementById('translateBtn').disabled = false;
                document.getElementById('progressFill').style.width = '100%';

                // Update source language based on loaded file if available
                if (currentFileName) {
                    const fileData = availableFiles.find(f => f.name === currentFileName);
                    if (fileData && fileData.sourceLang) {
                        document.getElementById('srcLang').value = fileData.sourceLang;
                    }
                }
            } catch (error) {
                status.className = 'status error';
                status.textContent = 'Error loading translator: ' + error.message;
                document.getElementById('loadTranslatorBtn').disabled = false;
                document.getElementById('progressFill').parentElement.style.display = 'none';
            }
        }

        window.loadFile = async function(fileName, encodedDict, encodedLangs, encodedPath) {
            const status = document.getElementById('status');
            status.className = 'status';
            status.textContent = \`Loading file: \${fileName}\`;

            currentFileName = fileName;
            currentFilePath = decodeURIComponent(encodedPath);

            // Decode the dictionary and languages
            const dictContent = decodeURIComponent(encodedDict);
            const langs = decodeURIComponent(encodedLangs).split(',');

            // Parse dictionary
            const lines = dictContent.split('\\n');
            currentDict = {};
            lines.forEach(line => {
                if (line.includes('=')) {
                    const [id, text] = line.split('=');
                    if (id && text) {
                        currentDict[id.trim()] = text.trim();
                    }
                }
            });

            // Update target language dropdown with available languages from the file
            const tgtLangSelect = document.getElementById('tgtLang');
            Array.from(tgtLangSelect.options).forEach(option => {
                if (!langs.includes(option.value)) {
                    option.style.display = 'none';
                } else {
                    option.style.display = 'block';
                }
            });

            // If there's a preferred language in the file, select it
            if (langs.length > 0) {
                tgtLangSelect.value = langs[0];
            }

            // Load the HTML file from the specified path
            try {
                // Use fetch to get the HTML file content from the server
                const response = await fetch(\`/api/html/\${encodeURIComponent(currentFilePath)}\`);
                if (response.ok) {
                    const html = await response.text();
                    currentHtml = html;

                    // Display the HTML content
                    document.getElementById('htmlPreview').innerHTML = html;
                    status.textContent = \`File \${fileName} loaded with \${Object.keys(currentDict).length} text entries. Path: \${currentFilePath}\`;
                } else {
                    status.textContent = 'Error: HTML file not found at path: ' + currentFilePath;
                    document.getElementById('htmlPreview').innerHTML = '<p style="color: var(--error);">HTML file not found</p>';
                }
            } catch (error) {
                status.textContent = 'Error loading file: ' + error.message;
                document.getElementById('htmlPreview').innerHTML = '<p style="color: var(--error);">Error loading HTML file</p>';
            }
        }

        window.translatePage = async function() {
            if (!translator) {
                alert('Please load the translator first!');
                return;
            }

            if (Object.keys(currentDict).length === 0) {
                alert('Please load a file first!');
                return;
            }

            const srcLang = document.getElementById('srcLang').value;
            const tgtLang = document.getElementById('tgtLang').value;
            const status = document.getElementById('status');
            const progressFill = document.getElementById('progressFill');

            status.textContent = 'Translating...';
            status.className = 'status loading';
            document.getElementById('progressFill').parentElement.style.display = 'block';
            document.getElementById('translateBtn').disabled = true;

            // Extract all elements with data-vgt attributes
            const elements = document.querySelectorAll('[data-vgt]');
            const totalElements = elements.length;

            for (let i = 0; i < elements.length; i++) {
                const element = elements[i];
                const vgtId = element.getAttribute('data-vgt');
                const originalText = element.textContent.trim();

                if (originalText && currentDict[vgtId]) {
                    try {
                        const result = await translator(originalText, { 
                            src_lang: srcLang, 
                            tgt_lang: tgtLang 
                        });
                        element.textContent = result[0].translation_text;

                        // Update progress
                        const progress = ((i + 1) / totalElements) * 100;
                        progressFill.style.width = \`\${progress}%\`;
                        status.textContent = \`Translating... \${i + 1}/\${totalElements}\`;
                    } catch (error) {
                        console.error('Translation error:', error);
                        status.textContent += \`\\nError translating element \${vgtId}: \${error.message}\`;
                    }
                }
            }

            status.className = 'status success';
            status.textContent = 'Translation complete!';
            document.getElementById('translateBtn').disabled = false;
        }

        window.resetPage = function() {
            if (currentHtml) {
                document.getElementById('htmlPreview').innerHTML = currentHtml;
                document.getElementById('status').textContent = 'Page reset to original state.';
            }
        }
    </script>
</body>
</html>
      `);
    });

    // API route to get available files
    app.get('/api/files', (req, res) => {
      const files = [];

      const configDirs = fs.readdirSync(options.input).filter(item => {
        const itemPath = path.join(options.input, item);
        return fs.statSync(itemPath).isDirectory();
      });

      for (const dir of configDirs) {
        const langsFile = path.join(options.input, dir, `langs.${dir}.ulf`);
        if (fs.existsSync(langsFile)) {
          const langsContent = fs.readFileSync(langsFile, 'utf-8');
          const lines = langsContent.split('\n');
          let targetLangs = [];
          let pagePath = '';

          for (const line of lines) {
            if (line.startsWith('langs to convert are:')) {
              targetLangs = line.replace('langs to convert are:', '').trim().split(',').map(lang => lang.trim());
            } else if (line.startsWith('page:')) {
              pagePath = line.replace('page:', '').trim();
            }
          }

          files.push({
            name: dir,
            langs: targetLangs,
            dict: fs.readFileSync(path.join(options.input, dir, `dict.${dir}.ulf`), 'utf-8'),
            path: pagePath,
            sourceLang: 'eng_Latn' // Default source language, could be extracted from langs file if specified
          });
        }
      }

      res.json({ files });
    });

    // API route to get HTML file content using the path from langs.ulf
    app.get('/api/html/:filePath', (req, res) => {
      const filePath = decodeURIComponent(req.params.filePath);

      // Construct the full path using the serve directory
      const fullPath = path.join(options.serve, filePath);

      // Security check: ensure the path doesn't escape the serve directory
      const resolvedServe = path.resolve(options.serve);
      const resolvedPath = path.resolve(fullPath);

      if (!resolvedPath.startsWith(resolvedServe)) {
        res.status(403).send('Access forbidden');
        return;
      }

      if (fs.existsSync(fullPath)) {
        const htmlContent = fs.readFileSync(fullPath, 'utf-8');
        res.send(htmlContent);
      } else {
        res.status(404).send('HTML file not found');
      }
    });

    // Start server
    app.listen(port, () => {
      console.log(chalk.green(`🚀 VGT Translation Server running at:`));
      console.log(chalk.blue(`   http://localhost:${port}`));
      console.log(chalk.yellow(`📁 VGT_CONFIG folder: ${options.input}`));
      console.log(chalk.yellow(`📁 Serving directory: ${options.serve}`));
      console.log(chalk.gray(`💡 Open your browser to translate HTML files`));
    });
  });

program.parse(process.argv);