#!/usr/bin/env node
import { Command } from "commander";
import { JSDOM } from "jsdom";
import chalk from "chalk";
import ProgressBar from "progress";
import {
  getHtmlFiles,
  createBackup,
  ensureDirectory,
  writeFile,
  readFile,
  getFileNameWithoutExt,
  determineOutputPath,
  pathExists,
  getFileStats
} from "./core/fileUtils.js";

// FLORES-200 language codes
const FLORES_LANGUAGES = {
  "ace_Arab": "Acehnese (Arabic script)",
  "ace_Latn": "Acehnese (Latin script)",
  "acm_Arab": "Mesopotamian Arabic",
  "acq_Arab": "Ta’izzi-Adeni Arabic",
  "aeb_Arab": "Tunisian Arabic",
  "afr_Latn": "Afrikaans",
  "ajp_Arab": "South Levantine Arabic",
  "aka_Latn": "Akan",
  "amh_Ethi": "Amharic",
  "apc_Arab": "North Levantine Arabic",
  "arb_Arab": "Modern Standard Arabic",
  "arb_Latn": "Modern Standard Arabic (Romanized)",
  "ars_Arab": "Najdi Arabic",
  "ary_Arab": "Moroccan Arabic",
  "arz_Arab": "Egyptian Arabic",
  "asm_Beng": "Assamese",
  "ast_Latn": "Asturian",
  "awa_Deva": "Awadhi",
  "ayr_Latn": "Central Aymara",
  "azb_Arab": "South Azerbaijani",
  "azj_Latn": "North Azerbaijani",
  "bak_Cyrl": "Bashkir",
  "bam_Latn": "Bambara",
  "ban_Latn": "Balinese",
  "bel_Cyrl": "Belarusian",
  "bem_Latn": "Bemba",
  "ben_Beng": "Bengali",
  "bho_Deva": "Bhojpuri",
  "bjn_Arab": "Banjar (Arabic script)",
  "bjn_Latn": "Banjar (Latin script)",
  "bod_Tibt": "Standard Tibetan",
  "bos_Latn": "Bosnian",
  "bug_Latn": "Buginese",
  "bul_Cyrl": "Bulgarian",
  "cat_Latn": "Catalan",
  "ceb_Latn": "Cebuano",
  "ces_Latn": "Czech",
  "cjk_Latn": "Chokwe",
  "ckb_Arab": "Central Kurdish",
  "crh_Latn": "Crimean Tatar",
  "cym_Latn": "Welsh",
  "dan_Latn": "Danish",
  "deu_Latn": "German",
  "dik_Latn": "Southwestern Dinka",
  "dyu_Latn": "Dyula",
  "dzo_Tibt": "Dzongkha",
  "ell_Grek": "Greek",
  "eng_Latn": "English",
  "epo_Latn": "Esperanto",
  "est_Latn": "Estonian",
  "eus_Latn": "Basque",
  "ewe_Latn": "Ewe",
  "fao_Latn": "Faroese",
  "fij_Latn": "Fijian",
  "fin_Latn": "Finnish",
  "fon_Latn": "Fon",
  "fra_Latn": "French",
  "fur_Latn": "Friulian",
  "fuv_Latn": "Nigerian Fulfulde",
  "gla_Latn": "Scottish Gaelic",
  "gle_Latn": "Irish",
  "glg_Latn": "Galician",
  "grn_Latn": "Guarani",
  "guj_Gujr": "Gujarati",
  "hat_Latn": "Haitian Creole",
  "hau_Latn": "Hausa",
  "heb_Hebr": "Hebrew",
  "hin_Deva": "Hindi",
  "hne_Deva": "Chhattisgarhi",
  "hrv_Latn": "Croatian",
  "hun_Latn": "Hungarian",
  "hye_Armn": "Armenian",
  "ibo_Latn": "Igbo",
  "ilo_Latn": "Ilocano",
  "ind_Latn": "Indonesian",
  "isl_Latn": "Icelandic",
  "ita_Latn": "Italian",
  "jav_Latn": "Javanese",
  "jpn_Jpan": "Japanese",
  "kab_Latn": "Kabyle",
  "kac_Latn": "Jingpho",
  "kam_Latn": "Kamba",
  "kan_Knda": "Kannada",
  "kas_Arab": "Kashmiri (Arabic script)",
  "kas_Deva": "Kashmiri (Devanagari script)",
  "kat_Geor": "Georgian",
  "knc_Arab": "Central Kanuri (Arabic script)",
  "knc_Latn": "Central Kanuri (Latin script)",
  "kaz_Cyrl": "Kazakh",
  "kbp_Latn": "Kabiyè",
  "kea_Latn": "Kabuverdianu",
  "khm_Khmr": "Khmer",
  "kik_Latn": "Kikuyu",
  "kin_Latn": "Kinyarwanda",
  "kir_Cyrl": "Kyrgyz",
  "kmb_Latn": "Kimbundu",
  "kmr_Latn": "Northern Kurdish",
  "kon_Latn": "Kikongo",
  "kor_Hang": "Korean",
  "lao_Laoo": "Lao",
  "lij_Latn": "Ligurian",
  "lim_Latn": "Limburgish",
  "lin_Latn": "Lingala",
  "lit_Latn": "Lithuanian",
  "lmo_Latn": "Lombard",
  "ltg_Latn": "Latgalian",
  "ltz_Latn": "Luxembourgish",
  "lua_Latn": "Luba-Kasai",
  "lug_Latn": "Ganda",
  "luo_Latn": "Luo",
  "lus_Latn": "Mizo",
  "lvs_Latn": "Standard Latvian",
  "mag_Deva": "Magahi",
  "mai_Deva": "Maithili",
  "mal_Mlym": "Malayalam",
  "mar_Deva": "Marathi",
  "min_Arab": "Minangkabau (Arabic script)",
  "min_Latn": "Minangkabau (Latin script)",
  "mkd_Cyrl": "Macedonian",
  "plt_Latn": "Plateau Malagasy",
  "mlt_Latn": "Maltese",
  "mni_Beng": "Meitei (Bengali script)",
  "khk_Cyrl": "Halh Mongolian",
  "mos_Latn": "Mossi",
  "mri_Latn": "Maori",
  "mya_Mymr": "Burmese",
  "nld_Latn": "Dutch",
  "nno_Latn": "Norwegian Nynorsk",
  "nob_Latn": "Norwegian Bokmål",
  "npi_Deva": "Nepali",
  "nso_Latn": "Northern Sotho",
  "nus_Latn": "Nuer",
  "nya_Latn": "Nyanja",
  "oci_Latn": "Occitan",
  "gaz_Latn": "West Central Oromo",
  "ory_Orya": "Odia",
  "pag_Latn": "Pangasinan",
  "pan_Guru": "Eastern Panjabi",
  "pap_Latn": "Papiamento",
  "pes_Arab": "Western Persian",
  "pol_Latn": "Polish",
  "por_Latn": "Portuguese",
  "prs_Arab": "Dari",
  "pbt_Arab": "Southern Pashto",
  "quy_Latn": "Ayacucho Quechua",
  "ron_Latn": "Romanian",
  "run_Latn": "Rundi",
  "rus_Cyrl": "Russian",
  "sag_Latn": "Sango",
  "san_Deva": "Sanskrit",
  "sat_Olck": "Santali",
  "scn_Latn": "Sicilian",
  "shn_Mymr": "Shan",
  "sin_Sinh": "Sinhala",
  "slk_Latn": "Slovak",
  "slv_Latn": "Slovenian",
  "smo_Latn": "Samoan",
  "sna_Latn": "Shona",
  "snd_Arab": "Sindhi",
  "som_Latn": "Somali",
  "sot_Latn": "Southern Sotho",
  "spa_Latn": "Spanish",
  "als_Latn": "Tosk Albanian",
  "srd_Latn": "Sardinian",
  "srp_Cyrl": "Serbian",
  "ssw_Latn": "Swati",
  "sun_Latn": "Sundanese",
  "swe_Latn": "Swedish",
  "swh_Latn": "Swahili",
  "szl_Latn": "Silesian",
  "tam_Taml": "Tamil",
  "tat_Cyrl": "Tatar",
  "tel_Telu": "Telugu",
  "tgk_Cyrl": "Tajik",
  "tgl_Latn": "Tagalog",
  "tha_Thai": "Thai",
  "tir_Ethi": "Tigrinya",
  "taq_Latn": "Tamasheq (Latin script)",
  "taq_Tfng": "Tamasheq (Tifinagh script)",
  "tpi_Latn": "Tok Pisin",
  "tsn_Latn": "Tswana",
  "tso_Latn": "Tsonga",
  "tuk_Latn": "Turkmen",
  "tum_Latn": "Tumbuka",
  "tur_Latn": "Turkish",
  "twi_Latn": "Twi",
  "tzm_Tfng": "Central Atlas Tamazight",
  "uig_Arab": "Uyghur",
  "ukr_Cyrl": "Ukrainian",
  "umb_Latn": "Umbundu",
  "urd_Arab": "Urdu",
  "uzn_Latn": "Northern Uzbek",
  "vec_Latn": "Venetian",
  "vie_Latn": "Vietnamese",
  "war_Latn": "Waray",
  "wol_Latn": "Wolof",
  "xho_Latn": "Xhosa",
  "ydd_Hebr": "Eastern Yiddish",
  "yor_Latn": "Yoruba",
  "yue_Hant": "Yue Chinese",
  "zho_Hans": "Chinese (Simplified)",
  "zho_Hant": "Chinese (Traditional)",
  "zsm_Latn": "Standard Malay",
  "zul_Latn": "Zulu"
};

const program = new Command();

program
  .option("-i, --input <fileOrFolder>", "Input HTML file or folder")
  .option("-o, --output <fileOrFolder>", "Optional output file/folder (default: overwrite input)")
  .option("--ignore <pattern>", "Glob pattern to ignore files")
  .option("--source-lang <code>", "Source language code (FLORES-200)", "eng_Latn")
  .option("--target-langs <codes>", "Comma-separated target language codes (FLORES-200), or 'all' for all languages")
  .option("--backup", "Create backup of original files")
  .option("--progress", "Show progress bar")
  .option("--report", "Generate extraction report")
  .action(async (options) => {
    if (!options.input) {
      console.log(chalk.red("❌ Please provide an input HTML file or folder with --i"));
      return;
    }

    // Validate source language
    if (!FLORES_LANGUAGES[options.sourceLang]) {
      console.log(chalk.red(`❌ Invalid source language code: ${options.sourceLang}`));
      console.log(chalk.yellow(`Available languages: ${Object.keys(FLORES_LANGUAGES).slice(0, 10).join(', ')}...`));
      return;
    }

    // Validate target languages
    let targetLangs = [];
    if (options.targetLangs) {
      if (options.targetLangs === 'all') {
        targetLangs = Object.keys(FLORES_LANGUAGES);
      } else {
        const langs = options.targetLangs.split(',').map(lang => lang.trim());
        for (const lang of langs) {
          if (!FLORES_LANGUAGES[lang]) {
            console.log(chalk.red(`❌ Invalid target language code: ${lang}`));
            console.log(chalk.yellow(`Available languages: ${Object.keys(FLORES_LANGUAGES).slice(0, 10).join(', ')}...`));
            return;
          }
        }
        targetLangs = langs;
      }
    } else {
      // Default to English if no target languages specified
      targetLangs = ['eng_Latn'];
    }

    try {
      const files = getHtmlFiles(options.input, options.ignore);

      // Create VGT_CONFIG directory
      const vgtConfigDir = "VGT_CONFIG";
      ensureDirectory(vgtConfigDir);
      console.log(chalk.blue(`📁 Created ${vgtConfigDir} directory`));

      // Initialize progress bar if requested
      let progressBar;
      if (options.progress && files.length > 0) {
        progressBar = new ProgressBar('Processing [:bar] :percent :etas', {
          complete: '=',
          incomplete: ' ',
          width: 50,
          total: files.length
        });
      }

      // Initialize report data
      const reportData = {
        processedFiles: 0,
        totalTexts: 0,
        files: []
      };

      for (const file of files) {
        // Create backup if requested
        if (options.backup) {
          const backupPath = createBackup(file);
          console.log(chalk.gray(`💾 Backup created: ${backupPath}`));
        }

        const html = readFile(file);

        // Create JSDOM with proper configuration to preserve custom attributes
        const dom = new JSDOM(html, {
          contentType: "text/html",
          resources: "usable",
          runScripts: "outside-only"
        });

        const document = dom.window.document;

        const dict = [];
        let globalId = 0; // ULF uses 0-based IDs

        // Extract text from script tags that might contain dynamic content
        const scriptTags = document.querySelectorAll('script');
        for (const scriptTag of scriptTags) {
          const scriptContent = scriptTag.textContent;

          // Look for common patterns of dynamic text in JavaScript
          const textPatterns = [
            /['"`]([^'`"]{2,500})['"`]/g, // Single, double, or template literals
            /text\s*[:=]\s*['"`]([^'`"]{2,500})['"`]/gi, // text: "content" or text="content"
            /innerHTML\s*[:=]\s*['"`]([^'`"]{2,500})['"`]/gi, // innerHTML assignments
            /textContent\s*[:=]\s*['"`]([^'`"]{2,500})['"`]/gi, // textContent assignments
            /innerText\s*[:=]\s*['"`]([^'`"]{2,500})['"`]/gi, // innerText assignments
            /\.html\(['"`]([^'`"]{2,500})['"`]\)/gi, // jQuery .html() calls
            /\.text\(['"`]([^'`"]{2,500})['"`]\)/gi, // jQuery .text() calls
            /\.append\(['"`]([^'`"]{2,500})['"`]\)/gi, // jQuery .append() calls
            /\.prepend\(['"`]([^'`"]{2,500})['"`]\)/gi, // jQuery .prepend() calls
            /\.val\(['"`]([^'`"]{2,500})['"`]\)/gi, // jQuery .val() calls
            /\.attr\(['"`](?:title|alt|placeholder|label)['"`]\s*,\s*['"`]([^'`"]{2,500})['"`]\)/gi, // attribute assignments
          ];

          for (const pattern of textPatterns) {
            let match;
            while ((match = pattern.exec(scriptContent)) !== null) {
              // Extract the captured group (the actual text content)
              const capturedText = match[1] || match[2] || match[3];
              if (capturedText && capturedText.length > 1 && !capturedText.includes('http') && !capturedText.includes('://')) {
                // Add to dictionary if not already present
                if (!dict.includes(capturedText)) {
                  dict.push(capturedText);
                  console.log(chalk.cyan(`📄 Extracted dynamic text from script: "${capturedText.substring(0, 50)}..."`));
                }
              }
            }
          }
        }

        function shouldExcludeElement(element) {
          // Check if element has exclude-vgt="true" attribute
          if (element.hasAttribute('exclude-vgt')) {
            const excludeValue = element.getAttribute('exclude-vgt');
            return excludeValue === 'true' || excludeValue === '1' || excludeValue === '';
          }

          // Check parent elements for the attribute (recursive check)
          let parent = element.parentElement;
          while (parent) {
            if (parent.hasAttribute('exclude-vgt')) {
              const excludeValue = parent.getAttribute('exclude-vgt');
              if (excludeValue === 'true' || excludeValue === '1' || excludeValue === '') {
                return true;
              }
            }
            parent = parent.parentElement;
          }

          return false;
        }

        function shouldIncludeElement(element) {
          // Check if element has include-vgt="true" attribute
          if (element.hasAttribute('include-vgt')) {
            const includeValue = element.getAttribute('include-vgt');
            return includeValue === 'true' || includeValue === '1' || includeValue === '';
          }

          return false;
        }

        // First, clean up any existing data-vgt spans to prevent nesting
        const existingVgtSpans = document.querySelectorAll('span[data-vgt]');
        existingVgtSpans.forEach(span => {
          const text = span.textContent;
          const parent = span.parentElement;
          if (parent) {
            const textNode = document.createTextNode(text);
            span.replaceWith(textNode);
          }
        });

        function walk(node) {
          const childNodes = Array.from(node.childNodes); // Create array to avoid issues with live NodeList

          for (const child of childNodes) {
            if (child.nodeType === 3) { // Text node
              const text = child.textContent.trim();
              if (text) {
                // Check if parent element should be excluded
                const parentElement = child.parentElement;
                if (parentElement && shouldExcludeElement(parentElement)) {
                  console.log(chalk.yellow(`⏭️  Skipping text in element with exclude-vgt="true": "${text.substring(0, 50)}..."`));
                  continue; // Skip this text node
                }

                // Add data-vgt attribute directly to the parent element
                if (parentElement) {
                  parentElement.setAttribute("data-vgt", `${globalId}`);

                  dict.push(text);
                  globalId++;
                }
              }
            } else if (child.nodeType === 1) { // Element node
              // Check if this element should be excluded
              if (shouldExcludeElement(child)) {
                console.log(chalk.yellow(`⏭️  Skipping entire element with exclude-vgt="true": <${child.tagName.toLowerCase()}>`));
                continue; // Skip this entire element and its children
              }

              // Check if this element should be included (even if it's normally skipped)
              if (shouldIncludeElement(child)) {
                const elementText = child.textContent.trim();
                if (elementText) {
                  // Set data-vgt attribute directly on the element
                  child.setAttribute("data-vgt", `${globalId}`);

                  dict.push(elementText);
                  globalId++;
                  console.log(chalk.green(`✅ Included text from element with include-vgt="true": "${elementText.substring(0, 50)}..."`));
                }
              }

              // Continue walking through child elements
              walk(child);
            }
          }
        }

        // Start walking from the body
        if (document.body) {
          walk(document.body);
        } else {
          // If no body, walk the entire document
          walk(document.documentElement);
        }

        // Determine output path for HTML file
        const outFile = determineOutputPath(file, options.output);

        writeFile(outFile, dom.serialize());
        console.log(chalk.green(`✅ Processed ${file} → ${outFile}`));

        // Update progress bar
        if (progressBar) {
          progressBar.tick();
        }

        // Update report data
        reportData.processedFiles++;
        reportData.totalTexts += dict.length;
        reportData.files.push({
          file: file,
          texts: dict.length,
          targetLangs: targetLangs
        });

        // Get filename without extension for naming convention
        const fileNameWithoutExt = getFileNameWithoutExt(file);

        // Create folder for this HTML file inside VGT_CONFIG
        const fileConfigDir = path.join(vgtConfigDir, fileNameWithoutExt);
        ensureDirectory(fileConfigDir);
        console.log(chalk.blue(`📁 Created ${fileConfigDir} directory`));

        // Create dict.htmlfilename.ulf inside the file's folder
        if (dict.length > 0) {
          const dictContent = dict.map((text, idx) => `${idx}=${text}`).join("\n");
          const dictFileName = `dict.${fileNameWithoutExt}.ulf`;
          const dictFilePath = path.join(fileConfigDir, dictFileName);
          writeFile(dictFilePath, dictContent);
          console.log(chalk.blue(`📝 ${dictFilePath} created with ${dict.length} entries.`));
        } else {

        }

        // Create langs.htmlfilename.ulf inside the file's folder
        const langsContent = `dict ulf: ${fileNameWithoutExt}/dict.${fileNameWithoutExt}.ulf\nlangs to convert are: ${targetLangs.join(', ')}`;
        const langsFileName = `langs.${fileNameWithoutExt}.ulf`;
        const langsFilePath = path.join(fileConfigDir, langsFileName);
        writeFile(langsFilePath, langsContent);
        console.log(chalk.blue(`📝 ${langsFilePath} created with ${targetLangs.length} target languages.`));
      }

      // Generate report if requested
      if (options.report) {
        const reportContent = `VGT Processing Report
===================

Processed Files: ${reportData.processedFiles}
Total Text Entries: ${reportData.totalTexts}
Target Languages: ${targetLangs.length}

File Details:
${reportData.files.map(f => `  - ${f.file}: ${f.texts} texts`).join('\n')}

Languages to convert: ${targetLangs.join(', ')}
`;
        const reportPath = 'vgt_report.txt';
        writeFile(reportPath, reportContent);
        console.log(chalk.blue(`📊 Report generated: ${reportPath}`));
      }
    } catch (error) {
      console.log(chalk.red(`❌ Error processing files: ${error.message}`));
      return;
    }
  });

// Add command to show supported languages
program
  .command('langs')
  .description('Show all supported FLORES-200 languages')
  .action(() => {
    console.log(chalk.blue('Supported FLORES-200 languages:'));
    Object.entries(FLORES_LANGUAGES).forEach(([code, name]) => {
      console.log(chalk.green(`${code}`) + ` - ${name}`);
    });
    console.log(chalk.yellow(`\nTotal: ${Object.keys(FLORES_LANGUAGES).length} languages`));
  });

program.parse(process.argv);