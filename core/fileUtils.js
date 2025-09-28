import fs from "fs";
import path from "path";
import { glob } from "glob";

/**
 * Get all HTML files from a directory or return single file if it's an HTML file
 * @param {string} inputPath - Path to file or directory
 * @param {string} [ignorePattern] - Glob pattern to ignore files
 * @returns {string[]} Array of HTML file paths
 */
export function getHtmlFiles(inputPath, ignorePattern = null) {
  const files = [];
  const stat = fs.statSync(inputPath);

  if (stat.isDirectory()) {
    const htmlFiles = glob.sync(`${inputPath}/**/*.html`, {
      ignore: ignorePattern ? [ignorePattern] : []
    });
    files.push(...htmlFiles);
  } else if (stat.isFile() && inputPath.endsWith(".html")) {
    files.push(inputPath);
  } else {
    throw new Error("Input must be an HTML file or folder containing HTML files.");
  }

  return files;
}

/**
 * Create backup of a file
 * @param {string} filePath - Path to the file to backup
 * @returns {string} Path to the backup file
 */
export function createBackup(filePath) {
  const backupPath = `${filePath}.backup`;
  fs.copyFileSync(filePath, backupPath);
  return backupPath;
}

/**
 * Ensure directory exists, create if it doesn't
 * @param {string} dirPath - Directory path to ensure
 */
export function ensureDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Write content to a file
 * @param {string} filePath - Path to the file
 * @param {string} content - Content to write
 */
export function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content);
}

/**
 * Read content from a file
 * @param {string} filePath - Path to the file
 * @returns {string} File content
 */
export function readFile(filePath) {
  return fs.readFileSync(filePath, "utf-8");
}

/**
 * Get file name without extension
 * @param {string} filePath - Path to the file
 * @returns {string} File name without extension
 */
export function getFileNameWithoutExt(filePath) {
  return path.basename(filePath, path.extname(filePath));
}

/**
 * Determine output path based on input and output options
 * @param {string} inputPath - Input file path
 * @param {string} outputPath - Output file or directory path
 * @returns {string} Final output path
 */
export function determineOutputPath(inputPath, outputPath) {
  if (!outputPath) {
    // Default: overwrite original file
    return inputPath;
  }

  const statOut = fs.existsSync(outputPath) ? fs.statSync(outputPath) : null;
  if (statOut && statOut.isDirectory()) {
    return path.join(outputPath, path.basename(inputPath));
  } else if (outputPath.endsWith(".html")) {
    return outputPath;
  } else {
    // Fallback to overwriting input if output path not valid
    return inputPath;
  }
}

/**
 * Check if path exists
 * @param {string} path - Path to check
 * @returns {boolean} True if path exists
 */
export function pathExists(path) {
  return fs.existsSync(path);
}

/**
 * Get file stats
 * @param {string} path - Path to get stats for
 * @returns {fs.Stats} File stats
 */
export function getFileStats(path) {
  return fs.statSync(path);
}