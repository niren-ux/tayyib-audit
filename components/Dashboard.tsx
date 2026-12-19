"use client";
import React, { useState } from "react";
import type { TabId } from "../lib/state/AuditProvider";
import Header from "./Header";
import Tabs, { TabPanel } from "./Tabs";
import Disclaimer from "./Disclaimer";
import ExportBar from "./ExportBar";
import IngredientAuditor from "./ingredients/IngredientAuditor";
import PremiseInspector from "./premise/PremiseInspector";
import Dossier from "./dossier/Dossier";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("ingredients");

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-4 print:pb-0">
        <Tabs activeTab={activeTab} onChange={setActiveTab} />
        <div className="pt-4">
          <TabPanel id="ingredients" activeTab={activeTab}>
            <IngredientAuditor />
          </TabPanel>
          <TabPanel id="premise" activeTab={activeTab}>
            <PremiseInspector />
          </TabPanel>
          <TabPanel id="dossier" activeTab={activeTab}>
            <Dossier />
          </TabPanel>
        </div>
        <div className="mt-8">
          <Disclaimer />
        </div>
      </main>
      <ExportBar onPrint={() => window.print()} />
    </div>
  );
}
