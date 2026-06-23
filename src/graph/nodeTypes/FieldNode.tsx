/**
 * Field Node Component for React Flow
 * Updated: 2026-06-23 for split field name/value display
 */

import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { HL7NodeData } from '@types/graph';
import { useEditorStore } from '@app/store';
import './nodes.css';

interface FieldNodeProps {
  data: HL7NodeData;
  selected: boolean;
  isConnectable: boolean;
}

export const FieldNode: React.FC<FieldNodeProps> = ({ data, selected, isConnectable }) => {
  const { selectedFieldId, selectField, updateSegmentField } = useEditorStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(data.value || '');

  const isSelected = selectedFieldId === data.id;

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditValue(data.value || '');
  };

  const handleSave = () => {
    if (data.segmentName && data.fieldIndex !== undefined) {
      // Extract segment ID from the node ID
      const segmentId = data.id.split('-field-')[0];
      updateSegmentField(segmentId, data.fieldIndex, editValue);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  return (
    <div
      className={`node field-node ${selected ? 'selected' : ''} ${isSelected ? 'active' : ''}`}
      onClick={() => selectField(isSelected ? null : data.id)}
      onDoubleClick={handleDoubleClick}
    >
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} />

      {isEditing ? (
        <div className="field-edit">
          <div className="field-name">{data.fieldName || 'Field'}</div>
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            autoFocus
            className="field-input"
            title="Press Enter to save, Escape to cancel"
          />
          <div className="field-edit-hint">Enter to save • Esc to cancel</div>
        </div>
      ) : (
        <div className="field-display">
          <div className="field-name">{data.fieldName || 'Field'}</div>
          <div className="field-value">{data.value || '(empty)'}</div>
          <div className="field-edit-hint">Double-click to edit</div>
        </div>
      )}

      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} />
    </div>
  );
};
