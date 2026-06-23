# Contributing to HL7 Graph Editor

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the HL7 Graph Editor project.

## Code of Conduct

- Be respectful and inclusive
- Welcome diverse perspectives
- Focus on code quality and maintainability
- Help others when possible

## Getting Started

### Prerequisites

- Node.js v16.0.0 or higher
- npm v8.0.0 or higher
- Git
- Basic knowledge of React, TypeScript, and HL7

### Development Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/hl7-graph-editor.git
cd hl7-graph-editor

# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000 in your browser
```

### Project Structure Review

```
src/
├── app/           # Business logic (parser, builder, validator, store)
├── graph/         # Graph visualization (React Flow components)
├── types/         # TypeScript type definitions
├── utils/         # Helper utilities
└── App.tsx        # Root component
```

Detailed structure: See [TECHNICAL_DOCUMENTATION.md](TECHNICAL_DOCUMENTATION.md)

## Types of Contributions

### 1. Bug Reports

**Create an issue** if you find a bug:

```
Title: [BUG] Brief description
Body:
- Expected behavior
- Actual behavior
- Steps to reproduce
- Screenshots if applicable
- Environment (browser, OS, Node version)
```

### 2. Feature Requests

**Create an issue** for new features:

```
Title: [FEATURE] Brief description
Body:
- Problem statement
- Proposed solution
- Alternative approaches
- Example usage
```

### 3. Code Contributions

**Before coding**:
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Check existing issues to avoid duplication

**While coding**:
1. Follow code style guidelines (see below)
2. Write/update tests
3. Update documentation
4. Commit with clear messages

**Before submitting**:
1. Test thoroughly: `npm run dev`
2. Check types: `tsc --noEmit`
3. Lint code: `npm run lint` (if available)
4. Update README/docs if needed

### 4. Documentation

Help improve docs by:
- Fixing typos or unclear sections
- Adding examples
- Clarifying complex concepts
- Translating to other languages
- Adding diagrams or screenshots

## Code Style Guide

### TypeScript Best Practices

```typescript
// ✅ DO: Use explicit types
interface UserData {
  name: string;
  age: number;
}

const user: UserData = { name: 'John', age: 30 };

// ❌ DON'T: Use 'any'
const data: any = parseJSON(str);

// ✅ DO: Use const/let appropriately
const CONSTANT_VALUE = 42;
let mutableValue = 0;

// ❌ DON'T: Use var
var oldStyle = true;

// ✅ DO: Use explicit return types for functions
function parseMessage(text: string): HL7AST {
  // implementation
}

// ✅ DO: Use arrow functions for inline callbacks
array.map(item => item.value);

// ✅ DO: Handle errors explicitly
try {
  const result = parse(data);
} catch (error) {
  console.error('Parse failed:', error);
}
```

### React Component Style

```typescript
// ✅ DO: Use functional components with hooks
export const MyComponent: React.FC<Props> = ({ prop1, prop2 }) => {
  const [state, setState] = useState('');
  
  useEffect(() => {
    // Side effects
  }, [dependencies]);
  
  return <div>{state}</div>;
};

// ❌ DON'T: Use class components
class MyComponent extends React.Component { }

// ✅ DO: Extract complex logic
const handleSubmit = () => {
  // Clear logic
};

// ✅ DO: Memoize expensive components
const MemoComponent = React.memo(ExpensiveComponent);
```

### Naming Conventions

```typescript
// Classes and Types: PascalCase
class HL7Parser { }
interface HL7AST { }
type ValidationError = { };

// Functions and variables: camelCase
function parseMessage() { }
const userData = {};

// Constants: UPPER_SNAKE_CASE
const MAX_MESSAGE_LENGTH = 1000;
const DEFAULT_TIMEOUT = 5000;

// Private/internal: _leading_underscore or #private
class Store {
  #privateField = 0;
  _internalMethod() { }
}

// Components: PascalCase
function FieldNode() { }
export const SegmentNode = () => { };
```

### File Organization

```
src/
├── app/
│   ├── index.ts           # Export public API
│   ├── parser.ts          # One responsibility
│   ├── validator.ts       # Single feature
│   ├── HL7Editor.tsx      # Component
│   └── HL7Editor.css      # Paired styles
├── graph/
│   ├── nodeTypes/
│   │   ├── SegmentNode.tsx
│   │   ├── FieldNode.tsx
│   │   └── nodes.css
│   └── graphBuilder.ts
```

### Comments and Documentation

```typescript
// ✅ DO: Comment WHY, not WHAT
// Group messages into 100ms batches to reduce re-renders
const batchMessages = (messages: Message[]) => { };

// ✅ DO: Use JSDoc for public APIs
/**
 * Parse HL7 v2.x message into AST
 * @param rawMessage - Raw HL7 message string
 * @returns Parsed AST structure
 * @throws Error if message is invalid
 */
export function parse(rawMessage: string): HL7AST { }

// ❌ DON'T: Over-comment obvious code
const count = items.length; // Get length of items array
```

## Testing Guidelines

### Test Locations

- Unit tests: `src/__tests__/` (same structure as src/)
- Integration tests: `src/__tests__/integration/`
- E2E tests: `e2e/` (if available)

### Test Naming

```typescript
describe('HL7Parser', () => {
  describe('parse', () => {
    it('should parse valid HL7 message', () => { });
    it('should handle missing segments', () => { });
    it('should throw on invalid format', () => { });
  });
});
```

### Test Template

```typescript
import { HL7Parser } from '../parser';

describe('HL7Parser.parse', () => {
  it('should parse MSH segment correctly', () => {
    // Arrange
    const input = 'MSH|^~\\&|LAB|HOSP|...';
    
    // Act
    const result = HL7Parser.parse(input);
    
    // Assert
    expect(result.segments[0].name).toBe('MSH');
    expect(result.metadata.sendingApplication).toBe('LAB');
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test parser

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

## Commit Guidelines

### Commit Messages

Follow conventional commits format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting, semicolons)
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `test`: Test additions/changes
- `chore`: Build, dependencies, tooling

**Examples**:

```
feat(graph): add node drag-and-drop support

- Implement drag handlers in GraphBuilder
- Update layout algorithm for dragged nodes
- Add visual feedback on drag

Closes #123

fix(parser): handle escaped delimiters in fields

Properly unescape \| sequences in field values

docs(readme): add quick start section

refactor(store): simplify state initialization

perf(graph): memoize node components

Reduce re-renders by 40% with React.memo()
```

### Commit Best Practices

- **One logical change per commit**
- **Write clear, descriptive messages**
- **Reference issue numbers**: `Closes #123`
- **Keep commits small and focused**
- **Avoid "WIP" or "temp" commits** in PRs

## Pull Request Process

### Before Opening a PR

1. **Sync with main**:
   ```bash
   git fetch origin
   git rebase origin/main
   ```

2. **Test your changes**:
   ```bash
   npm run dev          # Manual testing
   npm test             # Automated tests
   npm run build        # Production build
   ```

3. **Check types** (if available):
   ```bash
   tsc --noEmit
   ```

4. **Update documentation** if needed

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issue
Closes #123

## Testing
How to test these changes:
1. Step 1
2. Step 2

## Screenshots (if UI changes)
Add screenshots here

## Checklist
- [ ] Code follows style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tested locally
```

### Review Process

1. **Automated checks** run (linting, tests)
2. **Maintainers review** code and tests
3. **Changes may be requested**
4. **Once approved**, PR can be merged
5. **Branch auto-deleted**

### Review Feedback

- **Be respectful** when asking for changes
- **Be responsive** to review comments
- **Ask questions** if feedback unclear
- **Thank reviewers** for their time

## Issues and Discussions

### Reporting Issues

Use GitHub Issues for:
- Bug reports (use BUG template)
- Feature requests (use FEATURE template)
- Questions (use QUESTION template)

### Discussions

Use GitHub Discussions for:
- Design decisions
- Implementation approaches
- General Q&A
- Community feedback

## Development Workflow

### Typical Development Session

```bash
# 1. Update main branch
git checkout main
git pull origin main

# 2. Create feature branch
git checkout -b feat/new-feature

# 3. Make changes, commit regularly
# Edit files, then:
git add .
git commit -m "feat(scope): description"

# 4. Stay updated
git fetch origin
git rebase origin/main

# 5. Push and create PR
git push origin feat/new-feature
# Create PR on GitHub

# 6. After PR merged, cleanup
git checkout main
git pull origin main
git branch -d feat/new-feature
```

### Hot Fix Process

```bash
# 1. Create hotfix branch from main
git checkout main
git pull origin main
git checkout -b fix/critical-bug

# 2. Make fix and test thoroughly
# ...

# 3. Create PR immediately
git push origin fix/critical-bug

# 4. After merge, create PR back to main if needed
```

## Documentation Guidelines

### README Updates

- Keep quick start current
- Update feature list
- Add new segments to supported list
- Link to detailed docs

### Code Documentation

- Add JSDoc for public APIs
- Comment complex algorithms
- Include usage examples
- Document edge cases

### Markdown Style

```markdown
# Use H1 for main titles
## Use H2 for sections
### Use H3 for subsections

- Bullet points for lists
  - Use 2 spaces for indentation
  
1. Numbered for ordered
2. Use proper numbering

**Bold** for emphasis
`code` for inline code

\`\`\`typescript
// Code blocks with language
\`\`\`

| Header | Header |
|--------|--------|
| Cell   | Cell   |
```

## Common Issues and Solutions

### TypeScript Errors

```bash
# Check all types
npm run type-check

# Generate type definitions
tsc --declaration
```

### Build Errors

```bash
# Clear build cache
rm -rf dist/ .vite/

# Rebuild
npm run build
```

### Dependency Issues

```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Resources

- **HL7 Standard**: https://www.hl7.org/
- **React Documentation**: https://react.dev/
- **TypeScript**: https://www.typescriptlang.org/
- **React Flow**: https://reactflow.dev/
- **Zustand**: https://github.com/pmndrs/zustand

## Recognition

Contributors are recognized in:
- CONTRIBUTORS.md file
- GitHub contributors page
- Release notes for major contributions

## Questions?

- **Ask in Issues**: Create a QUESTION issue
- **Ask in Discussions**: Start a discussion
- **Check Documentation**: See docs/ folder
- **Review Code**: Study existing implementations

---

**Thank you for contributing!** 🎉

Your improvements make HL7 Graph Editor better for everyone.
