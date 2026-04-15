import { Header } from "@/components/dashboard/header"
import { ThermalCard } from "@/components/dashboard/thermal-card"
import { CompressorCard } from "@/components/dashboard/compressor-card"
import { MonitoringCard } from "@/components/dashboard/monitoring-card"
import { EnergyChart } from "@/components/dashboard/energy-chart"
import { KPISidebar } from "@/components/dashboard/kpi-sidebar"
import { TunnelCard } from "@/components/dashboard/tunnel-card"
import { HistoryCard } from "@/components/dashboard/history-card"

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-neuro stars-bg">
      <Header />
      
      <main className="container mx-auto px-4 md:px-6 py-6">
        {/* Desktop Layout */}
        <div className="hidden lg:grid lg:grid-cols-4 gap-6">
          {/* Main Content - 3 columns */}
          <div className="lg:col-span-3 space-y-6">
            {/* Top Cards Grid */}
            <div className="grid grid-cols-2 gap-6">
              <ThermalCard />
              <CompressorCard />
            </div>
            
            {/* Second Row */}
            <div className="grid grid-cols-2 gap-6">
              <TunnelCard />
              <MonitoringCard />
            </div>
            
            {/* Energy Chart */}
            <EnergyChart />

            {/* History */}
            <HistoryCard />
          </div>
          
          {/* Sidebar KPIs - 1 column */}
          <div className="lg:col-span-1">
            <KPISidebar />
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="lg:hidden space-y-6">
          {/* KPIs Summary Mobile */}
          <div className="grid grid-cols-3 gap-3">
            <div className="card-glass rounded-xl p-3 text-center border border-blue-500/30">
              <p className="text-xs text-blue-300 mb-1">Consumo</p>
              <p className="text-xl font-bold text-blue-400 font-mono">325 <span className="text-xs">kWh</span></p>
            </div>
            <div className="card-glass rounded-xl p-3 text-center border border-cyan-500/30">
              <p className="text-xs text-cyan-300 mb-1">Temp</p>
              <p className="text-xl font-bold text-cyan-400 font-mono">-32°C</p>
            </div>
            <div className="card-glass rounded-xl p-3 text-center border border-green-500/30">
              <p className="text-xs text-green-300 mb-1">Eficiência</p>
              <p className="text-xl font-bold text-green-400 font-mono">88%</p>
            </div>
          </div>

          {/* Cards Stacked */}
          <ThermalCard />
          <CompressorCard />
          <TunnelCard />
          <MonitoringCard />
          <EnergyChart />
          <HistoryCard />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-blue-500/20 py-4 mt-8">
        <p className="text-center text-sm text-slate-500">
          Neuro Frigo Carga - Sistema de Cálculo Térmico e Monitoramento
        </p>
      </footer>
    </div>
  )
}
