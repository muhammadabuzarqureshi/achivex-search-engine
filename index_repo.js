const fs = require('fs');
const path = require('path');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'index_data.json');
const REPO_DIR = path.join(__dirname, 'agency-agents');

// Helper to recursively find markdown files
function getMarkdownFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      // Skip hidden folders like .git or .github
      if (!file.startsWith('.')) {
        getMarkdownFiles(filePath, fileList);
      }
    } else if (file.endsWith('.md')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Helper to parse frontmatter and body
function parseMarkdownFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  
  // Exclude non-agent markdown files
  const filename = path.basename(filePath).toLowerCase();
  if (
    filename === 'readme.md' || 
    filename === 'contributing.md' || 
    filename === 'security.md' || 
    filename === 'license.md' ||
    filename.includes('zh-cn')
  ) {
    return null;
  }

  // Check for frontmatter block (starts and ends with ---)
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);
  
  let metadata = {};
  let bodyContent = content;

  if (match) {
    const yamlBlock = match[1];
    bodyContent = match[2];
    
    // Parse YAML-like fields simple key-value parser
    yamlBlock.split('\n').forEach(line => {
      const parts = line.split(':');
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts.slice(1).join(':').trim();
        metadata[key] = value;
      }
    });
  }

  // Get relative category directory
  const relativePath = path.relative(REPO_DIR, filePath);
  const pathParts = relativePath.split(path.sep);
  const category = pathParts.length > 1 ? pathParts[0] : 'general';

  // Construct document details
  const name = metadata.name || path.basename(filePath, '.md').replace(/-/g, ' ');
  const description = metadata.description || bodyContent.substring(0, 160).replace(/#/g, '').trim();
  
  // Construct GitHub URL
  const githubUrl = `https://github.com/msitarzewski/agency-agents/blob/main/${relativePath.replace(/\\/g, '/')}`;

  // Generate ID based on filename
  const id = `agent-${path.basename(filePath, '.md')}`;

  return {
    id,
    url: githubUrl,
    title: name,
    description,
    content: bodyContent,
    category,
    images: ["logo.png"],
    crawledAt: new Date().toISOString()
  };
}

function runIndexing() {
  console.log("Starting indexer for agency-agents repository...");
  
  if (!fs.existsSync(REPO_DIR) || fs.readdirSync(REPO_DIR).length === 0) {
    console.error('The agency-agents folder is missing. Run: git submodule update --init');
    process.exit(1);
  }

  // Load existing database
  let db = { documents: [] };
  if (fs.existsSync(DATA_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      console.log(`Loaded existing index with ${db.documents.length} documents.`);
    } catch (e) {
      console.error("Could not parse existing index file, creating new.", e);
    }
  }

  // Find all markdown files
  const mdFiles = getMarkdownFiles(REPO_DIR);
  console.log(`Found ${mdFiles.length} markdown files in repository.`);

  let indexedCount = 0;
  let updatedCount = 0;

  mdFiles.forEach(file => {
    const parsedDoc = parseMarkdownFile(file);
    if (!parsedDoc) return; // skip READMEs, etc.

    const existingIdx = db.documents.findIndex(d => d.url === parsedDoc.url || d.id === parsedDoc.id);
    
    if (existingIdx >= 0) {
      // Update existing document
      db.documents[existingIdx] = parsedDoc;
      updatedCount++;
    } else {
      // Insert new document
      db.documents.push(parsedDoc);
      indexedCount++;
    }
  });

  // Save back to file
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf8');
  
  console.log(`=======================================================`);
  console.log(` Indexing Complete!                                    `);
  console.log(` Total New Agents Indexed: ${indexedCount}             `);
  console.log(` Total Agents Updated: ${updatedCount}                 `);
  console.log(` Total Documents in Database: ${db.documents.length}   `);
  console.log(`=======================================================`);
}

runIndexing();
