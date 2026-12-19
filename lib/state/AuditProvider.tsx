"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from "react";
import type {
  AuditCategory,
  AuditState,
  IngredientResponse,
  PremiseResponse,
} from "../types";
import { mergeMasterList } from "../logic/masterList";
import { readinessScore } from "../logic/score";

export type TabId = "ingredients" | "premise" | "dossier";

export const initialAuditState: AuditState = {
  companyName: "Dapur Warisan Enterprise",
  category: "FNB_PRODUCT",
  ingredientAudit: undefined,
  masterList: [],
  premiseAudit: undefined,
  fixedIds: [],
};

export type AuditAction =
  | { type: "setCompany"; companyName: string }
  | { type: "setCategory"; category: AuditCategory }
  | { type: "setIngredientAudit"; result: IngredientResponse }
  | { type: "addToMasterList" }
  | { type: "setPremiseAudit"; result: PremiseResponse }
  | { type: "toggleFixed"; id: string };

export function auditReducer(state: AuditState, action: AuditAction): AuditState {
  switch (action.type) {
    case "setCompany":
      return { ...state, companyName: action.companyName };
    case "setCategory":
      return { ...state, category: action.category };
    case "setIngredientAudit":
      return { ...state, ingredientAudit: action.result };
    case "addToMasterList":
      if (!state.ingredientAudit) return state;
      return {
        ...state,
        masterList: mergeMasterList(state.masterList, state.ingredientAudit.findings),
      };
    case "setPremiseAudit":
      return { ...state, premiseAudit: action.result, fixedIds: [] };
    case "toggleFixed":
      return {
        ...state,
        fixedIds: state.fixedIds.includes(action.id)
          ? state.fixedIds.filter((x) => x !== action.id)
          : [...state.fixedIds, action.id],
      };
    default:
      return state;
  }
}

export interface AuditContextValue {
  state: AuditState;
  dispatch: React.Dispatch<AuditAction>;
  readiness: number;
  setCompany: (companyName: string) => void;
  setCategory: (category: AuditCategory) => void;
  setIngredientAudit: (result: IngredientResponse) => void;
  addToMasterList: () => void;
  setPremiseAudit: (result: PremiseResponse) => void;
  toggleFixed: (id: string) => void;
}

const AuditContext = createContext<AuditContextValue | null>(null);

export function AuditProvider({
  children,
  initialState = initialAuditState,
}: {
  children: React.ReactNode;
  initialState?: AuditState;
}) {
  const [state, dispatch] = useReducer(auditReducer, initialState);

  const setCompany = useCallback(
    (companyName: string) => dispatch({ type: "setCompany", companyName }),
    [],
  );
  const setCategory = useCallback(
    (category: AuditCategory) => dispatch({ type: "setCategory", category }),
    [],
  );
  const setIngredientAudit = useCallback(
    (result: IngredientResponse) => dispatch({ type: "setIngredientAudit", result }),
    [],
  );
  const addToMasterList = useCallback(() => dispatch({ type: "addToMasterList" }), []);
  const setPremiseAudit = useCallback(
    (result: PremiseResponse) => dispatch({ type: "setPremiseAudit", result }),
    [],
  );
  const toggleFixed = useCallback(
    (id: string) => dispatch({ type: "toggleFixed", id }),
    [],
  );

  const readiness = useMemo(
    () => readinessScore(state.premiseAudit?.findings ?? [], new Set(state.fixedIds)),
    [state.premiseAudit, state.fixedIds],
  );

  const value = useMemo<AuditContextValue>(
    () => ({
      state,
      dispatch,
      readiness,
      setCompany,
      setCategory,
      setIngredientAudit,
      addToMasterList,
      setPremiseAudit,
      toggleFixed,
    }),
    [
      state,
      readiness,
      setCompany,
      setCategory,
      setIngredientAudit,
      addToMasterList,
      setPremiseAudit,
      toggleFixed,
    ],
  );

  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>;
}

export function useAudit(): AuditContextValue {
  const ctx = useContext(AuditContext);
  if (!ctx) throw new Error("useAudit must be used within an AuditProvider");
  return ctx;
}
