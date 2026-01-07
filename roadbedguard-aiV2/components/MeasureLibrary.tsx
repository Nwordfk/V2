import React, { useState } from 'react';
import { REINFORCEMENT_MEASURES } from '../constants';

const MeasureLibrary: React.FC = () => {
  const [filter, setFilter] = useState('');

  const filteredMeasures = REINFORCEMENT_MEASURES.filter(m => 
    m.name.includes(filter) || 
    m.suitability.some(s => s.includes(filter)) ||
    m.bestFor.some(b => b.includes(filter))
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b pb-4 border-gray-200">
        <div>
           <h2 className="text-2xl font-bold text-gray-800">
             路基加固措施图谱 (Measures Catalog)
           </h2>
           <p className="text-sm text-gray-500 mt-1">
             包含典型加固技术、适用病害、成本估算及技术经济指标
           </p>
        </div>
        <div className="relative">
          <input 
            type="text"
            placeholder="搜索措施或病害..."
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-2.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMeasures.map((measure) => (
          <div key={measure.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col">
            <div className="bg-gradient-to-r from-gray-50 to-white p-4 border-b border-gray-100 flex justify-between items-start">
              <h3 className="text-lg font-bold text-gray-800">{measure.name}</h3>
              <span className="text-xs font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded">
                ID: {measure.id.toUpperCase()}
              </span>
            </div>
            
            <div className="p-5 flex-1 space-y-4">
              {/* Description */}
              <p className="text-sm text-gray-600 leading-relaxed">
                {measure.description}
              </p>

              {/* Badges */}
              <div className="space-y-2">
                <div className="flex items-start">
                  <span className="text-xs font-bold text-gray-500 w-16 mt-0.5">最佳适用:</span>
                  <div className="flex flex-wrap gap-1 flex-1">
                    {measure.bestFor.map((d, i) => (
                      <span key={i} className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200">
                        ★ {d}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-start">
                  <span className="text-xs font-bold text-gray-500 w-16 mt-0.5">适用范围:</span>
                  <div className="flex flex-wrap gap-1 flex-1">
                    {measure.suitability.map((s, i) => (
                      <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                <div className="text-center p-2 bg-gray-50 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">单位成本 (估)</div>
                  <div className="font-bold text-primary">¥{measure.unitCostCNY}<span className="text-xs font-normal text-gray-400"> /m²</span></div>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">综合难度</div>
                  <div className="flex justify-center space-x-0.5">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < measure.difficultyIndex / 2 ? 'bg-orange-400' : 'bg-gray-200'}`}></div>
                    ))}
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">{measure.difficultyIndex}/10</div>
                </div>
              </div>
            </div>

            {/* Footer Metrics */}
            <div className="bg-gray-50 px-5 py-3 text-xs flex justify-between border-t border-gray-100">
               <span className="flex items-center" title="Cost Index (Lower is better)">
                  <span className="mr-1">💰</span> 成本指数: <b>{measure.costIndex}</b>
               </span>
               <span className="flex items-center" title="Time Index (Lower is faster)">
                  <span className="mr-1">⏱️</span> 耗时指数: <b>{measure.timeIndex}</b>
               </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MeasureLibrary;