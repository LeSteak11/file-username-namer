const fs = require('fs').promises;
const path = require('path');

/**
 * Normalize username for use in filenames
 * - Trim whitespace
 * - Replace spaces with underscores
 * - Remove illegal Windows filename characters: <>:"/\|?*
 * - Returns null if empty after normalization
 */
function normalizeUsername(username) {
  if (!username) return null;
  
  // Trim and replace spaces with underscores
  let normalized = username.trim().replace(/\s+/g, '_');
  
  // Remove illegal Windows filename characters
  normalized = normalized.replace(/[<>:"\/\\|?*]/g, '');
  
  // Return null if empty after normalization
  return normalized.length > 0 ? normalized : null;
}

/**
 * Check if filename already starts with the given username prefix
 */
function isAlreadyPrefixed(filename, username) {
  return filename.startsWith(`${username}_`);
}

/**
 * Generate new filename with username prefix
 * If collision exists, append incrementing suffix before extension
 */
function generateNewFilename(originalName, username, existingFiles = new Set()) {
  const baseName = `${username}_${originalName}`;
  
  // No collision
  if (!existingFiles.has(baseName)) {
    return baseName;
  }
  
  // Handle collision with incrementing suffix
  const ext = path.extname(originalName);
  const nameWithoutExt = originalName.slice(0, -ext.length);
  
  let counter = 1;
  let newName;
  do {
    newName = `${username}_${nameWithoutExt}_${counter}${ext}`;
    counter++;
  } while (existingFiles.has(newName));
  
  return newName;
}

/**
 * Scan directory and generate rename plan
 * @param {string} targetFolder - Path to folder containing files to rename
 * @param {string} username - Username to prefix files with
 * @returns {Promise<Object>} Rename plan with files array and stats
 */
async function generateRenamePlan(targetFolder, username) {
  const normalizedUsername = normalizeUsername(username);
  
  if (!normalizedUsername) {
    throw new Error('Username cannot be empty');
  }
  
  // Check if folder exists
  try {
    await fs.access(targetFolder);
  } catch (error) {
    throw new Error(`Target folder does not exist: ${targetFolder}`);
  }
  
  // Read directory
  const entries = await fs.readdir(targetFolder, { withFileTypes: true });
  
  // Filter only files (no subdirectories)
  const files = entries.filter(entry => entry.isFile()).map(entry => entry.name);
  
  const plan = [];
  const existingFiles = new Set(files);
  const stats = {
    total: files.length,
    toRename: 0,
    skipped: 0,
    collisions: 0
  };
  
  for (const filename of files) {
    // Skip if already prefixed
    if (isAlreadyPrefixed(filename, normalizedUsername)) {
      plan.push({
        oldName: filename,
        newName: filename,
        action: 'skip',
        reason: 'Already prefixed'
      });
      stats.skipped++;
      continue;
    }
    
    // Generate new name (handles collisions)
    const newName = generateNewFilename(filename, normalizedUsername, existingFiles);
    const hasCollision = newName !== `${normalizedUsername}_${filename}`;
    
    // Add to existing files set to track for subsequent collision checks
    existingFiles.add(newName);
    
    plan.push({
      oldName: filename,
      newName: newName,
      action: 'rename',
      collision: hasCollision
    });
    
    stats.toRename++;
    if (hasCollision) stats.collisions++;
  }
  
  return {
    username: normalizedUsername,
    files: plan,
    stats
  };
}

/**
 * Execute rename operation
 * @param {string} targetFolder - Path to folder containing files
 * @param {Array} plan - Rename plan from generateRenamePlan
 * @param {Object} options - Execution options
 * @param {boolean} options.inPlace - If true, rename in place; if false, copy to _renamed subfolder
 * @returns {Promise<Object>} Results with counts
 */
async function executeRename(targetFolder, plan, options = { inPlace: false }) {
  const results = {
    success: 0,
    skipped: 0,
    errors: [],
    outputFolder: targetFolder
  };
  
  let outputFolder = targetFolder;
  
  // Create output folder if not renaming in place
  if (!options.inPlace) {
    outputFolder = path.join(targetFolder, '_renamed');
    try {
      await fs.mkdir(outputFolder, { recursive: true });
    } catch (error) {
      throw new Error(`Failed to create output folder: ${error.message}`);
    }
    results.outputFolder = outputFolder;
  }
  
  // Execute each rename/copy operation
  for (const item of plan) {
    if (item.action === 'skip') {
      results.skipped++;
      continue;
    }
    
    const sourcePath = path.join(targetFolder, item.oldName);
    const destPath = path.join(outputFolder, item.newName);
    
    try {
      if (options.inPlace) {
        // Rename in place
        await fs.rename(sourcePath, destPath);
      } else {
        // Copy to output folder
        await fs.copyFile(sourcePath, destPath);
      }
      results.success++;
    } catch (error) {
      results.errors.push({
        file: item.oldName,
        error: error.message
      });
    }
  }
  
  return results;
}

module.exports = {
  normalizeUsername,
  isAlreadyPrefixed,
  generateNewFilename,
  generateRenamePlan,
  executeRename
};
