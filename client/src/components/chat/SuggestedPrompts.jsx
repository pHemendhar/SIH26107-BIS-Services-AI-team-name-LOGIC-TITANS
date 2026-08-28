import React, { useState } from 'react';
import { Sparkles, Zap, Droplets, Building2, Baby, Award, ArrowUpRight } from 'lucide-react';

const CATEGORIES = [
  {
    id: 'electrical',
    name: 'Electrical & Electronics',
    icon: Zap,
    color: 'text-amber-500',
    prompts: [
      'Which Indian Standard specifies requirements for 3-pin plugs and sockets?',
      'What are the mandatory safety tests for electric irons under IS 302?',
      'What are the energy efficiency and safety standards for LED lamps?',
      'Which standards fall under the Compulsory Registration Scheme (CRS)?',
    ],
  },
  {
    id: 'water',
    name: 'Water & Food Safety',
    icon: Droplets,
    color: 'text-blue-500',
    prompts: [
      'What are the permissible TDS and chemical limits in IS 10500 for drinking water?',
      'What is the difference between IS 10500 and IS 14543 for packaged water?',
      'What are the microbiological test requirements for infant food milk under BIS?',
      'How to obtain an ISI license for a packaged drinking water plant?',
    ],
  },
  {
    id: 'construction',
    name: 'Construction & Steel',
    icon: Building2,
    color: 'text-emerald-500',
    prompts: [
      'What are the yield strength grades for TMT steel bars under IS 1786?',
      'What are the compressive strength requirements for 43 & 53 grade cement in IS 269?',
      'What are the minimum concrete cover requirements in IS 456?',
      'What mandatory batch tests must structural steel manufacturers perform?',
    ],
  },
  {
    id: 'toys',
    name: 'Toy Safety',
    icon: Baby,
    color: 'text-rose-500',
    prompts: [
      'What mechanical and physical safety tests are required under IS 9873 (Part 1)?',
      'What are the permissible heavy metal migration limits in toys under IS 9873 (Part 3)?',
      'What are the electrical safety guidelines for battery-operated toys in IS 15644?',
      'Is ISI marking compulsory for imported toys in India?',
    ],
  },
  {
    id: 'certification',
    name: 'BIS & ISI Certification',
    icon: Award,
    color: 'text-saffron-500',
    prompts: [
      'What is the step-by-step process to apply for a BIS ISI mark license on Manakonline?',
      'What is a Scheme of Testing and Inspection (STI) in BIS certification?',
      'What is the difference between ISI Mark, CRS, and Hallmarking?',
      'How do I verify if a manufacturer\'s BIS CM/L license number is genuine and active?',
    ],
  },
];

export default function SuggestedPrompts({ onSelectPrompt }) {
  const [activeTab, setActiveTab] = useState('electrical');
  const activeCategory = CATEGORIES.find((c) => c.id === activeTab) || CATEGORIES[0];

  return (
    <div className="w-full bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-saffron-100 flex items-center justify-center text-saffron-600">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-navy-900">Explore BIS Standards by Topic</h3>
            <p className="text-xs text-slate-500">Click any query to ask BIS Sahayak AI immediately</p>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-none border-b border-slate-100">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeTab === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveTab(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-navy-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-saffron-400' : cat.color}`} />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Prompts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {activeCategory.prompts.map((promptText, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectPrompt(promptText)}
            className="group flex items-start justify-between gap-2.5 p-3 rounded-xl bg-slate-50/90 hover:bg-saffron-50/60 border border-slate-200/80 hover:border-saffron-300 transition-all text-left"
          >
            <span className="text-xs font-medium text-slate-700 group-hover:text-navy-900 leading-snug">
              {promptText}
            </span>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-saffron-600 flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </button>
        ))}
      </div>
    </div>
  );
}
