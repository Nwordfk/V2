import React, { useState } from 'react';
import { Tab } from './types';
import IndicatorSection from './components/IndicatorSection';
import DiseaseSection from './components/DiseaseSection';
import SmartDecisionModel from './components/SmartDecisionModel';
import Chatbot from './components/Chatbot';
import MeasureLibrary from './components/MeasureLibrary';
import CaseLibrary from './components/CaseLibrary';
import HistoryLibrary from './components/HistoryLibrary';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DecisionModel);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-primary text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h1 className="text-xl font-bold tracking-wide">RoadbedGuard AI</h1>
              <p className="text-xs text-blue-200">路基全结构灾变破坏智能决策支持系统</p>
            </div>
          </div>
          <nav className="hidden md:flex space-x-1">
            {[
              { id: Tab.DecisionModel, label: '智能决策模型', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
              { id: Tab.HistoryLibrary, label: '历史训练库', icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4' },
              { id: Tab.MeasureLibrary, label: '加固措施库', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
              { id: Tab.Indicators, label: '强度指标库', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
              { id: Tab.Diseases, label: '病害图谱', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' },
              { id: Tab.CaseLibrary, label: '案例库', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
              { id: Tab.Chatbot, label: '专家助手', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-blue-100 hover:bg-blue-800'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                </svg>
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile Nav */}
      <div className="md:hidden bg-primary shadow-md overflow-x-auto">
        <div className="flex p-2 space-x-2">
          {Object.values(Tab).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-2 rounded text-xs whitespace-nowrap ${
                activeTab === tab ? 'bg-white text-primary' : 'text-blue-100'
              }`}
            >
              {tab === Tab.DecisionModel ? '智能决策' : 
               tab === Tab.HistoryLibrary ? '训练库' :
               tab === Tab.MeasureLibrary ? '措施库' : 
               tab === Tab.Indicators ? '指标库' : 
               tab === Tab.Diseases ? '病害库' : 
               tab === Tab.CaseLibrary ? '案例库' : '专家助手'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="animate-fade-in-up">
          {activeTab === Tab.DecisionModel && <SmartDecisionModel />}
          {activeTab === Tab.HistoryLibrary && <HistoryLibrary />}
          {activeTab === Tab.MeasureLibrary && <MeasureLibrary />}
          {activeTab === Tab.Indicators && <IndicatorSection />}
          {activeTab === Tab.Diseases && <DiseaseSection />}
          {activeTab === Tab.CaseLibrary && <CaseLibrary />}
          {activeTab === Tab.Chatbot && <Chatbot />}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-6 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm">
            基于《国家重点研发计划 - 长大线形交通基础设施应急抢修与快速保通关键技术》课题任务书开发
          </p>
          <p className="text-xs mt-2 text-gray-500">
            Powered by React, Tailwind & Google Gemini
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;