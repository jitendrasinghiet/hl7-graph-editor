# HL7 Graph Editor ([#Live Demo](https://hl7-graph-editor.vercel.app/))

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2-blue)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.0-blue)](https://vitejs.dev/)

A production-quality React + TypeScript web application for **visually parsing, editing, validating, and regenerating HL7 v2 messages** using an interactive graph-based UI. Perfect for healthcare IT professionals, HL7 developers, and healthcare data engineers.

## 📸 Screenshots
<img width="1896" height="767" alt="image" src="https://github.com/user-attachments/assets/84b45021-a3f3-47b7-a236-170ec3396b5d" />


### Main Editor Interface
Three-panel resizable layout with real-time bidirectional sync:
- **Left Panel**: HL7 text editor with syntax highlighting
- **Center Panel**: Interactive graph visualization  
- **Right Panel**: JSON AST and validation results

### Features Snapshot

## 🎯 Key Features

✨ **Visual HL7 Parsing** - Automatically converts HL7 v2 messages into interactive graph nodes with hierarchical structure

🔄 **Bidirectional Sync** - Changes in ANY view (text, graph, JSON) instantly update all other views

✅ **Real-time Validation** - HL7 structure and content validation with categorized error/warning/info messages

✏️ **Interactive Graph Editing**:
- Drag nodes to reposition
- Double-click field nodes to edit values inline  
- Visual feedback for selected/active nodes
- Zoom and pan controls

📊 **Multiple Views with Resizable Panels**:
- **HL7 Text Editor** - Raw message with syntax highlighting (Monaco)
- **Graph Visualization** - Hierarchical graph with color-coded segments (React Flow)
- **JSON/AST Panel** - Full AST for direct editing
- **Validation Results** - Error categorization and details

🔌 **Extensible Segment Support** - MSH, PID, PV1, OBX, ORC, OBR, and more

🎨 **Color-Coded Display** - Field names vs values visually distinct for clarity

💾 **Quick Export** - Copy HL7 or JSON to clipboard with one click

📝 **Example Message** - Pre-loaded ADT^A01 for immediate exploration

## 🏗️ Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Graph Visualization**: React Flow
- **State Management**: Zustand
- **Code Editors**: Monaco Editor
- **Styling**: CSS + Tailwind CSS
- **Build Tool**: Vite
- **Package Manager**: npm

## 📦 Project Structure

```
src/
├── app/
│   ├── HL7Editor.tsx       # Main editor component
│   ├── parser.ts           # HL7 → AST converter
│   ├── builder.ts          # AST → HL7 converter
│   ├── validator.ts        # HL7 validation rules
│   ├── store.ts            # Zustand state store
│   ├── HL7Editor.css       # Editor styles
│
├── graph/
│   ├── graphBuilder.ts     # AST → React Flow nodes/edges
│   └── nodeTypes/
│       ├── SegmentNode.tsx # Segment node component
│       ├── FieldNode.tsx   # Field node component
│       └── nodes.css       # Node styles
│
├── types/
│   ├── hl7.ts             # HL7 type definitions
│   └── graph.ts           # Graph type definitions
│
├── utils/
│   └── hl7Helpers.ts      # Helper utilities
│
├── App.tsx                # Root component
├── App.css                # App styles
├── main.tsx               # Entry point
└── index.css              # Global styles

.github/
└── copilot-instructions.md # Development instructions

vite.config.ts            # Vite configuration
tsconfig.json             # TypeScript configuration
tailwind.config.js        # Tailwind CSS configuration
package.json              # Project dependencies
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** v16.0.0 or higher
- **npm** v8.0.0 or higher

### Installation & Running

```bash
# Clone the repository
git clone https://github.com/yourusername/hl7-graph-editor.git
cd hl7-graph-editor

# Install dependencies
npm install

# Start development server (opens http://localhost:3000)
npm run dev
```

### Build for Production

```bash
# Create optimized build
npm run build

# Preview production build
npm run preview
```

## 💡 Usage Guide

### Basic Workflow

1. **Load a Message**
   - Paste raw HL7 text into the left panel, or
   - Click "Load Example" to view a sample ADT^A01 message

2. **View in Graph** (Center Panel)
   - Click on any segment or field node
   - Scroll/zoom with mouse controls
   - Use controls: Zoom In/Out, Fit View, Toggle Interactivity

3. **Edit Fields**
   - **Direct Text Edit**: Modify raw HL7 in left panel
   - **Graph Edit**: Double-click any field node to edit inline
   - **JSON Edit**: Modify AST directly in JSON editor
   - Changes sync automatically to all views

4. **Validate**
   - Check "Validation (2)" tab for errors/warnings
   - Fix issues and validate iteratively
   - Export corrected message via copy button

### Example HL7 Message

```hl7
MSH|^~\&|LAB|HOSP|EMR|HOSP|20260101||ADT^A01|123|P|2.5
PID|1||12345||DOE^JOHN||19800101|M
PV1|1|I|WARD^101^A
```

### Advanced Features

#### Resizable Panels
- Drag the vertical dividers between panels to resize
- Right-click "Hide/Show" buttons to toggle panels

#### Field Editing in Graph
- Double-click a blue field node to edit
- Press **Enter** to save, **Esc** to cancel
- Changes propagate to HL7 and JSON views instantly

#### JSON Direct Editing
- Click "JSON" tab to edit the AST directly
- Supports JSON validation and formatting
- Complex edits reflected in graph and text views

#### Validation
- Click "Validation (2)" tab
- See categorized issues: ERROR, WARNING, INFO
- Each error shows: type, segment, and message

### Copy to Clipboard
- **HL7**: Click 📋 next to "HL7 Message"
- **JSON**: Click 📋 next to "AST (Edit Directly)"

### Editing

#### HL7 Text Editor (Left Panel)
- Edit raw HL7 message directly
- Line numbers for easy navigation
- Word wrap enabled

#### Graph Editor (Center Panel)
- **Select**: Click on segments or fields
- **Edit Field**: Double-click a field node to inline edit
- **Drag**: Click and drag nodes to organize layout
- **Zoom**: Use mouse wheel or Ctrl+Scroll

#### JSON View (Right Panel)
- Real-time AST representation
- Automatic formatting
- Copy button to clipboard

### Validation

- **Real-time validation** occurs on every change
- **Error types**:
  - 🔴 **Error**: Critical issues (e.g., missing MSH)
  - 🟠 **Warning**: Non-critical issues (e.g., recommended fields)
  - 🔵 **Info**: Informational messages

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Save field edit |
| `Esc` | Cancel field edit |
| `Ctrl+A` | Select all (in editor) |
| `Ctrl+Z` | Undo (editor) |

## 🧩 HL7 Support

### Supported Segments

- **MSH** - Message Header (required, must be first)
- **PID** - Patient Identification
- **PV1** - Patient Visit
- **OBX** - Observation/Result
- **ORC** - Common Order
- **RXE** - Pharmacy/Treatment Encoded Order
- **AL1** - Patient Allergy Information
- **DG1** - Diagnosis
- **PR1** - Procedures
- **GT1** - Guarantor
- **IN1** - Insurance
- **NK1** - Next of Kin
- **EVN** - Event Type
- **PD1** - Patient Additional Demographic
- **DB1** - Disability
- And more...

### HL7 Separators

```
|  - Field separator
^  - Component separator
~  - Repetition separator
\  - Escape character
&  - Sub-component separator
```

## 🔬 API Overview

### Parser
```typescript
import { HL7Parser } from '@app/parser';

const ast = HL7Parser.parse(rawHL7Message);
```

### Builder
```typescript
import { HL7Builder } from '@app/builder';

const rawHL7 = HL7Builder.build(ast);
const updated = HL7Builder.updateSegmentField(segment, fieldIndex, newValue);
```

### Validator
```typescript
import { HL7Validator } from '@app/validator';

const result = HL7Validator.validate(ast);
if (result.isValid) {
  console.log('Valid HL7 message');
} else {
  console.log(result.errors);
}
```

### Store
```typescript
import { useEditorStore } from '@app/store';

const {
  rawHL7,
  ast,
  validation,
  parseHL7,
  updateRawHL7,
  updateSegmentField,
} = useEditorStore();
```

## 🎨 Customization

### Theme Colors

Edit `src/utils/hl7Helpers.ts` in the `getSegmentColor()` function to customize segment node colors.

### Validation Rules

Extend validation in `src/app/validator.ts` with custom rules.

### Custom Segments

Add new segment field definitions in `src/types/hl7.ts`.

## 🔄 Data Flow

```
HL7 Text Input
    ↓
HL7Parser.parse()
    ↓
AST (Abstract Syntax Tree)
    ↓
GraphBuilder.buildGraph()
    ↓
React Flow Nodes & Edges
    ↓
Visual Representation
    
(Reverse flow on edits)
```

## 🐛 Troubleshooting

### Port 3000 Already in Use
```bash
# Use a different port
npm run dev -- --port 3001
```

### Dependencies Installation Error
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Editor Not Showing
Check browser console for errors: Press `F12` to open DevTools.

## 📚 Documentation

- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed installation and configuration
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - System design and component architecture
- **[USER_GUIDE.md](USER_GUIDE.md)** - Comprehensive user manual  
- **[TECHNICAL_DOCUMENTATION.md](TECHNICAL_DOCUMENTATION.md)** - API reference and developer guide
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - How to contribute and development workflow

## 📚 Resources

- [React Flow Documentation](https://reactflow.dev/)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Monaco Editor Documentation](https://microsoft.github.io/monaco-editor/)
- [HL7 v2.5 Standard](https://www.hl7.org/)

## 🎓 Development

### Adding a New Segment Type

1. Add field definitions to `src/types/hl7.ts`
2. Add validation rules to `src/app/validator.ts`
3. Add color mapping to `src/utils/hl7Helpers.ts`
4. Update `GraphBuilder.getFieldLabel()` with field names

### Creating Custom Node Types

1. Create new component in `src/graph/nodeTypes/`
2. Register in `src/app/HL7Editor.tsx` `nodeTypes` object
3. Update `GraphBuilder.buildGraph()` to use new node type

## 🤝 Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on:
- Development setup
- Code style and standards
- Pull request process
- Reporting issues

## 📄 License

MIT License - See LICENSE file for details

---

**Version**: 1.0.0  
**Status**: Production Ready  
**Last Updated**: June 2026  
**Maintainer**: HL7 Graph Editor Contributors  
**Built with**: React 18, TypeScript, Vite, React Flow, Zustand
