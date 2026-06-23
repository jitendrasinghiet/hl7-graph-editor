# HL7 Graph Editor - Development Instructions

This is a production-quality React + TypeScript application for visually parsing, editing, validating, and regenerating HL7 v2 messages using a graph-based UI.

## Project Overview

- **Framework**: React (Vite + TypeScript)
- **Graph Visualization**: React Flow
- **State Management**: Zustand
- **Editors**: Monaco Editor (HL7 + JSON)
- **Styling**: CSS + Tailwind

## Development Checklist

- [x] Create copilot-instructions.md file
- [x] Scaffold Vite React TypeScript project
- [x] Install project dependencies (npm install required)
- [x] Create src folder structure
- [x] Implement HL7 parser module
- [x] Implement HL7 builder/regenerator
- [x] Implement validator module
- [x] Create Zustand store
- [x] Create React Flow graph components
- [x] Create main UI layout
- [x] Configure Monaco Editor panels
- [x] Implement bidirectional sync
- [ ] Test and validate full workflow
- [x] Create README documentation

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
src/
 ├── app/
 │    ├── HL7Editor.tsx
 │    ├── parser.ts
 │    ├── builder.ts
 │    ├── validator.ts
 │    ├── store.ts
 │    ├── HL7Editor.css
 ├── graph/
 │    ├── nodeTypes/
 │    │    ├── SegmentNode.tsx
 │    │    ├── FieldNode.tsx
 │    │    ├── nodes.css
 │    ├── graphBuilder.ts
 ├── types/
 │    ├── hl7.ts
 │    ├── graph.ts
 ├── utils/
 │    ├── hl7Helpers.ts
 ├── App.tsx
 ├── App.css
 ├── main.tsx
 ├── index.css
```
