import React, { useState } from 'react';
import { HISTORICAL_CASES } from '../constants';
import { HistoricalCase } from '../types';

const HistoryLibrary: React.FC = () => {
  const [cases, setCases] = useState<HistoricalCase[]>(HISTORICAL_CASES);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingStatus, setTrainingStatus] = useState<string>('');

  const handleTrainModel = () => {
    setIsTraining(true);
    setTrainingStatus('初始化模型参数 (Random Forest + XGBoost)...');
    
    // Simulate multi-step training process based on "预测.txt"
    setTimeout(() => {
        setTrainingStatus('加载时序特征 (TD Transformer Embedding)...');
    }, 1000);

    setTimeout(() => {
        setTrainingStatus('执行集成模型训练 (Ensemble Training)...');
    }, 2500);

    setTimeout(() => {
        setTrainingStatus('模型验证完成. Accuracy: 96.5%');
        setIsTraining(false);
    }, 4000);
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6">
      {/* Header & Actions */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-gray-800">历史灾毁案例库 (Historical Data)</h2>
           <p className="text-sm text-gray-500 mt-1">用于训练高精度AI预测模型 (RF + XGB + Transformer)</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
            <button className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">
                + 导入CSV数据
            </button>
            <button 
                onClick={handleTrainModel}
                disabled={isTraining}
                className={`px-6 py-2 rounded-lg text-white font-bold text-sm transition-all ${isTraining ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 shadow-lg'}`}
            >
                {isTraining ? '训练中...' : '启动模型训练'}
            </button>
        </div>
      </div>

      {/* Training Status Console */}
      {trainingStatus && (
          <div className="bg-gray-900 text-green-400 font-mono text-xs p-4 rounded-xl border border-gray-700 shadow-inner">
              <p className="mb-1">&gt; System initialized.</p>
              {isTraining && (
                 <>
                  <p className="mb-1">&gt; Loading STATIC_COLS: [road_level, subgrade_type, rock_type, ...]</p>
                  <p className="mb-1">&gt; Loading TEMPORAL_COLS: [rainfall_1..7, groundwater_1..7]</p>
                 </>
              )}
              <p className="animate-pulse">&gt; {trainingStatus}</p>
          </div>
      )}

      {/* Data Table */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-100 bg-gray-50">
            <h3 className="font-bold text-gray-700 text-sm">已入库案例 ({cases.length})</h3>
        </div>
        <div className="flex-1 overflow-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50 sticky top-0">
                    <tr>
                        <th className="px-6 py-3">ID</th>
                        <th className="px-6 py-3">岩土类型</th>
                        <th className="px-6 py-3">路基类型</th>
                        <th className="px-6 py-3 text-right">7日降雨(mm)</th>
                        <th className="px-6 py-3 text-right">地下水位(m)</th>
                        <th className="px-6 py-3">实际灾害类型</th>
                        <th className="px-6 py-3">处置成功率</th>
                    </tr>
                </thead>
                <tbody>
                    {cases.map((c) => (
                        <tr key={c.id} className="bg-white border-b hover:bg-gray-50">
                            <td className="px-6 py-4 font-mono text-gray-500">{c.id}</td>
                            <td className="px-6 py-4 font-medium text-gray-900">
                                {c.rockType === 'granite' ? '花岗岩残积土' : 
                                 c.rockType === 'clay' ? '黏性土' : 
                                 c.rockType === 'soft_rock' ? '红层软岩' : '砂土'}
                            </td>
                            <td className="px-6 py-4">
                                {c.subgradeType === 'fill' ? '填方' : c.subgradeType === 'cut' ? '挖方' : '半填半挖'}
                            </td>
                            <td className="px-6 py-4 text-right font-mono text-blue-600">{c.avgRainfall7Day}</td>
                            <td className="px-6 py-4 text-right font-mono">{c.avgGroundwater7Day}</td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded text-xs text-white ${c.actualDisasterType.includes('Destroyed') ? 'bg-red-500' : c.actualDisasterType.includes('Severe') ? 'bg-orange-500' : 'bg-yellow-500'}`}>
                                    {c.actualDisasterType.split(' ')[0]}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div className="bg-green-600 h-2.5 rounded-full" style={{ width: `${c.successRate * 100}%` }}></div>
                                </div>
                                <span className="text-xs text-gray-500 mt-1 block">{(c.successRate * 100).toFixed(0)}%</span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default HistoryLibrary;