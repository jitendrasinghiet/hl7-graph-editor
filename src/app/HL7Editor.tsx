import React, { useEffect, useState } from 'react';
import ReactFlow, { Node, Edge, Controls, Background, useNodesState, useEdgesState } from 'reactflow';
import Editor from '@monaco-editor/react';
import { useEditorStore } from '@app/store';
import { HL7Builder } from '@app/builder';
import { JSONConverter } from '@app/jsonConverter';
import { GraphBuilder } from '@graph/graphBuilder';
import { SegmentNode } from '@graph/nodeTypes/SegmentNode';
import { FieldNode } from '@graph/nodeTypes/FieldNode';
import { HL7Helpers } from '@utils/hl7Helpers';
import 'reactflow/dist/style.css';
import './HL7Editor.css';

const nodeTypes = {
  segment: SegmentNode,
  field: FieldNode,
};

export const HL7Editor: React.FC = () => {
  try {
    const {
      rawHL7,
      ast,
      validation,
      graphState,
      isGraphPanelVisible,
      isJSONPanelVisible,
      parseHL7,
      updateRawHL7,
      updateAST,
      updateGraphState,
      toggleGraphPanel,
      toggleJSONPanel,
    } = useEditorStore();

    const [nodes, setNodes, onNodesChange] = useNodesState<Node[]>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge[]>([]);
    const [jsonValue, setJsonValue] = useState('');
    const [jsonError, setJsonError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'json' | 'validation'>('json');
    const [initialized, setInitialized] = useState(false);
    const [leftWidth, setLeftWidth] = useState(33);
    const [centerWidth, setCenterWidth] = useState(33);
    const [isDragging, setIsDragging] = useState<'left' | 'center' | null>(null);

    // Initialize with example message (only once)
    useEffect(() => {
      if (!initialized && ast.segments.length === 0) {
        const example = HL7Helpers.getExampleHL7Message();
        parseHL7(example);
        setInitialized(true);
      }
    }, [initialized, ast.segments.length, parseHL7]);

    // Update graph when AST changes
    useEffect(() => {
      if (ast.segments.length > 0) {
        const { nodes: newNodes, edges: newEdges } = GraphBuilder.buildGraph(ast);
        setNodes(newNodes);
        setEdges(newEdges);
        updateGraphState({ nodes: newNodes, edges: newEdges });
      }
    }, [ast.segments.length, ast, setNodes, setEdges, updateGraphState]);

    // Update JSON view
    useEffect(() => {
      setJsonValue(HL7Helpers.formatASTAsJSON(ast));
      setJsonError(null);
    }, [ast]);

  const errorCounts = HL7Helpers.getErrorCounts(validation.errors);

    const handleHL7EditorChange = (value: string | undefined) => {
      if (value !== undefined) {
        updateRawHL7(value);
      }
    };

    const handleJsonEditorChange = (value: string | undefined) => {
      if (value === undefined) return;

      setJsonValue(value);

      // Validate JSON syntax
      const parseError = JSONConverter.getParseError(value);
      if (parseError) {
        setJsonError(parseError);
        return;
      }

      // Try to convert JSON to AST
      const newAST = JSONConverter.jsonToAST(value);
      if (newAST) {
        setJsonError(null);
        updateAST(newAST);
      } else {
        setJsonError('Invalid HL7 AST structure');
      }
    };

    const handleLoadExample = () => {
      const example = HL7Helpers.getExampleHL7Message();
      parseHL7(example);
    };

    const handleCopyHL7 = () => {
      HL7Helpers.copyToClipboard(rawHL7);
    };

    const handleCopyJSON = () => {
      HL7Helpers.copyToClipboard(jsonValue);
    };

    const handleMouseDown = (divider: 'left' | 'center') => (e: React.MouseEvent) => {
      e.preventDefault();
      setIsDragging(divider);
    };

    const handleMouseUp = () => {
      setIsDragging(null);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
      if (!isDragging) return;

      const container = e.currentTarget as HTMLElement;
      const rect = container.getBoundingClientRect();
      const newX = ((e.clientX - rect.left) / rect.width) * 100;

      if (isDragging === 'left') {
        setLeftWidth(Math.max(15, Math.min(newX, 60)));
      } else if (isDragging === 'center' && isGraphPanelVisible) {
        const newCenter = Math.max(15, Math.min(newX - leftWidth, 60));
        setCenterWidth(newCenter);
      }
    };

    const rightWidth = 100 - leftWidth - (isGraphPanelVisible ? centerWidth : 0);
    const showJson = isJSONPanelVisible && rightWidth > 15;
    const showGraph = isGraphPanelVisible && centerWidth > 15;

    return (
      <div className="hl7-editor-container" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
        {/* Header */}
        <div className="editor-header">
          <div className="header-title">
            <h1>HL7 Graph Editor</h1>
            <div className="status-bar">
              <span className="status-item">{ast.segments.length} Segments</span>
              <span className="status-item error-count">
                {errorCounts.error > 0 && `${errorCounts.error} Errors`}
                {errorCounts.error === 0 && errorCounts.warning > 0 && `${errorCounts.warning} Warnings`}
                {errorCounts.error === 0 && errorCounts.warning === 0 && '✓ Valid'}
              </span>
            </div>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={handleLoadExample}>
              Load Example
            </button>
            <button className="btn btn-secondary" onClick={toggleGraphPanel}>
              {isGraphPanelVisible ? 'Hide' : 'Show'} Graph
            </button>
            <button className="btn btn-secondary" onClick={toggleJSONPanel}>
              {isJSONPanelVisible ? 'Hide' : 'Show'} JSON
            </button>
          </div>
        </div>

        {/* Main Content with Flexbox */}
        <div className="editor-content">
          {/* Left Panel - HL7 Text Editor */}
          <div className="editor-panel hl7-panel" style={{ width: `${leftWidth}%` }}>
            <div className="panel-header">
              <h3>HL7 Message</h3>
              <button className="copy-btn" onClick={handleCopyHL7} title="Copy to clipboard">
                📋
              </button>
            </div>
            <Editor
              height="100%"
              defaultLanguage="plaintext"
              value={rawHL7}
              onChange={handleHL7EditorChange}
              theme="light"
              options={{
                minimap: { enabled: false },
                lineNumbers: 'on',
                wordWrap: 'on',
                fontSize: 12,
                fontFamily: "'Monaco', 'Courier New', monospace",
              }}
            />
          </div>

          {isGraphPanelVisible && (
            <>
              <div className="resize-divider" onMouseDown={handleMouseDown('left')} />
              {/* Center Panel - Graph Visualization */}
              <div className="editor-panel graph-panel" style={{ width: `${centerWidth}%` }}>
                <div className="panel-header">
                  <h3>Graph View</h3>
                </div>
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  nodeTypes={nodeTypes}
                  fitView
                >
                  <Background />
                  <Controls />
                </ReactFlow>
              </div>
            </>
          )}

          {showJson && (
            <>
              <div className="resize-divider" onMouseDown={handleMouseDown('center')} />
              {/* Right Panel - JSON View & Validation */}
              <div className="editor-panel json-panel" style={{ width: `${rightWidth}%` }}>
                <div className="panel-tabs">
                  <button
                    className={`tab-btn ${activeTab === 'json' ? 'active' : ''}`}
                    onClick={() => setActiveTab('json')}
                  >
                    JSON
                  </button>
                  <button
                    className={`tab-btn ${activeTab === 'validation' ? 'active' : ''}`}
                    onClick={() => setActiveTab('validation')}
                  >
                    Validation ({validation.errors.length})
                  </button>
                </div>

                <div className="tab-content">
                  {activeTab === 'json' ? (
                    <div className="json-editor-wrapper">
                      <div className="panel-header">
                        <h4>AST (Edit Directly)</h4>
                        <button className="copy-btn" onClick={handleCopyJSON} title="Copy to clipboard">
                          📋
                        </button>
                      </div>
                      {jsonError && <div className="json-error">{jsonError}</div>}
                      <Editor
                        height={jsonError ? 'calc(100% - 80px)' : 'calc(100% - 40px)'}
                        defaultLanguage="json"
                        value={jsonValue}
                        onChange={handleJsonEditorChange}
                        theme="light"
                        options={{
                          minimap: { enabled: false },
                          lineNumbers: 'on',
                          wordWrap: 'on',
                          fontSize: 11,
                          fontFamily: "'Monaco', 'Courier New', monospace",
                          formatOnPaste: true,
                          formatOnType: true,
                        }}
                      />
                    </div>
                  ) : (
                    <div className="validation-panel-content">
                      <div className="panel-header">
                        <h4>Validation Results</h4>
                      </div>
                      {validation.errors.length === 0 ? (
                        <div className="no-errors">✓ No validation errors</div>
                      ) : (
                        <div className="errors-list">
                          {validation.errors.map((error, index) => (
                            <div key={index} className={`error-item error-${error.type}`}>
                              <span className="error-type">{error.type.toUpperCase()}</span>
                              <span className="error-segment">{error.segment}</span>
                              <span className="error-message">{error.message}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    );
  } catch (error) {
    console.error('HL7Editor Error:', error);
    return (
      <div className="hl7-editor-container">
        <div className="editor-header">
          <div className="header-title">
            <h1>HL7 Graph Editor - Error</h1>
          </div>
        </div>
        <div style={{ padding: '20px', color: '#d32f2f' }}>
          <p>An error occurred while rendering the editor.</p>
          <details>
            <summary>Error Details</summary>
            <pre style={{ fontSize: '12px', overflow: 'auto' }}>
              {error instanceof Error ? error.message : String(error)}
            </pre>
          </details>
          <button onClick={() => window.location.reload()}>Reload Page</button>
        </div>
      </div>
    );
  }
};
