/**
 * Zustand Store - Application State Management
 */

import { create } from 'zustand';
import { HL7AST, ValidationResult } from '@types/hl7';
import { HL7GraphState } from '@types/graph';
import { HL7Parser } from './parser';
import { HL7Builder } from './builder';
import { HL7Validator } from './validator';

interface EditorState {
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
  updateGraphState: (state: HL7GraphState) => void;
  selectSegment: (segmentId: string | null) => void;
  selectField: (fieldId: string | null) => void;
  setEditingMode: (mode: boolean) => void;
  toggleGraphPanel: () => void;
  toggleJSONPanel: () => void;
  updateSegmentField: (segmentId: string, fieldIndex: number, value: string) => void;
  reset: () => void;
}

const initialState = {
  rawHL7: '',
  ast: { segments: [] },
  validation: { isValid: true, errors: [] },
  graphState: { nodes: [], edges: [] },
  selectedSegmentId: null,
  selectedFieldId: null,
  editingMode: false,
  isGraphPanelVisible: true,
  isJSONPanelVisible: true,
};

export const useEditorStore = create<EditorState>((set) => ({
  ...initialState,

  parseHL7: (text: string) => {
    const ast = HL7Parser.parse(text);
    const validation = HL7Validator.validate(ast);

    set({
      rawHL7: text,
      ast,
      validation,
    });
  },

  updateRawHL7: (text: string) => {
    set({ rawHL7: text });
    const ast = HL7Parser.parse(text);
    const validation = HL7Validator.validate(ast);

    set({
      ast,
      validation,
    });
  },

  updateAST: (ast: HL7AST) => {
    const rawHL7 = HL7Builder.build(ast);
    const validation = HL7Validator.validate(ast);

    set({
      ast,
      rawHL7,
      validation,
    });
  },

  updateGraphState: (graphState: HL7GraphState) => {
    set({ graphState });
  },

  selectSegment: (segmentId: string | null) => {
    set({ selectedSegmentId: segmentId });
  },

  selectField: (fieldId: string | null) => {
    set({ selectedFieldId: fieldId });
  },

  setEditingMode: (mode: boolean) => {
    set({ editingMode: mode });
  },

  toggleGraphPanel: () => {
    set((state) => ({
      isGraphPanelVisible: !state.isGraphPanelVisible,
    }));
  },

  toggleJSONPanel: () => {
    set((state) => ({
      isJSONPanelVisible: !state.isJSONPanelVisible,
    }));
  },

  updateSegmentField: (segmentId: string, fieldIndex: number, value: string) => {
    set((state) => {
      const segment = state.ast.segments.find((s) => s.id === segmentId);
      if (!segment) return state;

      const updatedSegment = HL7Builder.updateSegmentField(segment, fieldIndex, value);
      const updatedAST = HL7Builder.updateSegment(state.ast, segmentId, updatedSegment);
      const rawHL7 = HL7Builder.build(updatedAST);
      const validation = HL7Validator.validate(updatedAST);

      return {
        ast: updatedAST,
        rawHL7,
        validation,
      };
    });
  },

  reset: () => {
    set(initialState);
  },
}));
