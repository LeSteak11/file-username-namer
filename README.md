# 📁 Batch File Renamer

A simple, local Windows utility for batch renaming media files with username prefixes. Perfect for organizing downloaded social media content.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

- **Simple UI**: Clean Electron-based interface for easy batch renaming
- **Safe Mode**: Default behavior copies files to `_renamed` subfolder (preserves originals)
- **Destructive Mode**: Optional in-place renaming
- **Preview Changes**: See exactly what will happen before executing
- **Smart Collision Handling**: Automatically resolves filename conflicts
- **Skip Already Prefixed**: Won't double-prefix files
- **Username Normalization**: Handles spaces, illegal characters automatically
- **Detailed Results**: View success counts, skipped files, and errors

## 🚀 Quick Start

### Installation

1. **Clone or download this repository**
   ```powershell
   cd C:\Users\jakeb\Desktop\coding-vault\file-username-namer
   ```

2. **Install dependencies**
   ```powershell
   npm install
   ```

3. **Run the application**
   ```powershell
   npm start
   ```

That's it! The app will launch in a new window.

## 📖 How to Use

### Basic Workflow

1. **Select Target Folder**
   - Default: `C:\Users\jakeb\Downloads\imported`
   - Click "Browse" to choose a different folder
   - Note: Only files in the root folder will be processed (no subfolders)

2. **Enter Username**
   - Type the username you want to prefix files with
   - Example: `__blondie__`
   - Spaces will be converted to underscores
   - Illegal characters will be removed

3. **Choose Rename Mode**
   - **Safe Mode (default)**: Creates `_renamed` subfolder with copied files
   - **In-Place Mode**: Renames files destructively in original folder

4. **Generate Preview**
   - Click "Generate Preview" to see what will change
   - Review the changes, stats, and any collisions

5. **Execute Rename**
   - Click "Execute Rename" if everything looks good
   - View results summary
   - Click "Open Output Folder" to see your renamed files

## 🔧 How It Works

### Rename Rules

#### Username Normalization
The username you enter is normalized according to these rules:
- Whitespace is trimmed from start/end
- Internal spaces are replaced with underscores
- Illegal Windows filename characters are removed: `< > : " / \ | ? *`
- Empty usernames (after normalization) are rejected

**Examples:**
```
"  user name  "  →  "user_name"
"user<name>"    →  "username"
"my:user|name"  →  "myusername"
```

#### Filename Prefixing
Files are renamed by adding the username prefix:
```
Original:  3792718035497932787_62858404958.jpg
Prefix:    __blondie__
Result:    __blondie___3792718035497932787_62858404958.jpg
```

#### Skip Logic
Files already starting with `{username}_` are automatically skipped to prevent double-prefixing:
```
__blondie___photo.jpg  →  SKIPPED (already has __blondie__ prefix)
```

#### Collision Handling
If the destination filename already exists, an incrementing suffix is added:
```
__blondie___photo.jpg      (original rename)
__blondie___photo_1.jpg    (if collision occurs)
__blondie___photo_2.jpg    (if another collision)
```

### Safe Mode vs In-Place Mode

#### Safe Mode (Default - Recommended)
- Creates a `_renamed` subfolder inside your target folder
- **Copies** files with new names to the subfolder
- Original files remain untouched
- Safe for testing and experimentation

**Folder structure after safe mode:**
```
C:\Users\jakeb\Downloads\imported\
├── photo1.jpg                      (original - unchanged)
├── photo2.jpg                      (original - unchanged)
└── _renamed\
    ├── __blondie___photo1.jpg      (renamed copy)
    └── __blondie___photo2.jpg      (renamed copy)
```

#### In-Place Mode (Destructive)
- Renames files directly in the target folder
- **No copies** are made
- Original files are permanently renamed
- Use with caution!

**Before:**
```
C:\Users\jakeb\Downloads\imported\
├── photo1.jpg
└── photo2.jpg
```

**After:**
```
C:\Users\jakeb\Downloads\imported\
├── __blondie___photo1.jpg
└── __blondie___photo2.jpg
```

## 💡 Examples

### Example 1: Basic Usage
**Input:**
```
Folder: C:\Users\jakeb\Downloads\imported
Files:  photo1.jpg, photo2.png, video.mp4
Username: __blondie__
Mode: Safe Mode
```

**Output (in _renamed folder):**
```
__blondie___photo1.jpg
__blondie___photo2.png
__blondie___video.mp4
```

### Example 2: Handling Collisions
**Input:**
```
Existing files in folder:
- photo.jpg
- __blondie___photo.jpg  (already exists!)

Username: __blondie__
```

**Output:**
```
photo.jpg → SKIPPED (would collide)
Result: __blondie___photo_1.jpg  (collision resolved with suffix)
```

### Example 3: Skip Already Prefixed
**Input:**
```
Files:
- __blondie___sunset.jpg
- __blondie___beach.jpg
- newphoto.jpg

Username: __blondie__
```

**Output:**
```
__blondie___sunset.jpg → SKIPPED (already prefixed)
__blondie___beach.jpg  → SKIPPED (already prefixed)
newphoto.jpg           → __blondie___newphoto.jpg ✓
```

## 🧪 Testing

Run the built-in unit tests:
```powershell
npm test
```

Tests cover:
- Username normalization
- Prefix detection
- Collision handling
- Filename generation

## 📂 Project Structure

```
social-media-downloader/
├── app/                    # Electron application
│   ├── main.js            # Electron main process
│   ├── preload.js         # Electron preload script
│   ├── index.html         # UI layout
│   ├── styles.css         # UI styling
│   └── renderer.js        # UI logic
├── core/                   # Core business logic
│   ├── renamer.js         # Rename functions
│   └── renamer.test.js    # Unit tests
├── package.json           # Dependencies and scripts
└── README.md              # This file
```

## 🛠️ Development

### Running in Dev Mode
```powershell
npm run dev
```
This opens the app with Developer Tools enabled for debugging.

### Supported File Types
All file types are supported! The tool doesn't filter by extension - it renames any file in the target folder while preserving the original extension.

Common media formats:
- Images: `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.bmp`
- Videos: `.mp4`, `.mov`, `.avi`, `.mkv`, `.webm`
- Others: Any file extension works

## ⚠️ Important Notes

1. **Target Folder Only**: The tool only processes files in the root of the target folder. Subdirectories are ignored.

2. **Windows Only**: This tool is designed specifically for Windows and uses Windows file paths.

3. **No Undo**: In-place mode permanently renames files. Always use safe mode first to verify!

4. **Permissions**: Make sure you have write permissions for the target folder.

5. **Large Folders**: The preview shows the first 50 files. All files will still be processed.

## 🐛 Troubleshooting

**Error: "Target folder does not exist"**
- Verify the folder path is correct
- Make sure the folder exists on your system

**Error: "Username cannot be empty"**
- Enter a valid username
- Check that your username contains at least one valid character

**Files not showing up:**
- Make sure files are in the root of the target folder, not in subfolders
- Check file permissions

**App won't start:**
- Run `npm install` to ensure dependencies are installed
- Make sure you have Node.js installed (v16 or higher recommended)

## 📝 License

MIT License - feel free to modify and use as needed!

## 🔮 Future Enhancements

Potential features for future versions:
- Support for subfolder recursion (optional)
- Custom prefix format patterns
- Batch processing multiple folders
- Suffix mode (add to end instead of beginning)
- Undo last operation
- Dark mode toggle
- Export rename log to file

---

**Made with ❤️ for streamlining media file organization**
