// DOM Elements
const folderPathInput = document.getElementById('folderPath');
const usernameInput = document.getElementById('username');
const inPlaceToggle = document.getElementById('inPlaceToggle');
const inPlaceWarning = document.getElementById('inPlaceWarning');
const safeInfo = document.getElementById('safeInfo');
const browseBtn = document.getElementById('browseBtn');
const previewBtn = document.getElementById('previewBtn');
const previewSection = document.getElementById('previewSection');
const previewStats = document.getElementById('previewStats');
const previewList = document.getElementById('previewList');
const executeBtn = document.getElementById('executeBtn');
const cancelBtn = document.getElementById('cancelBtn');
const resultsSection = document.getElementById('resultsSection');
const resultsSummary = document.getElementById('resultsSummary');
const resultsErrors = document.getElementById('resultsErrors');
const openFolderBtn = document.getElementById('openFolderBtn');
const newOperationBtn = document.getElementById('newOperationBtn');
const statusMessage = document.getElementById('statusMessage');

// State
let currentPlan = null;
let outputFolderPath = null;

// Event Listeners
browseBtn.addEventListener('click', handleBrowse);
previewBtn.addEventListener('click', handlePreview);
executeBtn.addEventListener('click', handleExecute);
cancelBtn.addEventListener('click', handleCancel);
openFolderBtn.addEventListener('click', handleOpenFolder);
newOperationBtn.addEventListener('click', handleNewOperation);
inPlaceToggle.addEventListener('change', handleInPlaceToggle);

// Handle in-place toggle
function handleInPlaceToggle() {
  if (inPlaceToggle.checked) {
    inPlaceWarning.style.display = 'block';
    safeInfo.style.display = 'none';
  } else {
    inPlaceWarning.style.display = 'none';
    safeInfo.style.display = 'block';
  }
}

// Browse folder
async function handleBrowse() {
  const folderPath = await window.electronAPI.selectFolder();
  if (folderPath) {
    folderPathInput.value = folderPath;
  }
}

// Generate preview
async function handlePreview() {
  const folderPath = folderPathInput.value.trim();
  const username = usernameInput.value.trim();
  
  // Validation
  if (!folderPath) {
    showStatus('Please select a target folder', 'error');
    return;
  }
  
  if (!username) {
    showStatus('Please enter a username', 'error');
    return;
  }
  
  // Show loading state
  previewBtn.disabled = true;
  previewBtn.textContent = 'Generating...';
  showStatus('Scanning folder and generating preview...', 'info');
  
  // Generate preview
  const result = await window.electronAPI.generatePreview(folderPath, username);
  
  previewBtn.disabled = false;
  previewBtn.textContent = 'Generate Preview';
  
  if (!result.success) {
    showStatus(`Error: ${result.error}`, 'error');
    return;
  }
  
  // Store plan and display preview
  currentPlan = result.data;
  displayPreview(currentPlan);
  hideStatus();
}

// Display preview
function displayPreview(plan) {
  // Show preview section
  previewSection.style.display = 'block';
  resultsSection.style.display = 'none';
  
  // Display stats
  previewStats.innerHTML = `
    <div class="stat-item">
      <div class="stat-value">${plan.stats.total}</div>
      <div class="stat-label">Total Files</div>
    </div>
    <div class="stat-item">
      <div class="stat-value">${plan.stats.toRename}</div>
      <div class="stat-label">To Rename</div>
    </div>
    <div class="stat-item">
      <div class="stat-value">${plan.stats.skipped}</div>
      <div class="stat-label">Skipped</div>
    </div>
    <div class="stat-item">
      <div class="stat-value">${plan.stats.collisions}</div>
      <div class="stat-label">Collisions</div>
    </div>
  `;
  
  // Display file list (first 50 files)
  const maxDisplay = 50;
  const filesToShow = plan.files.slice(0, maxDisplay);
  const remaining = plan.files.length - maxDisplay;
  
  previewList.innerHTML = filesToShow.map(file => {
    let itemClass = 'preview-item';
    let badge = '';
    
    if (file.action === 'skip') {
      itemClass += ' skip';
      badge = '<span class="badge skip">SKIP</span>';
    } else if (file.collision) {
      itemClass += ' collision';
      badge = '<span class="badge collision">COLLISION</span>';
    }
    
    return `
      <div class="${itemClass}">
        <span class="old-name">${escapeHtml(file.oldName)}</span>
        <span class="arrow">→</span>
        <span class="new-name">${escapeHtml(file.newName)}</span>
        ${badge}
      </div>
    `;
  }).join('');
  
  if (remaining > 0) {
    previewList.innerHTML += `
      <div class="preview-item" style="text-align: center; border: none; background: transparent;">
        <em>... and ${remaining} more files</em>
      </div>
    `;
  }
  
  // Scroll to preview
  previewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Execute rename
async function handleExecute() {
  if (!currentPlan) return;
  
  const folderPath = folderPathInput.value.trim();
  const inPlace = inPlaceToggle.checked;
  
  // Confirm if in-place
  if (inPlace) {
    const confirmed = confirm(
      '⚠️ WARNING: This will rename files in place (destructive operation).\n\n' +
      'Original files will be permanently renamed.\n\n' +
      'Are you sure you want to continue?'
    );
    
    if (!confirmed) return;
  }
  
  // Show loading state
  executeBtn.disabled = true;
  executeBtn.textContent = 'Renaming...';
  cancelBtn.disabled = true;
  showStatus('Executing rename operation...', 'info');
  
  // Execute
  const result = await window.electronAPI.executeRename(
    folderPath,
    currentPlan.files,
    { inPlace }
  );
  
  executeBtn.disabled = false;
  executeBtn.textContent = 'Execute Rename';
  cancelBtn.disabled = false;
  
  if (!result.success) {
    showStatus(`Error: ${result.error}`, 'error');
    return;
  }
  
  // Store output folder path
  outputFolderPath = result.data.outputFolder;
  
  // Display results
  displayResults(result.data);
  hideStatus();
}

// Display results
function displayResults(results) {
  // Show results section, hide preview
  resultsSection.style.display = 'block';
  previewSection.style.display = 'none';
  
  // Display summary
  resultsSummary.innerHTML = `
    <div class="stat-item">
      <div class="stat-value" style="color: #51cf66;">${results.success}</div>
      <div class="stat-label">Successfully Renamed</div>
    </div>
    <div class="stat-item">
      <div class="stat-value" style="color: #868e96;">${results.skipped}</div>
      <div class="stat-label">Skipped</div>
    </div>
    <div class="stat-item">
      <div class="stat-value" style="color: #ff6b6b;">${results.errors.length}</div>
      <div class="stat-label">Errors</div>
    </div>
  `;
  
  // Display errors if any
  if (results.errors.length > 0) {
    resultsErrors.innerHTML = '<h3 style="color: #e03131; margin-bottom: 10px;">Errors:</h3>' +
      results.errors.map(err => `
        <div class="error-item">
          <strong>${escapeHtml(err.file)}</strong><br>
          ${escapeHtml(err.error)}
        </div>
      `).join('');
  } else {
    resultsErrors.innerHTML = '';
  }
  
  // Show success message
  showStatus(
    `✓ Operation completed successfully! ${results.success} files renamed.`,
    'success'
  );
  
  // Scroll to results
  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Cancel preview
function handleCancel() {
  previewSection.style.display = 'none';
  currentPlan = null;
  hideStatus();
}

// Open output folder
async function handleOpenFolder() {
  if (outputFolderPath) {
    await window.electronAPI.openFolder(outputFolderPath);
  }
}

// Start new operation
function handleNewOperation() {
  resultsSection.style.display = 'none';
  previewSection.style.display = 'none';
  currentPlan = null;
  outputFolderPath = null;
  usernameInput.value = '';
  hideStatus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Show status message
function showStatus(message, type = 'info') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message show ${type}`;
}

// Hide status message
function hideStatus() {
  statusMessage.classList.remove('show');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize
handleInPlaceToggle();
