# HL7 Graph Editor - Setup & Installation Guide

## 📋 Quick Start Summary

This guide walks you through installing and running the **HL7 Graph Editor** application.

---

## 🖥️ System Requirements

- **Windows 10/11, macOS, or Linux**
- **Node.js**: v16.0.0 or higher
- **npm**: v8.0.0 or higher
- **Browser**: Modern browser (Chrome, Edge, Safari, Firefox)

---

## 1️⃣ Install Node.js

### Windows

**Option A: Using Installer (Recommended)**

1. Go to [nodejs.org](https://nodejs.org/)
2. Download the **LTS (Long Term Support)** version
3. Run the installer and follow the prompts:
   - Accept the license agreement
   - Choose installation directory (default is fine)
   - Enable "Add to PATH" during installation
   - Complete the installation

4. Verify installation in PowerShell:
```powershell
node --version
npm --version
```

**Option B: Using Windows Package Manager (Winget)**

```powershell
winget install OpenJS.NodeJS
```

**Option C: Using Chocolatey**

```powershell
choco install nodejs
```

### macOS

**Option A: Using Homebrew**

```bash
brew install node
```

**Option B: Using MacPorts**

```bash
sudo port install nodejs20 +universal
```

**Option C: Using Installer**

Download from [nodejs.org](https://nodejs.org/)

### Linux (Ubuntu/Debian)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Verify Installation

```bash
node --version  # Should be v16+ (v20+ recommended)
npm --version   # Should be v8+ (v10+ recommended)
```

---

## 2️⃣ Install Project Dependencies

Navigate to the project folder and install all dependencies:

```bash
# Navigate to project directory
cd c:\dev\vscode

# Install dependencies
npm install
```

This will:
- Download all required npm packages
- Install React, React Flow, Zustand, Monaco Editor, etc.
- Create `node_modules/` folder (~500MB)
- Generate `package-lock.json` file

⏱️ **Duration**: 2-5 minutes depending on internet speed

---

## 3️⃣ Start Development Server

```bash
npm run dev
```

Expected output:
```
  VITE v5.0.0  ready in 123 ms

  ➜  Local:   http://localhost:3000/
  ➜  press h to show help
```

The application will automatically open in your default browser at `http://localhost:3000`

---

## 🎯 First Steps

### Load Example Message

1. Click the **"Load Example"** button in the top-right
2. You should see:
   - HL7 message in the left panel
   - Graph visualization in the center
   - JSON AST in the right panel
   - Validation results at the bottom

### Edit the Message

**In HL7 Panel (Left):**
- Edit the raw HL7 text directly
- Changes instantly update the graph

**In Graph Panel (Center):**
- Click nodes to select them
- Double-click field nodes to edit inline
- Drag nodes to reposition

**In JSON Panel (Right):**
- View the abstract syntax tree
- See validation errors

### Validate

- Look for the status bar showing segment count and validation status
- Red background = errors, yellow = warnings
- View detailed errors in the validation panel

---

## 🛠️ Development Commands

```bash
# Start development server (with hot reload)
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

---

## 📦 Troubleshooting

### Issue: "npm is not recognized"

**Solution**: Node.js might not be in your PATH

1. Close PowerShell/Terminal completely
2. Reinstall Node.js (ensuring "Add to PATH" is checked)
3. Reopen PowerShell/Terminal

### Issue: "Port 3000 already in use"

**Solution**: Use a different port

```bash
npm run dev -- --port 3001
```

Then navigate to `http://localhost:3001`

### Issue: "Module not found" errors

**Solution**: Reinstall dependencies

```bash
# Remove old installations
rm -r node_modules
rm package-lock.json

# Reinstall
npm install
```

### Issue: Blank browser page

**Solution**: Check browser console (F12) for errors

1. Press F12 to open DevTools
2. Click "Console" tab
3. Look for red error messages
4. Try hard refresh: Ctrl+Shift+R

### Issue: Out of memory during build

**Solution**: Increase Node.js memory

```bash
# On Windows PowerShell
$env:NODE_OPTIONS="--max-old-space-size=4096"
npm run build

# On macOS/Linux bash
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

---

## 📂 Project Layout

```
c:\dev\vscode/
├── src/                    # Source code
│   ├── app/               # Core modules (parser, builder, validator)
│   ├── graph/             # React Flow components
│   ├── types/             # TypeScript type definitions
│   ├── utils/             # Helper utilities
│   ├── App.tsx            # Root component
│   └── main.tsx           # Entry point
├── public/                # Static assets
├── package.json           # Project dependencies
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript configuration
├── tailwind.config.js     # Tailwind CSS configuration
├── index.html             # HTML template
├── README.md              # Project documentation
└── .github/
    └── copilot-instructions.md  # Development guidelines
```

---

## 🧪 Example HL7 Messages

### ADT Message (Admission/Discharge/Transfer)

```
MSH|^~\&|LAB|HOSP|EMR|HOSP|20260101||ADT^A01|123|P|2.5
PID|1||12345||DOE^JOHN||19800101|M
PV1|1|I|WARD^101^A
```

### Lab Results Message

```
MSH|^~\&|LAB|HOSP|EMR|HOSP|20260101||ORU^R01|456|P|2.5
PID|1||98765||SMITH^JANE||19750615|F
OBX|1|NM|GLU||120|mg/dL|70-100|H|||F
```

### Test Your Own Message

1. Paste any HL7 v2 message in the HL7 Panel
2. Click "Validate" or just observe the validation results
3. Edit segments and fields in the graph
4. See changes reflected in real-time

---

## 📚 Documentation

- **README.md**: Feature overview and API documentation
- **copilot-instructions.md**: Development guidelines
- **src/types/hl7.ts**: HL7 data type definitions
- **src/app/parser.ts**: HL7 parsing logic documentation

---

## 🔗 Resources

- [Node.js Official](https://nodejs.org/)
- [React Documentation](https://react.dev/)
- [React Flow Guide](https://reactflow.dev/)
- [HL7 v2.5 Standard](https://www.hl7.org/implement/standards/product_brief.cfm?product_id=26)
- [Vite Documentation](https://vitejs.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

## 🚀 Next Steps

1. **Explore the UI**: Load example messages and interact with the graph
2. **Read the Code**: Review `src/app/parser.ts` to understand HL7 parsing
3. **Customize**: Modify colors in `src/utils/hl7Helpers.ts`
4. **Extend**: Add new segment types in `src/types/hl7.ts`
5. **Deploy**: Run `npm run build` for production deployment

---

## 💡 Tips

- **Hot Reload**: Changes to files automatically refresh in browser
- **DevTools**: Use React DevTools browser extension for debugging
- **Keyboard**: Double-click field nodes to edit inline
- **Performance**: The graph handles 50+ segments smoothly

---

## 📞 Support

If you encounter issues:

1. Check the **Troubleshooting** section above
2. Review browser DevTools Console (F12)
3. Ensure Node.js version is v16+
4. Clear cache: `npm cache clean --force`
5. Reinstall dependencies: `rm -r node_modules && npm install`

---

**Ready to start?** Run `npm install` then `npm run dev` 🚀
