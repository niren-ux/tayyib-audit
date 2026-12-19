"use client";

import React from "react";
import { useAudit } from "../lib/state/AuditProvider";
import type { AuditCategory } from "../lib/types";

export default function Header() {
  const { state, setCompany, setCategory } = useAudit();

  return (
    <header className="border-b border-slate-300 bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#065f46]">
            TayyibAudit
          </h1>
          <p className="text-sm text-slate-600">
            JAKIM MS 1500:2019 &amp; MHMS 2020 AI Pre-Audit Engine
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-col gap-1">
            <label htmlFor="company-name" className="text-xs font-medium text-slate-700">
              Company Name
            </label>
            <input
              id="company-name"
              type="text"
              value={state.companyName}
              onChange={(e) => setCompany(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#065f46]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="myehalal-category" className="text-xs font-medium text-slate-700">
              MYeHALAL Category
            </label>
            <select
              id="myehalal-category"
              value={state.category}
              onChange={(e) => setCategory(e.target.value as AuditCategory)}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#065f46]"
            >
              <option value="FNB_PRODUCT">Food &amp; Beverage Product</option>
              <option value="FOOD_PREMISE">Food Premise / Central Kitchen</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}
