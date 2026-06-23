# HL7 Graph Editor - Technical Documentation

Complete API reference and developer guide for HL7 Graph Editor.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Module Reference](#module-reference)
3. [API Documentation](#api-documentation)
4. [State Management](#state-management)
5. [Type Definitions](#type-definitions)
6. [Data Flow](#data-flow)
7. [Extending the Application](#extending-the-application)

## Architecture Overview

### Three-Layer Architecture

```
┌──────────────────────────────────────┐
│   PRESENTATION LAYER (React)         │
│   HL7Editor, Nodes, UI Components    │
└────────────────┬─────────────────────┘
                 │
┌────────────────┴─────────────────────┐
│   BUSINESS LOGIC & STATE              │
│   Parser, Builder, Validator, Store   │
└────────────────┬─────────────────────┘
                 │
┌────────────────┴─────────────────────┐
│   DATA & TYPES (TypeScript)           │
│   HL7 AST, Graph State, Definitions   │
└──────────────────────────────────────┘
```

### Key Design Patterns

- **Unidirectional Data Flow**: Data flows from types → business logic → presentation
- **Bidirectional Sync**: State changes trigger callbacks in all views
- **Immutable Updates**: All state updates create new objects
- **Separation of Concerns**: Each module has single responsibility

## Module Reference

### 1. Parser Module (`src/app/parser.ts`)

**Purpose**: Convert HL7 raw text into structured Abstract Syntax Tree (AST)

**Key Class**: `HL7Parser`

**Main Methods**:

```typescript
static parse(rawMessage: string): HL7AST
```
- Splits message by lines (segments)
- Parses each segment into structure
- Extracts metadata from MSH
- Returns complete HL7AST

**Example**:
```typescript
const ast = HL7Parser.parse(
  'MSH|^~\\&|LAB|HOSP|EMR|HOSP|20260101||ADT^A01|123|P|2.5\nPID|1||12345||DOE^JOHN'
);
```

**Internal Methods**:

```typescript
static parseSegment(line: string, sequenceNumber: number): HL7Segment
```
- Splits line by field separator `|`
- Creates HL7Segment with UUID
- Returns segment or null if invalid

```typescript
static parseField(fieldValue: string): HL7Field
```
- Splits by component separator `^`
- Handles repetitions with `~`
- Returns HL7Field with components and repetitions

```typescript
static extractMSHMetadata(segment: HL7Segment): Partial<HL7AST>
```
- Extracts message type from field 8
- Extracts sending application from field 3
- Extracts timestamp from field 6
- Returns metadata object

### 2. Builder Module (`src/app/builder.ts`)

**Purpose**: Convert AST back to HL7 raw text and manage mutations

**Key Class**: `HL7Builder`

**Main Methods**:

```typescript
static build(ast: HL7AST): string
```
- Joins segments with newline `\n`
- Joins fields with `|`
- Joins components with `^`
- Returns raw HL7 string

**Example**:
```typescript
const rawHL7 = HL7Builder.build(ast);
// Output: "MSH|^~\&|LAB|HOSP|..."
```

```typescript
static updateSegmentField(
  segment: HL7Segment,
  fieldIndex: number,
  newValue: string
): HL7Segment
```
- Immutably updates field at index
- Maintains segment structure
- Returns new segment object
- Original unchanged (immutable)

**Usage**:
```typescript
const updated = HL7Builder.updateSegmentField(segment, 4, 'NEW_VALUE');
```

```typescript
static updateSegment(ast: HL7AST, segmentId: string, segment: HL7Segment): HL7AST
```
- Finds segment by ID in AST
- Replaces with updated segment
- Returns new AST object

```typescript
static addSegment(ast: HL7AST, segment: HL7Segment): HL7AST
static removeSegment(ast: HL7AST, segmentId: string): HL7AST
static getSegment(ast: HL7AST, segmentId: string): HL7Segment | null
```
- Add/remove/retrieve segments
- Maintain AST integrity
- Return immutable copies

### 3. Validator Module (`src/app/validator.ts`)

**Purpose**: Validate HL7 structure and content

**Key Class**: `HL7Validator`

**Main Method**:

```typescript
static validate(ast: HL7AST): ValidationResult
```
- Runs all validation rules
- Collects errors, warnings, info
- Returns validation result

**Validation Rules**:

```typescript
static validateMSH(segment: HL7Segment): ValidationError[]
```
- Checks MSH exists and is first
- Validates encoding characters (^~\&)
- Validates HL7 version format

```typescript
static validatePID(segment: HL7Segment): ValidationError[]
```
- Checks for recommended fields
- Validates date formats
- Warns if patient ID missing

```typescript
static validatePV1(segment: HL7Segment): ValidationError[]
```
- Validates visit information
- Checks required fields

**Error Types**:
```typescript
type ErrorType = 'error' | 'warning' | 'info';

interface ValidationError {
  type: ErrorType;
  segment: string;
  message: string;
}
```

**Examples**:
```typescript
const result = HL7Validator.validate(ast);
if (result.isValid) {
  console.log('Valid message');
} else {
  result.errors.forEach(err => {
    console.log(`${err.type}: ${err.segment} - ${err.message}`);
  });
}
```

### 4. Graph Builder Module (`src/graph/graphBuilder.ts`)

**Purpose**: Convert AST to React Flow nodes and edges

**Key Class**: `GraphBuilder`

**Main Method**:

```typescript
static buildGraph(ast: HL7AST): { nodes: HL7Node[], edges: Edge[] }
```
- Creates message root node
- Creates segment nodes for each segment
- Creates field nodes for each field
- Connects with edges
- Returns nodes and edges arrays

**Node Types**:
- `message`: Root node at top
- `segment`: Segment containers (color-coded)
- `field`: Individual field nodes with name and value

**Layout Algorithm**:
```
Message (y=0)
    ↓
Segments (y=120, horizontally spaced 280px)
    ↓
Fields (under each segment, vertically spaced 60px)
```

**Field Display Format**:
```
┌─────────────────┐
│ Patient Name    │  ← fieldName (gray)
│ DOE^JOHN        │  ← value (blue)
│ Double-click... │  ← hint (small)
└─────────────────┘
```

**Helper Methods**:

```typescript
static getFieldName(segmentName: string, fieldIndex: number): string
```
- Returns human-readable field name
- Example: `"Patient Name"` for PID-5

```typescript
static getFieldLabel(segmentName: string, fieldIndex: number, value: string): string
```
- Returns full label with name and value
- Truncates long values to 20 chars
- Example: `"Patient Name: DOE^J..."`

```typescript
static truncateValue(value: string, maxLength: number = 20): string
```
- Truncates values longer than max
- Adds `...` for truncated text
- Returns `(empty)` if no value

### 5. Store Module (`src/app/store.ts`)

**Purpose**: Zustand state management - single source of truth

**State Properties**:
```typescript
interface EditorStore {
  // Data
  rawHL7: string;
  ast: HL7AST;
  validation: ValidationResult;
  graphState: HL7GraphState;
  
  // UI State
  selectedSegmentId: string | null;
  selectedFieldId: string | null;
  editingMode: boolean;
  isGraphPanelVisible: boolean;
  isJSONPanelVisible: boolean;
  
  // Actions
  parseHL7: (text: string) => void;
  updateRawHL7: (text: string) => void;
  updateAST: (ast: HL7AST) => void;
  updateSegmentField: (segmentId: string, fieldIndex: number, value: string) => void;
  updateGraphState: (state: HL7GraphState) => void;
  selectSegment: (id: string | null) => void;
  selectField: (id: string | null) => void;
  toggleGraphPanel: () => void;
  toggleJSONPanel: () => void;
}
```

**Usage**:
```typescript
const { rawHL7, ast, parseHL7, updateRawHL7 } = useEditorStore();
```

**Action Details**:

```typescript
parseHL7(text: string): void
```
- Parses raw HL7 text
- Validates result
- Updates: rawHL7, ast, validation
- Triggers graph rebuild

```typescript
updateRawHL7(text: string): void
```
- Updates raw HL7 text
- Full pipeline: parse → build → validate
- Keeps all views in sync

```typescript
updateSegmentField(segmentId: string, fieldIndex: number, value: string): void
```
- Updates single field in segment
- Rebuilds AST and raw HL7
- Revalidates
- Updates all views

```typescript
updateGraphState(state: HL7GraphState): void
```
- Updates graph nodes/edges
- Called after AST changes

```typescript
toggleGraphPanel(): void
toggleJSONPanel(): void
```
- Toggle visibility of panels
- Maintains layout state

### 6. JSON Converter Module (`src/app/jsonConverter.ts`)

**Purpose**: Bidirectional JSON ↔ AST conversion

**Key Methods**:

```typescript
static jsonToAST(jsonStr: string): HL7AST | null
```
- Parse JSON string
- Validate structure
- Reconstruct HL7AST
- Generate segment IDs if missing

```typescript
static isValidJSON(jsonStr: string): boolean
```
- Check JSON validity
- Validate has segments array

```typescript
static getParseError(jsonStr: string): string | null
```
- Return specific parse error message
- Null if valid

**Usage**:
```typescript
const json = JSON.stringify(ast, null, 2);
// Later...
const restored = JSONConverter.jsonToAST(json);
```

### 7. Node Components

#### SegmentNode (`src/graph/nodeTypes/SegmentNode.tsx`)

**Props**:
```typescript
interface SegmentNodeProps {
  data: HL7NodeData;
  selected: boolean;
  isConnectable: boolean;
}
```

**Rendering**:
- Segment name (e.g., "MSH")
- Gradient background color
- Color based on segment type
- Click to select/deselect

**Colors** (from `getSegmentColor()`):
- MSH: Blue
- PID: Green
- PV1: Orange
- Default: Gray

#### FieldNode (`src/graph/nodeTypes/FieldNode.tsx`)

**Props**: Same as SegmentNode

**Features**:
- Display format: Field name (gray) + Value (blue)
- Double-click to edit
- Inline edit with Enter/Esc
- Click to select
- Show edit hint on hover

**State**:
```typescript
const [isEditing, setIsEditing] = useState(false);
const [editValue, setEditValue] = useState(data.value || '');
```

## API Documentation

### Type Definitions

Located in `src/types/hl7.ts`:

```typescript
interface HL7AST {
  segments: HL7Segment[];
  metadata: {
    messageType?: string;
    sendingApplication?: string;
    sendingFacility?: string;
    receivingApplication?: string;
    receivingFacility?: string;
    timestamp?: string;
    version?: string;
  };
}

interface HL7Segment {
  id: string; // UUID
  name: string; // e.g., "MSH", "PID"
  sequenceNumber: number;
  fields: HL7Field[];
}

interface HL7Field {
  value: string;
  components: string[]; // Split by ^
  repetitions: string[]; // Split by ~
}

interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}
```

Located in `src/types/graph.ts`:

```typescript
interface HL7NodeData {
  id: string;
  label: string;
  type: 'message' | 'segment' | 'field';
  segmentName?: string;
  fieldIndex?: number;
  value?: string;
  fieldName?: string;
}

type HL7Node = Node<HL7NodeData>;

interface HL7GraphState {
  nodes: HL7Node[];
  edges: Edge[];
}
```

## State Management

### Store Actions Flow

```
User Action
    ↓
Store Action (e.g., updateRawHL7)
    ↓
Business Logic (parse/build/validate)
    ↓
Update Store State
    ↓
React Components Re-render
    ↓
UI Updates
```

### Store Subscriptions

```typescript
// Subscribe to all changes
useEditorStore.subscribe((state, prevState) => {
  console.log('State changed:', state);
});

// Subscribe to specific fields
useEditorStore.subscribe(
  (state) => state.ast,
  (ast) => {
    console.log('AST updated:', ast);
  }
);
```

## Data Flow

### Complete Parse → Edit → Validate Flow

```
Raw HL7 Text Input
    ↓
HL7Parser.parse()
    ├→ Splits by segments
    ├→ Parses fields (| separator)
    ├→ Parses components (^ separator)
    └→ Extracts metadata
    ↓
AST (Abstract Syntax Tree)
    ↓
Zustand Store (saveAST)
    ├→ Store.ast = newAST
    ├→ Store.rawHL7 = (rebuilt)
    └→ Triggers re-renders
    ↓
Parallel Processes:
    ├→ HL7Validator.validate(ast)
    │   └→ Store.validation = result
    ├→ GraphBuilder.buildGraph(ast)
    │   └→ Store.graphState = {nodes, edges}
    └→ MonacoEditor displays ast as JSON
    ↓
UI Components Update
    ├→ HL7 Editor shows raw text
    ├→ Graph shows visualization
    ├→ JSON shows AST
    └→ Validation shows results
```

### Edit Field in Graph Flow

```
User Double-clicks Field Node
    ↓
FieldNode.handleDoubleClick()
    ├→ setIsEditing(true)
    ├→ Focus input
    └→ User types new value
    ↓
User presses Enter
    ↓
FieldNode.handleSave()
    ↓
updateSegmentField(segmentId, fieldIndex, value)
    ↓
Store Action:
    ├→ Find segment by ID
    ├→ Update field value
    ├→ Build new raw HL7
    ├→ Validate new AST
    ├→ Update all state
    └→ Trigger re-renders
    ↓
All Views Update Simultaneously
```

## Extending the Application

### Adding a New Segment Type

**Step 1**: Update type definitions (`src/types/hl7.ts`)

```typescript
// Add field names for new segment
getFieldNames(segmentName: string): string[] {
  const fieldNames = {
    // ... existing
    'OBX': ['Set ID', 'Value Type', 'Observation ID', '...'],
  };
  return fieldNames[segmentName] || [];
}
```

**Step 2**: Add validation rules (`src/app/validator.ts`)

```typescript
static validateOBX(segment: HL7Segment): ValidationError[] {
  const errors: ValidationError[] = [];
  
  if (!segment.fields[1]?.value) {
    errors.push({
      type: 'warning',
      segment: 'OBX',
      message: 'Value Type is recommended',
    });
  }
  
  return errors;
}

// Update main validate method
static validate(ast: HL7AST): ValidationResult {
  // ... existing validation
  
  obxSegments.forEach(seg => {
    errors.push(...this.validateOBX(seg));
  });
  
  return { isValid: errors.length === 0, errors };
}
```

**Step 3**: Add color mapping (`src/utils/hl7Helpers.ts`)

```typescript
getSegmentColor(segmentName: string): string {
  const colors: Record<string, string> = {
    'MSH': '#667eea',
    'PID': '#64b5f6',
    'PV1': '#81c784',
    'OBX': '#ffb74d', // New segment
  };
  return colors[segmentName] || '#999999';
}
```

**Step 4**: Update graph builder field labels

Labels automatically display from updated field name mappings.

### Creating Custom Node Type

**Step 1**: Create new component (`src/graph/nodeTypes/CustomNode.tsx`)

```typescript
import React from 'react';
import { Handle, Position } from 'reactflow';
import { HL7NodeData } from '@types/graph';

interface CustomNodeProps {
  data: HL7NodeData;
  selected: boolean;
  isConnectable: boolean;
}

export const CustomNode: React.FC<CustomNodeProps> = ({ 
  data, 
  selected, 
  isConnectable 
}) => {
  return (
    <div className={`node custom-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} />
    </div>
  );
};
```

**Step 2**: Register in HL7Editor

```typescript
const nodeTypes = {
  segment: SegmentNode,
  field: FieldNode,
  custom: CustomNode, // Add new type
};
```

**Step 3**: Update GraphBuilder to use custom type

```typescript
nodes.push({
  id: nodeId,
  data: { ...data, type: 'custom' },
  // ...
});
```

### Adding Validation Rules

Edit `src/app/validator.ts`:

```typescript
static validateCustomRule(segment: HL7Segment): ValidationError[] {
  const errors: ValidationError[] = [];
  
  if (someCondition) {
    errors.push({
      type: 'error',
      segment: segment.name,
      message: 'Your custom validation message',
    });
  }
  
  return errors;
}
```

Add to main `validate()` method:

```typescript
errors.push(...this.validateCustomRule(segment));
```

---

**For more information**, see:
- [ARCHITECTURE.md](ARCHITECTURE.md) - System design overview
- [USER_GUIDE.md](USER_GUIDE.md) - User documentation
- [CONTRIBUTING.md](CONTRIBUTING.md) - Development guidelines
