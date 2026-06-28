// PicsDF App Logic

// App State
let images = [];
const config = {
  filename: 'My_Gallery_PDF',
  title: '',
  pageSize: 'a4',
  orientation: 'auto',
  margin: 30,
  scale: 'contain',
  pagenum: true,
  bgColor: 'white'
};

// DOM References
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const galleryContainer = document.getElementById('gallery-container');
const galleryGrid = document.getElementById('gallery-grid');
const galleryCount = document.getElementById('gallery-count');
const addMoreBtn = document.getElementById('add-more-btn');
const themeToggle = document.getElementById('theme-toggle');
const actionBar = document.getElementById('action-bar');
const selectedSummaryText = document.getElementById('selected-summary-text');
const selectedSizeText = document.getElementById('selected-size-text');
const clearAllBtn = document.getElementById('clear-all-btn');
const generatePdfBtn = document.getElementById('generate-pdf-btn');

// Page Navigation Elements
const nextToConfigBtn = document.getElementById('next-to-config-btn');
const backToWorkspaceBtn = document.getElementById('back-to-workspace-btn');
const backToWorkspaceFooterBtn = document.getElementById('back-to-workspace-footer-btn');

// Config Form References
const pdfFilenameInput = document.getElementById('pdf-filename');
const pdfTitleInput = document.getElementById('pdf-title');
const pdfPageSizeSelect = document.getElementById('pdf-page-size');
const pdfOrientationSelect = document.getElementById('pdf-orientation');
const pdfMarginSelect = document.getElementById('pdf-margin');
const pdfScaleSelect = document.getElementById('pdf-scale');
const pdfPagenumCheckbox = document.getElementById('pdf-pagenum');
const orientationRow = document.getElementById('orientation-row');

// Progress Dialog
const progressDialog = document.getElementById('progress-dialog');
const progressStatusTitle = document.getElementById('progress-status-title');
const progressStatusDesc = document.getElementById('progress-status-desc');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressPercentLabel = document.getElementById('progress-percent-label');

// Tab References
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');
const simulatorEmpty = document.querySelector('.simulator-empty');
const pdfSimulator = document.getElementById('pdf-simulator');

// Initialize the Application
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => initApp());
} else {
  initApp();
}

function initApp() {
  // Theme Setup
  setupTheme();
  
  // Event Listeners
  setupEventListeners();

  // Hide Splash Screen after 1.5 seconds
  const splashScreen = document.getElementById('splash-screen');
  setTimeout(() => {
    if (splashScreen) {
      splashScreen.classList.add('fade-out');
    }
  }, 1500);

  // Test mode check
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('test')) {
    preloadTestImages();
  }
}

// Theme Handlers
function setupTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.remove('dark-theme');
  } else {
    document.body.classList.add('dark-theme');
  }
  
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const currentTheme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
    localStorage.setItem('theme', currentTheme);
  });
}

// Page Navigation State Manager
function goToPage(pageName) {
  const pageWorkspace = document.getElementById('page-workspace');
  const pageConfig = document.getElementById('page-config');
  const headerWorkspace = document.getElementById('header-workspace');
  const headerConfig = document.getElementById('header-config');
  const actionsWorkspace = document.getElementById('actions-workspace');
  const actionsConfig = document.getElementById('actions-config');

  if (pageName === 'workspace') {
    pageWorkspace.classList.add('active');
    pageConfig.classList.remove('active');
    
    headerWorkspace.classList.add('active');
    headerConfig.classList.remove('active');
    
    actionsWorkspace.classList.add('active');
    actionsConfig.classList.remove('active');
  } else if (pageName === 'config') {
    pageWorkspace.classList.remove('active');
    pageConfig.classList.add('active');
    
    headerWorkspace.classList.remove('active');
    headerConfig.classList.add('active');
    
    actionsWorkspace.classList.remove('active');
    actionsConfig.classList.add('active');
    
    // Refresh the live simulator layout
    renderSimulator();
  }
}

// Event Listeners Setup
function setupEventListeners() {
  // Page Navigation Triggers
  nextToConfigBtn.addEventListener('click', () => goToPage('config'));
  backToWorkspaceBtn.addEventListener('click', () => goToPage('workspace'));
  backToWorkspaceFooterBtn.addEventListener('click', () => goToPage('workspace'));

  // Upload triggers
  dropzone.addEventListener('click', () => fileInput.click());
  addMoreBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', handleFileSelect);
  
  // Drag and Drop
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  
  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
  });
  
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  });

  // Action Buttons
  clearAllBtn.addEventListener('click', clearAllImages);
  generatePdfBtn.addEventListener('click', generatePDF);
  
  // Tab Switching (Mobile settings vs preview simulator)
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.dataset.tab;
      
      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(`${tabName}-tab`).classList.add('active');
    });
  });

  // Configuration Form Listeners
  pdfFilenameInput.addEventListener('input', (e) => {
    config.filename = e.target.value.trim() || 'My_Gallery_PDF';
  });
  
  pdfTitleInput.addEventListener('input', (e) => {
    config.title = e.target.value;
    renderSimulator();
  });
  
  pdfPageSizeSelect.addEventListener('change', (e) => {
    config.pageSize = e.target.value;
    // Hide orientation selector if page size is "Match Image Size"
    if (config.pageSize === 'original') {
      orientationRow.classList.add('hidden');
    } else {
      orientationRow.classList.remove('hidden');
    }
    renderSimulator();
  });
  
  pdfOrientationSelect.addEventListener('change', (e) => {
    config.orientation = e.target.value;
    renderSimulator();
  });
  
  pdfMarginSelect.addEventListener('change', (e) => {
    config.margin = parseInt(e.target.value, 10);
    renderSimulator();
  });
  
  pdfScaleSelect.addEventListener('change', (e) => {
    config.scale = e.target.value;
    renderSimulator();
  });
  
  pdfPagenumCheckbox.addEventListener('change', (e) => {
    config.pagenum = e.target.checked;
    renderSimulator();
  });

  // Background Color Selector
  const bgRadios = document.querySelectorAll('input[name="pdf-bg"]');
  bgRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      config.bgColor = e.target.value;
      renderSimulator();
    });
  });
}

// File Select Handlers
function handleFileSelect(e) {
  if (e.target.files.length > 0) {
    processFiles(e.target.files);
  }
}

// Processing Files & Extracting Info
async function processFiles(fileList) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/gif'];
  const newImagesPromises = Array.from(fileList)
    .filter(file => allowedTypes.includes(file.type) || file.name.toLowerCase().endsWith('.heic'))
    .map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target.result;
          
          // Create offscreen image to resolve width & height
          const tempImg = new Image();
          tempImg.onload = () => {
            resolve({
              id: crypto.randomUUID ? crypto.randomUUID() : 'img_' + Math.random().toString(36).substr(2, 9),
              name: file.name,
              size: file.size,
              type: file.type,
              dataUrl: dataUrl,
              width: tempImg.naturalWidth,
              height: tempImg.naturalHeight,
              rotation: 0 // In degrees: 0, 90, 180, 270
            });
          };
          tempImg.onerror = () => {
            // Fallback if image fails loading metadata
            resolve({
              id: crypto.randomUUID ? crypto.randomUUID() : 'img_' + Math.random().toString(36).substr(2, 9),
              name: file.name,
              size: file.size,
              type: file.type,
              dataUrl: dataUrl,
              width: 800,
              height: 600,
              rotation: 0
            });
          };
          tempImg.src = dataUrl;
        };
        reader.readAsDataURL(file);
      });
    });

  const loadedImages = await Promise.all(newImagesPromises);
  images = [...images, ...loadedImages];
  
  // Reset input value so same file can be selected again
  fileInput.value = '';
  
  updateUI();
}

// Update UI States
function updateUI() {
  updateStatusBar();
  renderGallery();
  renderSimulator();
}

// Dynamic Action Bar & Status Info
function updateStatusBar() {
  const total = images.length;
  
  if (total > 0) {
    dropzone.classList.add('hidden');
    galleryContainer.classList.remove('hidden');
    actionBar.classList.remove('hidden');
    
    // Calculate total sizes
    const totalBytes = images.reduce((acc, curr) => acc + curr.size, 0);
    const sizeStr = formatBytes(totalBytes);
    
    selectedSummaryText.textContent = `${total} image${total === 1 ? '' : 's'} selected`;
    selectedSizeText.textContent = sizeStr;
  } else {
    dropzone.classList.remove('hidden');
    galleryContainer.classList.add('hidden');
    actionBar.classList.add('hidden');
    
    // Force return to page 1 if all images cleared
    goToPage('workspace');
  }
}

// Helper to Format Bytes
function formatBytes(bytes, decimals = 1) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Gallery List Renderer
function renderGallery() {
  galleryGrid.innerHTML = '';
  galleryCount.textContent = `${images.length} ${images.length === 1 ? 'Image' : 'Images'}`;
  
  images.forEach((img, index) => {
    const card = document.createElement('div');
    card.className = 'gallery-card';
    card.setAttribute('role', 'listitem');
    
    // Thumbnail section
    const thumbWrap = document.createElement('div');
    thumbWrap.className = 'card-thumb-wrap';
    
    const thumbnail = document.createElement('img');
    thumbnail.src = img.dataUrl;
    thumbnail.alt = img.name;
    thumbnail.style.transform = `rotate(${img.rotation}deg)`;
    
    const dimBadge = document.createElement('span');
    dimBadge.className = 'card-dimensions-badge';
    dimBadge.textContent = `${img.width} × ${img.height}`;
    
    const orderBadge = document.createElement('span');
    orderBadge.className = 'card-order-badge';
    orderBadge.textContent = index + 1;
    
    thumbWrap.appendChild(thumbnail);
    thumbWrap.appendChild(dimBadge);
    thumbWrap.appendChild(orderBadge);
    
    // Delete Button Overlay
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'card-delete-btn';
    deleteBtn.setAttribute('aria-label', `Delete ${img.name}`);
    deleteBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    `;
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      removeImage(img.id);
    };
    card.appendChild(deleteBtn);
    
    // Details
    const details = document.createElement('div');
    details.className = 'card-details';
    
    const filename = document.createElement('div');
    filename.className = 'card-filename';
    filename.textContent = img.name;
    
    const filesize = document.createElement('div');
    filesize.className = 'card-filesize';
    filesize.textContent = formatBytes(img.size);
    
    details.appendChild(filename);
    details.appendChild(filesize);
    
    // Controls panel (reordering + rotation buttons)
    const controls = document.createElement('div');
    controls.className = 'card-controls';
    
    // Reorder Left/Up Button
    const moveLeftBtn = document.createElement('button');
    moveLeftBtn.type = 'button';
    moveLeftBtn.className = 'card-btn';
    moveLeftBtn.setAttribute('aria-label', 'Move image backward');
    moveLeftBtn.disabled = index === 0;
    moveLeftBtn.style.opacity = index === 0 ? '0.3' : '1';
    moveLeftBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="15 18 9 12 15 6"/>
      </svg>
    `;
    moveLeftBtn.onclick = () => moveImage(index, -1);
    
    // Rotate Counter-Clockwise Button
    const rotateCCWBtn = document.createElement('button');
    rotateCCWBtn.type = 'button';
    rotateCCWBtn.className = 'card-btn';
    rotateCCWBtn.setAttribute('aria-label', 'Rotate Counter Clockwise');
    rotateCCWBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
        <polyline points="3 3 3 8 8 8"/>
      </svg>
    `;
    rotateCCWBtn.onclick = () => rotateImage(img.id, 'ccw');

    // Rotate Clockwise Button
    const rotateCWBtn = document.createElement('button');
    rotateCWBtn.type = 'button';
    rotateCWBtn.className = 'card-btn';
    rotateCWBtn.setAttribute('aria-label', 'Rotate Clockwise');
    rotateCWBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
        <polyline points="21 3 21 8 16 8"/>
      </svg>
    `;
    rotateCWBtn.onclick = () => rotateImage(img.id, 'cw');
    
    // Reorder Right/Down Button
    const moveRightBtn = document.createElement('button');
    moveRightBtn.type = 'button';
    moveRightBtn.className = 'card-btn';
    moveRightBtn.setAttribute('aria-label', 'Move image forward');
    moveRightBtn.disabled = index === images.length - 1;
    moveRightBtn.style.opacity = index === images.length - 1 ? '0.3' : '1';
    moveRightBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    `;
    moveRightBtn.onclick = () => moveImage(index, 1);
    
    controls.appendChild(moveLeftBtn);
    controls.appendChild(rotateCCWBtn);
    controls.appendChild(rotateCWBtn);
    controls.appendChild(moveRightBtn);
    
    card.appendChild(thumbWrap);
    card.appendChild(details);
    card.appendChild(controls);
    
    galleryGrid.appendChild(card);
  });
}

// PDF Live Layout Simulator Renderer
function renderSimulator() {
  // Clear preview simulator
  pdfSimulator.innerHTML = '';
  
  if (images.length === 0) {
    pdfSimulator.appendChild(simulatorEmpty);
    return;
  }
  
  images.forEach((img, index) => {
    // Determine dimensions based on config
    const pageDiv = document.createElement('div');
    pageDiv.className = `sim-page ${config.pageSize}`;
    
    // Apply bg color class
    if (config.bgColor === 'dark') {
      pageDiv.classList.add('dark-bg');
    } else if (config.bgColor === 'light') {
      pageDiv.classList.add('light-bg');
    }
    
    // Assess Orientation
    let isLandscape = false;
    
    // Check rotation factor
    const isRotated90 = (img.rotation === 90 || img.rotation === 270);
    const resolvedWidth = isRotated90 ? img.height : img.width;
    const resolvedHeight = isRotated90 ? img.width : img.height;
    
    if (config.pageSize === 'original') {
      const ratio = resolvedWidth / resolvedHeight;
      isLandscape = resolvedWidth > resolvedHeight;
      pageDiv.style.aspectRatio = ratio;
      // Set fixed bounding box size for original size previews
      if (isLandscape) {
        pageDiv.style.width = '240px';
        pageDiv.style.height = `${240 / ratio}px`;
      } else {
        pageDiv.style.width = `${180 * ratio}px`;
        pageDiv.style.height = '180px';
      }
    } else {
      if (config.orientation === 'auto') {
        isLandscape = resolvedWidth > resolvedHeight;
      } else {
        isLandscape = config.orientation === 'l';
      }
      pageDiv.classList.add(isLandscape ? 'landscape' : 'portrait');
    }
    
    // Custom Margin (scaled down for preview visualization: roughly divide margin by 2.5)
    const previewMargin = config.margin / 2.5;
    
    // Create Header Title if requested
    if (config.title.trim()) {
      const header = document.createElement('div');
      header.className = 'sim-header';
      header.textContent = config.title;
      pageDiv.appendChild(header);
    }
    
    // Image Content Wrap
    const contentArea = document.createElement('div');
    contentArea.className = 'sim-content-area';
    contentArea.style.padding = `${previewMargin}px`;
    
    const simImg = document.createElement('img');
    simImg.src = img.dataUrl;
    simImg.alt = img.name;
    simImg.className = 'sim-image';
    
    if (config.scale === 'cover') {
      simImg.classList.add('cover');
    }
    
    // Rotate preview image inside simulator page
    simImg.style.transform = `rotate(${img.rotation}deg)`;
    
    contentArea.appendChild(simImg);
    pageDiv.appendChild(contentArea);
    
    // Footer details (Page number)
    if (config.pagenum) {
      const footer = document.createElement('div');
      footer.className = 'sim-footer';
      footer.textContent = `Page ${index + 1} of ${images.length}`;
      pageDiv.appendChild(footer);
    }
    
    pdfSimulator.appendChild(pageDiv);
  });
}

// Remove an Image
function removeImage(id) {
  images = images.filter(img => img.id !== id);
  updateUI();
}

// Custom Dialog Promise Helpers
function showConfirm(title, desc, okText = 'OK') {
  return new Promise((resolve) => {
    const dialog = document.getElementById('confirm-dialog');
    const titleEl = document.getElementById('confirm-title');
    const descEl = document.getElementById('confirm-desc');
    const okBtn = document.getElementById('confirm-ok-btn');
    const cancelBtn = document.getElementById('confirm-cancel-btn');
    
    titleEl.textContent = title;
    descEl.textContent = desc;
    okBtn.textContent = okText;
    
    const handleOk = () => {
      cleanup();
      resolve(true);
    };
    const handleCancel = () => {
      cleanup();
      resolve(false);
    };
    const cleanup = () => {
      okBtn.removeEventListener('click', handleOk);
      cancelBtn.removeEventListener('click', handleCancel);
      dialog.close();
    };
    
    okBtn.addEventListener('click', handleOk);
    cancelBtn.addEventListener('click', handleCancel);
    dialog.showModal();
  });
}

function showAlert(title, desc) {
  return new Promise((resolve) => {
    const dialog = document.getElementById('alert-dialog');
    const titleEl = document.getElementById('alert-title');
    const descEl = document.getElementById('alert-desc');
    const okBtn = document.getElementById('alert-ok-btn');
    
    titleEl.textContent = title;
    descEl.textContent = desc;
    
    const handleOk = () => {
      okBtn.removeEventListener('click', handleOk);
      dialog.close();
      resolve();
    };
    
    okBtn.addEventListener('click', handleOk);
    dialog.showModal();
  });
}

// Clear all selected images
async function clearAllImages() {
  const confirmed = await showConfirm(
    'Clear Workspace',
    'Are you sure you want to remove all selected images from the gallery? This cannot be undone.',
    'Clear All'
  );
  
  if (confirmed) {
    images = [];
    updateUI();
  }
}

// Reordering images helper (swap places in array)
function moveImage(index, offset) {
  const targetIndex = index + offset;
  if (targetIndex >= 0 && targetIndex < images.length) {
    const temp = images[index];
    images[index] = images[targetIndex];
    images[targetIndex] = temp;
    updateUI();
  }
}

// Rotate Image State
function rotateImage(id, direction) {
  images = images.map(img => {
    if (img.id === id) {
      let delta = direction === 'cw' ? 90 : -90;
      let newRot = (img.rotation + delta) % 360;
      if (newRot < 0) newRot += 360;
      return { ...img, rotation: newRot };
    }
    return img;
  });
  updateUI();
}

// Pre-rotating Image on Canvas helper
function getRotatedImageCanvas(dataUrl, rotationAngle) {
  return new Promise((resolve, reject) => {
    if (rotationAngle === 0) {
      resolve(dataUrl);
      return;
    }
    
    const img = new Image();
    img.src = dataUrl;
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const angleRad = (rotationAngle * Math.PI) / 180;
      
      // Compute rotated dimensions
      if (rotationAngle === 90 || rotationAngle === 270) {
        canvas.width = img.naturalHeight;
        canvas.height = img.naturalWidth;
      } else {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
      }
      
      // Center translation and rotate
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(angleRad);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      
      // Export as jpeg with high quality (0.92)
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    
    img.onerror = (err) => reject(err);
  });
}

// Asynchronously Compile PDF with Progress Overlay
async function generatePDF() {
  if (images.length === 0) return;
  
  // Show progress modal dialog
  progressPercentLabel.textContent = '0%';
  progressBarFill.style.width = '0%';
  progressStatusTitle.textContent = 'Assembling PDF...';
  progressStatusDesc.textContent = 'Initializing document presets';
  progressDialog.showModal();
  
  try {
    const { jsPDF } = window.jspdf;
    
    // We will build using points unit (1 inch = 72 points)
    const PAGE_DIMENSIONS = {
      a4: { w: 595.28, h: 841.89 },
      letter: { w: 612.00, h: 792.00 },
      legal: { w: 612.00, h: 1008.00 }
    };
    
    let doc = null;
    
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      
      // Update progress loading state
      const percent = Math.round((i / images.length) * 100);
      progressPercentLabel.textContent = `${percent}%`;
      progressBarFill.style.width = `${percent}%`;
      progressStatusTitle.textContent = `Compiling page ${i + 1} of ${images.length}`;
      progressStatusDesc.textContent = `Processing image: ${img.name}`;
      
      // Yield to main thread so browser updates UI
      await new Promise(r => setTimeout(r, 60));
      
      // Get rotated image buffer via Canvas
      const rotatedDataUrl = await getRotatedImageCanvas(img.dataUrl, img.rotation);
      
      // Calculate active image dimension variables (after rotation)
      const isRotated90 = (img.rotation === 90 || img.rotation === 270);
      const resolvedWidth = isRotated90 ? img.height : img.width;
      const resolvedHeight = isRotated90 ? img.width : img.height;
      
      // Calculate target page size
      let targetW, targetH;
      let orientation = 'p';
      
      if (config.pageSize === 'original') {
        targetW = resolvedWidth;
        targetH = resolvedHeight;
        orientation = resolvedWidth > resolvedHeight ? 'l' : 'p';
      } else {
        const standardSize = PAGE_DIMENSIONS[config.pageSize];
        let isLandscape = false;
        
        if (config.orientation === 'auto') {
          isLandscape = resolvedWidth > resolvedHeight;
        } else {
          isLandscape = config.orientation === 'l';
        }
        
        targetW = isLandscape ? standardSize.h : standardSize.w;
        targetH = isLandscape ? standardSize.w : standardSize.h;
        orientation = isLandscape ? 'l' : 'p';
      }
      
      // Initialize or add page
      if (i === 0) {
        doc = new jsPDF({
          orientation: orientation,
          unit: 'pt',
          format: config.pageSize === 'original' ? [targetW, targetH] : config.pageSize
        });
      } else {
        doc.addPage(config.pageSize === 'original' ? [targetW, targetH] : config.pageSize, orientation);
      }
      
      // Background Painting
      if (config.bgColor !== 'white') {
        doc.setFillColor(config.bgColor === 'dark' ? '#0b101d' : '#f1f3f9');
        doc.rect(0, 0, targetW, targetH, 'F');
      }
      
      // Draw Header Text (Titles)
      const margin = config.margin;
      if (config.title.trim()) {
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(config.bgColor === 'dark' ? '#dddddd' : '#555555');
        doc.text(config.title, targetW / 2, margin > 20 ? margin / 2 + 3 : 15, { align: 'center' });
      }
      
      // Draw Footer Page Numbers
      if (config.pagenum) {
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(config.bgColor === 'dark' ? '#aaaaaa' : '#888888');
        doc.text(
          `Page ${i + 1} of ${images.length}`,
          targetW / 2,
          targetH - (margin > 20 ? margin / 2 - 3 : 12),
          { align: 'center' }
        );
      }
      
      // Draw Image within boundary layout limits
      const topOffset = config.title.trim() ? Math.max(margin, 25) : margin;
      const bottomOffset = config.pagenum ? Math.max(margin, 20) : margin;
      
      const printableW = targetW - (margin * 2);
      const printableH = targetH - topOffset - bottomOffset;
      
      let drawW = resolvedWidth;
      let drawH = resolvedHeight;
      
      if (config.scale === 'contain') {
        const ratioW = printableW / resolvedWidth;
        const ratioH = printableH / resolvedHeight;
        const scale = Math.min(ratioW, ratioH);
        
        drawW = resolvedWidth * scale;
        drawH = resolvedHeight * scale;
      } else if (config.scale === 'cover') {
        const ratioW = printableW / resolvedWidth;
        const ratioH = printableH / resolvedHeight;
        const scale = Math.max(ratioW, ratioH);
        
        drawW = resolvedWidth * scale;
        drawH = resolvedHeight * scale;
      }
      
      // Centering calculations inside printable zone
      const drawX = margin + (printableW - drawW) / 2;
      const drawY = topOffset + (printableH - drawH) / 2;
      
      // Add the image. We output as JPEG compression format.
      doc.addImage(rotatedDataUrl, 'JPEG', drawX, drawY, drawW, drawH, undefined, 'FAST');
    }
    
    // Complete rendering transition
    progressPercentLabel.textContent = '100%';
    progressBarFill.style.width = '100%';
    progressStatusTitle.textContent = 'Exporting PDF file';
    progressStatusDesc.textContent = 'Writing byte streams...';
    await new Promise(r => setTimeout(r, 300));
    
    // Save/Download PDF
    const filenameStr = config.filename.endsWith('.pdf') ? config.filename : `${config.filename}.pdf`;
    
    // Check if running inside Capacitor native wrapper
    const isCapacitor = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem && window.Capacitor.Plugins.Share;
    
    if (isCapacitor) {
      try {
        progressStatusDesc.textContent = 'Writing native file...';
        const base64Data = doc.output('datauristring').split(',')[1];
        
        // Write the PDF to the application cache directory first so it is shareable
        const fileResult = await window.Capacitor.Plugins.Filesystem.writeFile({
          path: filenameStr,
          data: base64Data,
          directory: 'CACHE'
        });
        
        progressStatusDesc.textContent = 'Opening share window...';
        // Open native share sheet which allows saving to local directories or sending via other apps
        await window.Capacitor.Plugins.Share.share({
          title: 'PicsDF Export',
          text: 'Here is your compiled PDF file from PicsDF.',
          url: fileResult.uri
        });
        
        progressDialog.close();
        return;
      } catch (nativeError) {
        console.error('Capacitor native write/share failed:', nativeError);
        // Fall through to standard web download in case of issues
      }
    }
    
    // Standard web browser fallback
    if (navigator.canShare && navigator.share) {
      try {
        const blob = doc.output('blob');
        const file = new File([blob], filenameStr, { type: 'application/pdf' });
        
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'PicsDF Export',
            text: 'Here is your compiled PDF file from PicsDF.'
          });
          progressDialog.close();
          return;
        }
      } catch (shareError) {
        console.warn('Web share failed, falling back to direct download:', shareError);
      }
    }
    
    // Fallback to traditional browser download
    doc.save(filenameStr);
    
    // Close Progress
    progressDialog.close();
    
  } catch (error) {
    console.error('PDF compiling failed: ', error);
    showAlert('Compilation Error', 'Failed to compile your PDF file. Make sure images are readable formats.');
    progressDialog.close();
  }
}

// Test Mode Auto-Preload Feature
async function preloadTestImages() {
  const testFiles = [
    { name: 'red_landscape.jpg', url: 'test_images/red_landscape.jpg', type: 'image/jpeg' },
    { name: 'green_portrait.jpg', url: 'test_images/green_portrait.jpg', type: 'image/jpeg' },
    { name: 'blue_square.jpg', url: 'test_images/blue_square.jpg', type: 'image/jpeg' }
  ];
  
  const loadedList = [];
  
  for (const item of testFiles) {
    try {
      const response = await fetch(item.url);
      const blob = await response.blob();
      
      const file = new File([blob], item.name, { type: item.type });
      
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(file);
      });
      
      const dimensions = await new Promise((resolve) => {
        const tempImg = new Image();
        tempImg.onload = () => resolve({ w: tempImg.naturalWidth, h: tempImg.naturalHeight });
        tempImg.onerror = () => resolve({ w: 800, h: 600 });
        tempImg.src = dataUrl;
      });
      
      loadedList.push({
        id: 'img_test_' + Math.random().toString(36).substr(2, 9),
        name: item.name,
        size: blob.size,
        type: item.type,
        dataUrl: dataUrl,
        width: dimensions.w,
        height: dimensions.h,
        rotation: 0
      });
    } catch (e) {
      console.error('Failed to load test image:', item.name, e);
    }
  }
  
  images = [...images, ...loadedList];
  updateUI();
}
