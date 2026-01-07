import React from 'react';
import { INDICATORS } from '../constants';

const IndicatorSection: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2 border-gray-300">
        路基强度与技术状况指标
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {INDICATORS.map((ind, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border border-gray-100">
            <div className="p-5">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-bold text-primary">{ind.name}</h3>
                {ind.symbol && (
                  <span className="bg-blue-100 text-primary text-xs font-bold px-2 py-1 rounded">
                    {ind.symbol}
                  </span>
                )}
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <p><span className="font-semibold text-gray-800">定义:</span> {ind.description}</p>
                <p><span className="font-semibold text-gray-800">方法:</span> {ind.method}</p>
                <p><span className="font-semibold text-gray-800">标准:</span> {ind.standard}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-right text-gray-400">
                Category: {ind.category}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IndicatorSection;