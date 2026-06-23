# HL7 Graph Editor - User Guide

Complete guide for using the HL7 Graph Editor application.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Interface Overview](#interface-overview)
3. [Common Tasks](#common-tasks)
4. [Advanced Features](#advanced-features)
5. [Troubleshooting](#troubleshooting)
6. [Tips & Tricks](#tips--tricks)

## Getting Started

### First Time Use

1. **Open the Application**
   - Navigate to `http://localhost:3000` in your web browser
   - The application loads with an example ADT^A01 message

2. **Explore the Interface**
   - **Left Panel**: HL7 text message
   - **Center Panel**: Visual graph representation
   - **Right Panel**: JSON and Validation tabs

3. **Load Your Own Message**
   - Copy your HL7 message
   - Paste into the left panel (HL7 Message editor)
   - The graph updates automatically

## Interface Overview

### Top Navigation Bar

```
HL7 Graph Editor
3 Segments | 2 Warnings | [Load Example] [Hide Graph] [Hide JSON]
```

- **Segment Count**: Shows number of message segments
- **Status**: Displays error/warning count in red
- **Load Example**: Reset to sample message
- **Hide/Show Controls**: Toggle graph and JSON panels

### Left Panel - HL7 Text Editor

**Features**:
- Raw HL7 message editing
- Line numbers for reference
- Automatic word wrapping
- Copy button to clipboard
- Supports any HL7 v2.x format

**Example**:
```
MSH|^~\&|LAB|HOSP|EMR|HOSP|20260101||ADT^A01|123|P|2.5
PID|1||12345||DOE^JOHN||19800101|M
PV1|1|I|WARD^101^A
```

### Center Panel - Graph Visualization

**Components**:
- **Message Root Node** (top): Starting point
- **Segment Nodes** (blue boxes): MSH, PID, PV1, etc.
- **Field Nodes** (small boxes): Individual fields with color-coded display
  - **Gray text**: Field name/attribute
  - **Blue text**: Field value/data
- **Connections**: Lines showing hierarchy

**Controls**:
- **Zoom In/Out**: Plus/Minus buttons or Ctrl+Scroll
- **Fit View**: Fit all nodes on screen
- **Toggle Interactivity**: Lock/unlock drag and click

### Right Panel - JSON & Validation

**Tabs**:
1. **JSON Tab**
   - Complete AST (Abstract Syntax Tree)
   - Editable format
   - Copy button to clipboard
   - Real-time validation

2. **Validation Tab**
   - Error count and status
   - Categorized issues: ERROR, WARNING, INFO
   - Each issue shows: Type, Segment, Message
   - Orange highlight for warnings

## Common Tasks

### Task 1: Load and View an HL7 Message

**Steps**:
1. Copy your HL7 message (segments separated by `\n`)
2. Paste into the left panel
3. Watch the graph update automatically
4. Click segments to select them
5. Use zoom controls to navigate

**Result**: Your message displayed in three synchronized views

### Task 2: Edit a Single Field Value

**Option A - Graph View** (Fastest):
1. Double-click the field node (blue box) you want to edit
2. Input box appears
3. Type new value
4. Press **Enter** to save or **Esc** to cancel

**Option B - Text View**:
1. Locate the segment in left panel
2. Edit the field value directly
3. Changes sync to graph and JSON automatically

**Option C - JSON View**:
1. Click JSON tab
2. Find the segment and field
3. Edit the value in the `"value"` property
4. Changes sync to graph and text automatically

### Task 3: Validate Your Message

**Steps**:
1. Click the **Validation (2)** tab on the right
2. Review all flagged issues
3. **Red items** are errors (must fix)
4. **Orange items** are warnings (should fix)
5. Each issue describes what needs correction
6. Fix in any view (text, graph, or JSON)
7. Status updates in real-time

### Task 4: Export Your HL7 Message

**Option A - Copy HL7 Text**:
1. Click 📋 button next to "HL7 Message" title
2. Message copied to clipboard
3. Paste in your target system

**Option B - Copy JSON**:
1. Click JSON tab
2. Click 📋 button next to "AST (Edit Directly)"
3. Full AST structure copied to clipboard

### Task 5: Resize Panels

**Steps**:
1. Position cursor on gray divider between panels
2. Cursor changes to resize icon (double arrow)
3. Click and drag left/right
4. Release to set new width

**Result**: Customize layout to your preference

## Advanced Features

### Adding a New Segment

**Via Text Editor**:
```
MSH|^~\&|LAB|HOSP|EMR|HOSP|20260101||ADT^A01|123|P|2.5
PID|1||12345||DOE^JOHN||19800101|M
PV1|1|I|WARD^101^A
OBX|1|NM|GLUCOSE||120|mg/dL|70-100|H|||F  <- NEW SEGMENT
```

1. Add line to HL7 text
2. Graph updates with new node
3. All views synchronize

### Modifying Multiple Fields

**Batch Edit via JSON**:
1. Click JSON tab
2. Edit multiple fields in the AST
3. Press Ctrl+Shift+F to format
4. Changes apply to all views when valid

### Working with Components

**Understanding Components** (^ separator):
```
Field: DOE^JOHN^JAMES
Components:
  [0] = DOE (Last Name)
  [1] = JOHN (First Name)
  [2] = JAMES (Middle Name)
```

When editing components:
- Include full component string: `DOE^JOHN^JAMES`
- Keep separators in place
- System parses automatically

### Zoom and Pan

**Mouse Controls**:
- **Zoom In**: Ctrl+Scroll wheel up or + button
- **Zoom Out**: Ctrl+Scroll wheel down or - button
- **Pan**: Click and drag (if enabled)
- **Fit View**: Click fit view button to reset view

## Troubleshooting

### Issue: "Encoding characters should be ^~\& format"

**Cause**: MSH segment has incorrect encoding characters  
**Solution**: 
1. Locate MSH segment
2. Field 2 should be: `^~\&`
3. Fix and save

### Issue: Graph not updating after text edit

**Cause**: Invalid HL7 format  
**Solution**:
1. Check Validation tab for errors
2. Ensure segments separated by newlines
3. Verify field separator is `|`
4. Check for encoding errors

### Issue: Can't edit field value in graph

**Possible Causes**:
- Field node not selected
- Double-click not registered
- Try again with slower double-click

**Solution**:
1. Single-click field node first (to select)
2. Try double-click again
3. Or use text editor instead

### Issue: Port 3000 already in use

**Solution**:
```bash
# Use different port
npm run dev -- --port 3001
```

### Issue: Copy to clipboard not working

**Cause**: Possible security restriction  
**Solution**:
1. Check browser console (F12)
2. Application needs HTTPS or localhost
3. Verify clipboard permissions allowed

## Tips & Tricks

### Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Save field edit | **Enter** |
| Cancel field edit | **Esc** |
| Select all text (in editor) | **Ctrl+A** |
| Undo (in editors) | **Ctrl+Z** |
| Zoom in (graph) | **Ctrl+Scroll** |
| Copy (button) | **Click 📋** |

### Efficiency Tips

1. **Use Graph for Quick Edits**: Faster than typing in text editor
2. **Use Text for Batch Changes**: Paste multiple segments at once
3. **Use JSON for Complex Structures**: When component editing needed
4. **Validate Early**: Catch errors before exporting

### Best Practices

- **Always validate** before exporting
- **Check encoding characters** (MSH field 2)
- **Use examples** when unsure about format
- **Keep backup** of original messages
- **Test with target system** after export

### Performance Notes

- **Large Messages**: Graph may take a few seconds to render
- **Many Fields**: Scroll in panel to see all
- **Slow PC**: Use Hide Graph to improve responsiveness
- **Mobile**: Limited support - best on desktop

## Getting Help

### Check the Following:

1. **Validation Tab**: Shows all errors/warnings
2. **Browser Console**: F12 → Console tab for technical errors
3. **Examples**: Load Example message to see correct format
4. **Resources**: See README.md for links to HL7 documentation

### Common Questions

**Q: Why can't I edit a field?**  
A: Try double-clicking again. Some fields may be read-only depending on message type.

**Q: How do I add more segments?**  
A: Add new lines to text editor with segment ID and fields separated by `|`.

**Q: Can I undo changes?**  
A: Load Example to reset, or manually revert in text editor.

**Q: Is my data private?**  
A: Application runs locally - all data stays in your browser.

---

**Need Help?** Check the [TECHNICAL_DOCUMENTATION.md](TECHNICAL_DOCUMENTATION.md) for developer information or create an issue on GitHub.
