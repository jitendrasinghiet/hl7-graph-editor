# HL7 Graph Editor - Architecture & Features

## 🏗️ Architecture Overview

### Three-Layer Architecture

```
┌─────────────────────────────────────────────┐
│         Presentation Layer (React)          │
│  HL7Editor.tsx, Nodes, UI Components        │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────┴──────────────────────────┐
│    State Management & Business Logic        │
│  Store (Zustand), Parser, Builder, Validator│
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────┴──────────────────────────┐
│           Data & Types (TypeScript)         │
│  HL7 AST, Graph State, Type Definitions     │
└─────────────────────────────────────────────┘
```

### Data Flow

#### Parsing Flow (Text → Graph)
```
Raw HL7 Text
    ↓
HL7Parser.parse()
    ↓
AST (Segments + Fields)
    ↓
GraphBuilder.buildGraph()
    ↓
React Flow Nodes & Edges
    ↓
Visual Representation
    ↓
Zustand Store Update
```

#### Editing Flow (Graph → Text)
```
User Edit in Graph Node
    ↓
updateSegmentField() action
    ↓
HL7Builder.updateSegment()
    ↓
AST Updated
    ↓
HL7Builder.build()
    ↓
Raw HL7 Regenerated
    ↓
Monaco Editor Updated
    ↓
Zustand Store Updated
```

#### Validation Flow
```
AST Changes
    ↓
HL7Validator.validate()
    ↓
ValidationResult (errors array)
    ↓
UI Highlights Invalid Nodes
    ↓
Error Panel Shows Details
```

---

## 📦 Module Breakdown

### 1. Parser Module (`src/app/parser.ts`)

**Responsibility**: Convert HL7 raw text into structured AST

**Key Classes**:
- `HL7Parser` - Main parser class

**Key Methods**:
```typescript
parse(rawMessage: string): HL7AST
parseSegment(line: string, sequenceNumber: number): HL7Segment | null
parseField(fieldValue: string): HL7Field
extractMSHMetadata(segment: HL7Segment): Partial<HL7AST>
getFieldNames(segmentName: string): string[]
```

**Example**:
```typescript
const rawHL7 = "MSH|^~\\&|LAB|HOSP|...";
const ast = HL7Parser.parse(rawHL7);
// ast.segments[0].name === 'MSH'
// ast.messageType === 'ADT^A01'
```

---

### 2. Builder Module (`src/app/builder.ts`)

**Responsibility**: Convert AST back to HL7 text and manage mutations

**Key Classes**:
- `HL7Builder` - Main builder class

**Key Methods**:
```typescript
build(ast: HL7AST): string
buildSegment(segment: HL7Segment): string
updateSegmentField(segment: HL7Segment, fieldIndex: number, newValue: string): HL7Segment
addSegment(ast: HL7AST, segmentName: string): HL7AST
removeSegment(ast: HL7AST, segmentId: string): HL7AST
updateSegment(ast: HL7AST, segmentId: string, updatedSegment: HL7Segment): HL7AST
getSegment(ast: HL7AST, segmentId: string): HL7Segment | undefined
```

**Example**:
```typescript
const updatedSegment = HL7Builder.updateSegmentField(
  segment,
  4, // field index
  "SMITH^JANE" // new value
);
const newAST = HL7Builder.updateSegment(ast, segment.id, updatedSegment);
const hl7String = HL7Builder.build(newAST);
```

---

### 3. Validator Module (`src/app/validator.ts`)

**Responsibility**: Validate HL7 structure and content

**Key Classes**:
- `HL7Validator` - Main validator class

**Key Methods**:
```typescript
validate(ast: HL7AST): ValidationResult
validateMSH(segment: HL7Segment): ValidationError[]
validatePID(segment: HL7Segment): ValidationError[]
validatePV1(segment: HL7Segment): ValidationError[]
getSegmentErrors(ast: HL7AST, segmentId: string): ValidationError[]
isValidHL7Date(dateStr: string): boolean
isValidHL7Version(version: string): boolean
```

**Validation Rules**:
1. MSH segment must exist and be first
2. MSH encoding characters validation
3. HL7 version validation
4. Date format validation (YYYYMMDD)
5. PID recommended for ADT messages
6. Patient ID and name validation

**Error Types**:
- `error`: Critical issues (message won't parse correctly)
- `warning`: Non-critical issues (recommended fields missing)
- `info`: Informational messages

**Example**:
```typescript
const result = HL7Validator.validate(ast);
if (!result.isValid) {
  result.errors.forEach(err => {
    console.log(`${err.type}: ${err.message}`);
  });
}
```

---

### 4. Store Module (`src/app/store.ts`)

**Responsibility**: Centralized state management using Zustand

**Key State**:
```typescript
// Data
rawHL7: string
ast: HL7AST
validation: ValidationResult
graphState: HL7GraphState

// UI State
selectedSegmentId: string | null
selectedFieldId: string | null
editingMode: boolean
isGraphPanelVisible: boolean
isJSONPanelVisible: boolean
```

**Key Actions**:
```typescript
parseHL7(text: string): void
updateRawHL7(text: string): void
updateAST(ast: HL7AST): void
updateGraphState(state: HL7GraphState): void
selectSegment(segmentId: string | null): void
selectField(fieldId: string | null): void
setEditingMode(mode: boolean): void
toggleGraphPanel(): void
toggleJSONPanel(): void
updateSegmentField(segmentId: string, fieldIndex: number, value: string): void
reset(): void
```

**Example**:
```typescript
import { useEditorStore } from '@app/store';

const { rawHL7, ast, parseHL7 } = useEditorStore();

parseHL7("MSH|^~\\&|..."); // Updates state
```

**State Update Flow**:
```
Action Called
    ↓
Parser/Builder Processes Data
    ↓
Validation Runs
    ↓
Zustand State Updated
    ↓
React Re-renders Components
```

---

### 5. Graph Builder Module (`src/graph/graphBuilder.ts`)

**Responsibility**: Convert AST to React Flow nodes and edges

**Key Classes**:
- `GraphBuilder` - Static utility class

**Key Methods**:
```typescript
buildGraph(ast: HL7AST): { nodes: Node<HL7NodeData>[], edges: Edge[] }
getFieldLabel(segmentName: string, fieldIndex: number, value: string): string
getSegmentFromNodeId(ast: HL7AST, nodeId: string): HL7Segment | null
getFieldIndexFromNodeId(nodeId: string): number | null
```

**Node Layout Algorithm**:
```
Message Root (center)
    ↓
Segments (horizontal, spaced by 280px)
    ↓
Fields per Segment (vertical, spaced by 60px)
```

**Node Types**:
1. **Message Node**: Root node representing entire message
2. **Segment Nodes**: Individual segments (MSH, PID, etc.)
3. **Field Nodes**: Fields within segments

**Example**:
```typescript
const { nodes, edges } = GraphBuilder.buildGraph(ast);
// nodes[0].data.type === 'message'
// nodes[1].data.type === 'segment'
// nodes[2].data.type === 'field'
```

---

### 6. UI Components

#### HL7Editor Component (`src/app/HL7Editor.tsx`)

Main editor container component

**Features**:
- Three-panel layout (HL7 | Graph | JSON)
- Monaco Editor for HL7 and JSON
- React Flow canvas for graph
- Validation panel
- Header with controls

**Props**: None (uses Zustand store directly)

**Key Functionality**:
- Sync HL7 text changes to graph
- Sync graph changes to HL7 text
- Update JSON view in real-time
- Handle node selection
- Toggle panel visibility

#### SegmentNode Component (`src/graph/nodeTypes/SegmentNode.tsx`)

React Flow node for HL7 segments

**Features**:
- Displays segment name
- Handles selection
- Styled based on segment type
- Supports drag-and-drop

**Data Props**:
```typescript
{
  id: string
  label: string
  type: 'segment'
  segmentName: string
}
```

#### FieldNode Component (`src/graph/nodeTypes/FieldNode.tsx`)

React Flow node for segment fields

**Features**:
- Double-click to edit
- Inline text input
- Save on Enter
- Cancel on Escape
- Shows field name and value
- Styled based on state

**Data Props**:
```typescript
{
  id: string
  label: string
  type: 'field'
  segmentName: string
  fieldIndex: number
  value: string
}
```

---

### 7. Type Definitions

#### HL7 Types (`src/types/hl7.ts`)

```typescript
interface HL7Field {
  value: string
  components?: string[]
  repetitions?: string[]
}

interface HL7Segment {
  id: string
  name: string
  sequenceNumber: number
  fields: HL7Field[]
  raw: string
}

interface HL7AST {
  segments: HL7Segment[]
  messageType?: string
  sendingApplication?: string
  receivingApplication?: string
  timestamp?: string
  messageControlId?: string
  version?: string
}

interface ValidationError {
  type: 'error' | 'warning' | 'info'
  segment: string
  field?: number
  message: string
  line?: number
}

interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
}
```

---

## 🔄 State Update Lifecycle

### Example: Editing a Field

1. **User Action**: Double-click field node "DOE" in PID segment
2. **Component**: FieldNode captures onChange event
3. **Store Action**: `updateSegmentField()` is called
4. **Processing**:
   - Get segment by ID
   - Call `HL7Builder.updateSegmentField()`
   - Call `HL7Builder.updateSegment()` in AST
   - Call `HL7Builder.build()` to regenerate HL7
   - Call `HL7Validator.validate()` to validate
5. **Store Update**: Zustand updates multiple state slices:
   - `ast` ← updated AST
   - `rawHL7` ← new HL7 string
   - `validation` ← new validation result
6. **React Re-render**: All components using store re-render
7. **UI Update**:
   - Monaco editor shows new HL7
   - JSON panel shows updated AST
   - Validation panel updates errors

### Bidirectional Sync

**HL7 → Graph**:
```
Monaco onChange → updateRawHL7() → parseHL7() → AST updated → GraphBuilder rebuilds
```

**Graph → HL7**:
```
FieldNode onChange → updateSegmentField() → AST updated → build() → Monaco updates
```

---

## 🎨 Styling Architecture

### CSS Organization

- **src/index.css**: Global styles and resets
- **src/App.css**: App container styles
- **src/app/HL7Editor.css**: Editor layout and panels
- **src/graph/nodeTypes/nodes.css**: Node component styles

### Design Tokens

```css
Colors:
  Primary Blue: #0066cc
  Secondary Blue: #00a3ff
  Segment Purple: #667eea
  Field Blue: #64b5f6
  Error Red: #d32f2f
  Warning Orange: #ffa500
  Success Green: #4caf50

Spacing:
  8px base unit
  12px padding (panel headers)
  16px padding (panels)
  
Borders:
  2px segment node borders
  1px light dividers
  2px selected state

Shadows:
  Light: 0 2px 8px rgba(0,0,0,0.1)
  Medium: 0 4px 12px rgba(0,0,0,0.15)
  Focus: 0 0 0 3px rgba(0,102,204,0.2)
```

---

## 🔌 Extension Points

### Add a New Segment Type

1. Define fields in `src/types/hl7.ts`
2. Add validation rules in `src/app/validator.ts`
3. Add color mapping in `src/utils/hl7Helpers.ts`
4. Update field labels in `src/graph/graphBuilder.ts`

### Custom Validators

```typescript
// In validator.ts
private static validateCustomSegment(segment: HL7Segment): ValidationError[] {
  const errors: ValidationError[] = [];
  // Your validation logic
  return errors;
}
```

### Custom Node Types

```typescript
// Create src/graph/nodeTypes/CustomNode.tsx
export const CustomNode: React.FC<NodeProps> = ({ data, selected }) => {
  return <div>{data.label}</div>;
};

// Register in HL7Editor.tsx
const nodeTypes = {
  segment: SegmentNode,
  field: FieldNode,
  custom: CustomNode,
};
```

---

## 🚀 Performance Considerations

1. **Graph Size**: Handles 50+ segments smoothly
2. **Parsing**: O(n) complexity where n = message length
3. **Validation**: O(n) where n = number of segments
4. **Re-renders**: Only affected components re-render via Zustand
5. **Memory**: AST stored in memory (~5KB per message)

---

## 📊 Supported HL7 Segment Types

Currently implemented field definitions for:
- **MSH** - Message Header (11 fields)
- **PID** - Patient Identification (30 fields)
- **PV1** - Patient Visit (29 fields)

Additional segment field labels available for:
- OBX, ORC, RXE, AL1, DG1, PR1, GT1, IN1, NK1, EVN, PD1, DB1

---

## 🎯 Key Design Decisions

1. **Zustand over Redux**: Simpler API, minimal boilerplate
2. **Single source of truth**: All state in Zustand store
3. **Immutable updates**: All state updates return new objects
4. **Type-safe**: Full TypeScript coverage
5. **Separation of concerns**: Parser, Builder, Validator are independent
6. **React Flow**: Handles complex graph rendering efficiently
7. **Monaco Editor**: Industry standard code editing

---

## 🔐 Data Integrity

- **Parser**: Handles malformed HL7 gracefully
- **Builder**: Maintains field separator integrity
- **Validator**: Catches structural issues early
- **Store**: Atomic state updates (no partial updates)
- **Types**: Strong typing prevents runtime errors
