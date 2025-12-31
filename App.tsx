import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import MedicineCard from './components/MedicineCard';
import AddMedicineModal from './components/AddMedicineModal';
import { Medicine, Order, UnitType } from './types';
import { INITIAL_MEDICINES, MOCK_PENDING_ORDERS } from './constants';
import { Plus, Bell, Truck, CheckCircle2, AlertCircle, ShoppingCart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getHealthAdvice } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [orders, setOrders] = useState<Order[]>(MOCK_PENDING_ORDERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showNotification, setShowNotification] = useState(true);
  const [aiTip, setAiTip] = useState<string>('');

  // Mock checking inventory every load to see if orders need to be triggered
  useEffect(() => {
    // Simple logic: if any medicine is below threshold and no pending order exists, trigger one
    const lowStockMeds = medicines.filter(m => {
       const daysLeft = m.totalStock / m.dosagePerDay;
       return daysLeft <= m.thresholdDays;
    });

    // In a real app, this would call an API
    if (lowStockMeds.length > 0 && orders.length === 0) {
        // Just a simulation effect
    }
  }, [medicines, orders]);

  // Fetch a random AI tip on load
  useEffect(() => {
    const fetchTip = async () => {
      const tip = await getHealthAdvice('二甲双胍', 'Type 2 Diabetes');
      setAiTip(tip);
    }
    fetchTip();
  }, []);

  const handleAddMedicine = (newMedicine: Medicine) => {
    setMedicines([...medicines, newMedicine]);
  };

  const handleRefill = (id: string) => {
    // Simulate immediate local refill or order creation
    const med = medicines.find(m => m.id === id);
    if (!med) return;

    const newOrder: Order = {
      id: `o${Date.now()}`,
      medicineId: med.id,
      medicineName: med.name,
      status: 'pending_confirmation',
      quantity: 1,
      expectedDeliveryDate: '2024-05-30', // Mock
      createdAt: new Date().toISOString()
    };
    setOrders([...orders, newOrder]);
    setShowNotification(true);
  };

  const handleConfirmOrder = (orderId: string) => {
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'processing' } : o));
  };

  const handleCancelOrder = (orderId: string) => {
      setOrders(orders.filter(o => o.id !== orderId));
  };

  // --- RENDER HELPERS ---

  const renderDashboard = () => {
    const urgentMeds = medicines.filter(m => (m.totalStock / m.dosagePerDay) <= m.thresholdDays);
    const chartData = medicines.map(m => ({
      name: m.name.length > 6 ? m.name.substring(0, 6) + '...' : m.name, // Truncate for chart
      fullName: m.name,
      days: Math.floor(m.totalStock / m.dosagePerDay),
      isLow: Math.floor(m.totalStock / m.dosagePerDay) <= m.thresholdDays
    }));

    return (
      <div className="space-y-8 animate-fade-in">
        {/* Header Stats */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">早安, 张先生</h1>
            <p className="text-slate-500">所有设备运行正常，今日库存检查已完成。</p>
          </div>
          <button 
             onClick={() => setIsModalOpen(true)}
             className="mt-4 md:mt-0 bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-teal-500/30 flex items-center font-medium transition-all transform hover:scale-105"
          >
            <Plus className="w-5 h-5 mr-2" />
            录入新药
          </button>
        </div>

        {/* AI Health Tip */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10">
                <div className="flex items-center space-x-2 mb-2">
                    <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">AI 健康贴士</span>
                </div>
                <p className="font-medium text-lg leading-relaxed opacity-95">
                    "{aiTip || '正在获取您的个性化健康建议...'}"
                </p>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
        </div>

        {/* Notification Banner for Auto-Order */}
        {orders.filter(o => o.status === 'pending_confirmation').length > 0 && showNotification && (
          <div className="bg-white border-l-4 border-amber-500 rounded-lg shadow-md p-4 flex flex-col md:flex-row md:items-center justify-between">
            <div className="flex items-start mb-3 md:mb-0">
               <div className="bg-amber-100 p-2 rounded-full mr-3 text-amber-600">
                  <Bell className="w-5 h-5" />
               </div>
               <div>
                 <h3 className="font-bold text-slate-800">即将自动续订药品</h3>
                 <p className="text-sm text-slate-600">检测到库存不足，系统将在 <span className="font-bold text-amber-600">24小时后</span> 自动下单。</p>
               </div>
            </div>
            <div className="flex space-x-3">
              {orders.filter(o => o.status === 'pending_confirmation').map(order => (
                <div key={order.id} className="flex space-x-2">
                    <button 
                        onClick={() => handleCancelOrder(order.id)}
                        className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50"
                    >
                        取消/修改
                    </button>
                    <button 
                        onClick={() => handleConfirmOrder(order.id)}
                        className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700"
                    >
                        立即下单
                    </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Inventory Status & Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Urgent Items */}
          <div className="lg:col-span-2 space-y-4">
             <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-800 flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2 text-teal-600" />
                    需关注药品 ({urgentMeds.length})
                </h2>
                <span className="text-xs text-teal-600 cursor-pointer hover:underline" onClick={() => setActiveTab('inventory')}>查看全部 &rarr;</span>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {urgentMeds.length > 0 ? urgentMeds.map(med => (
                 <MedicineCard key={med.id} medicine={med} onRefill={handleRefill} />
               )) : (
                 <div className="col-span-2 py-8 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
                    <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-teal-200" />
                    <p>库存充足，暂无急需补充的药品</p>
                 </div>
               )}
             </div>

             {/* Recent Orders List */}
             <div className="mt-8 pt-6 border-t border-slate-200">
                 <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <Truck className="w-5 h-5 mr-2 text-teal-600" />
                    物流与订单
                 </h2>
                 <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                    {orders.length === 0 ? (
                         <div className="p-6 text-center text-slate-400 text-sm">暂无进行中的订单</div>
                    ) : (
                        orders.map((order, idx) => (
                            <div key={order.id} className={`p-4 flex items-center justify-between ${idx !== orders.length -1 ? 'border-b border-slate-100' : ''}`}>
                                <div>
                                    <div className="flex items-center space-x-2">
                                        <span className={`w-2 h-2 rounded-full ${order.status === 'pending_confirmation' ? 'bg-amber-400' : 'bg-green-500'}`}></span>
                                        <h4 className="font-medium text-slate-800">{order.medicineName}</h4>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">预计送达: {order.expectedDeliveryDate}</p>
                                </div>
                                <div className="text-right">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        order.status === 'pending_confirmation' 
                                        ? 'bg-amber-100 text-amber-700' 
                                        : 'bg-blue-100 text-blue-700'
                                    }`}>
                                        {order.status === 'pending_confirmation' ? '待确认' : '配送中'}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                 </div>
             </div>
          </div>

          {/* Stock Projection Chart */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col h-fit lg:h-auto">
             <h3 className="text-slate-800 font-bold mb-6">库存消耗预测 (天)</h3>
             <div className="w-full h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                        <XAxis type="number" hide />
                        <YAxis 
                          dataKey="name" 
                          type="category" 
                          width={100} 
                          tick={{fontSize: 12, fill: '#64748b'}} 
                          interval={0}
                        />
                        <Tooltip 
                            cursor={{fill: '#f1f5f9'}}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            formatter={(value: number, name: string, props: any) => [
                                `${value} 天`, 
                                props.payload.fullName
                            ]}
                        />
                        <Bar dataKey="days" radius={[0, 4, 4, 0]} barSize={24}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.isLow ? '#f59e0b' : '#0d9488'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
             </div>
             <p className="text-xs text-slate-400 mt-4 text-center">系统基于您的日均用量自动推演</p>
          </div>
        </div>
      </div>
    );
  };

  const renderInventory = () => (
    <div className="animate-fade-in">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-slate-800">虚拟药箱</h1>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium"
            >
                <Plus className="w-4 h-4 mr-1" /> 添加药品
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {medicines.map(med => (
                <MedicineCard key={med.id} medicine={med} onRefill={handleRefill} />
            ))}
        </div>
    </div>
  );

  const renderFamily = () => (
    <div className="animate-fade-in max-w-2xl mx-auto">
        <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-800">亲情代购模式</h1>
            <p className="text-slate-500 mt-2">远程管理家人的用药安全与库存</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-6">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <span className="font-bold text-slate-700">已绑定账号</span>
                <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full">主账号</span>
            </div>
            <div className="p-6 flex items-center space-x-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-lg">
                    李
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-slate-800">李阿姨 (老伴)</h3>
                    <p className="text-xs text-slate-500">库存状态: <span className="text-amber-500">1种药品缺货</span></p>
                </div>
                <button className="px-4 py-2 border border-teal-600 text-teal-600 rounded-lg text-sm hover:bg-teal-50">
                    切换视图
                </button>
            </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                <Plus className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-slate-800 mb-1">绑定新成员</h3>
            <p className="text-sm text-slate-500 mb-4">通过手机号邀请家人加入药续达</p>
            <button className="text-teal-600 font-medium hover:underline text-sm">生成邀请码</button>
        </div>
    </div>
  );

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'inventory' && renderInventory()}
      {activeTab === 'family' && renderFamily()}
      {/* Placeholders for other tabs */}
      {activeTab === 'health' && <div className="text-center py-20 text-slate-400">健康趋势分析图表开发中...</div>}
      {activeTab === 'settings' && <div className="text-center py-20 text-slate-400">账户设置与支付管理开发中...</div>}

      <AddMedicineModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={handleAddMedicine} 
      />
    </Layout>
  );
};

export default App;