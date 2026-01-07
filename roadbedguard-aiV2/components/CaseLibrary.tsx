import React, { useState } from 'react';
import { CASE_STUDIES } from '../constants';

const CaseLibrary: React.FC = () => {
  const [selectedCase, setSelectedCase] = useState<string | null>(null);

  const activeCase = CASE_STUDIES.find(c => c.id === selectedCase);

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6">
      {/* Case List */}
      <div className="w-full md:w-1/3 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <h2 className="font-bold text-gray-700">典型案例库 (Case Library)</h2>
          <p className="text-xs text-gray-500 mt-1">历史灾毁案例与处置经验</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {CASE_STUDIES.map(c => (
            <div 
              key={c.id}
              onClick={() => setSelectedCase(c.id)}
              className={`p-4 rounded-lg cursor-pointer border transition-all ${selectedCase === c.id ? 'bg-blue-50 border-primary shadow-sm' : 'bg-white border-gray-100 hover:bg-gray-50'}`}
            >
              <div className="font-bold text-gray-800 text-sm mb-1">{c.title}</div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>{c.date}</span>
                <span>{c.location}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Case Details */}
      <div className="w-full md:w-2/3 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
        {activeCase ? (
          <div className="flex-1 overflow-y-auto p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{activeCase.title}</h2>
            <div className="flex space-x-4 text-sm text-gray-500 mb-6 border-b pb-4">
              <span className="flex items-center"><svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>{activeCase.date}</span>
              <span className="flex items-center"><svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>{activeCase.location}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                 <div>
                   <h3 className="font-bold text-gray-700 mb-2 border-l-4 border-primary pl-2">灾害描述</h3>
                   <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded">{activeCase.description}</p>
                 </div>
                 
                 <div>
                   <h3 className="font-bold text-gray-700 mb-2 border-l-4 border-red-500 pl-2">成因与机理</h3>
                   <ul className="text-sm text-gray-600 space-y-2">
                     <li><span className="font-bold text-gray-800">成因:</span> {activeCase.cause}</li>
                     <li><span className="font-bold text-gray-800">机理:</span> {activeCase.mechanism}</li>
                   </ul>
                 </div>

                 <div className="bg-blue-50 p-4 rounded-lg">
                   <h3 className="font-bold text-blue-800 mb-2 text-sm">灾损数据</h3>
                   <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-blue-400 text-xs">塌方长度</div>
                        <div className="font-bold">{activeCase.damageStats.length} m</div>
                      </div>
                      <div>
                        <div className="text-blue-400 text-xs">塌方体积/面积</div>
                        <div className="font-bold">{activeCase.damageStats.area} m²</div>
                      </div>
                      <div>
                        <div className="text-blue-400 text-xs">最大深度</div>
                        <div className="font-bold">{activeCase.damageStats.depth} m</div>
                      </div>
                      <div>
                        <div className="text-blue-400 text-xs">环境降雨</div>
                        <div className="font-bold">{activeCase.environment.rainfall} mm</div>
                      </div>
                   </div>
                 </div>
              </div>

              <div className="space-y-6">
                 <div>
                   <h3 className="font-bold text-gray-700 mb-2 border-l-4 border-green-500 pl-2">处置措施</h3>
                   <div className="flex flex-wrap gap-2">
                     {activeCase.measuresUsed.map((m, i) => (
                       <span key={i} className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                         {m}
                       </span>
                     ))}
                   </div>
                 </div>

                 <div>
                   <h3 className="font-bold text-gray-700 mb-2 border-l-4 border-yellow-500 pl-2">经验教训</h3>
                   <ul className="list-disc list-inside text-sm text-gray-600 space-y-1 bg-yellow-50 p-3 rounded">
                     {activeCase.lessonsLearned.map((l, i) => (
                       <li key={i}>{l}</li>
                     ))}
                   </ul>
                 </div>
                 
                 {/* Visual Placeholder */}
                 <div className="h-48 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400">
                    <span className="text-sm">[现场影像资料占位]</span>
                 </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
             请从左侧列表选择一个案例查看详情
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseLibrary;