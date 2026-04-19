"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Cpu, ChevronLeft, ChevronRight } from "lucide-react"

const aiSolutions = [
  {
    id: 1,
    title: "Sistema de Refrigeracao com IA \"Areia\" para Datacenter",
    description: "IA controla sistemas de resfriamento evaporativo e armazenamento termico, utilizando materiais como areia ou fluidos para armazenar frio fora do horario de pico. Reduz drasticamente consumo de energia com estrategia de Free Cooling inteligente.",
    image: "/images/ai-datacenter-cooling.jpg",
    gradient: "from-blue-600/80 via-cyan-600/60 to-transparent",
  },
  {
    id: 2,
    title: "Sistema de Refrigeracao com IA para Laboratorio e Saude",
    description: "IA gerencia racks de compressores para manter temperaturas criogenicas entre -30C e -80C. Otimiza eficiencia energetica (COP) e garante integridade de amostras e medicamentos sensiveis.",
    image: "/images/ai-lab-refrigeration.jpg",
    gradient: "from-purple-600/80 via-blue-600/60 to-transparent",
  },
  {
    id: 3,
    title: "Sistema de Refrigeracao com IA para Camara de Vacinas",
    description: "Controle preditivo com IoT e IA mantem temperatura entre 2C e 8C com extrema precisao. Sistema antecipa falhas e ativa redundancia automaticamente para proteger a cadeia do frio.",
    image: "/images/ai-vaccine-storage.jpg",
    gradient: "from-emerald-600/80 via-cyan-600/60 to-transparent",
  },
]

export function MonitoringCard() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  // Auto rotation
  useEffect(() => {
    if (isHovered) return
    
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % aiSolutions.length)
    }, 5000)
    
    return () => clearInterval(interval)
  }, [isHovered])

  // Fade in on mount
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100)
    return () => clearTimeout(timer)
  }, [])

  const goToPrevious = () => {
    setActiveIndex((prev) => (prev - 1 + aiSolutions.length) % aiSolutions.length)
  }

  const goToNext = () => {
    setActiveIndex((prev) => (prev + 1) % aiSolutions.length)
  }

  return (
    <div 
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#050D1F]/90 backdrop-blur-xl shadow-2xl transition-all duration-700 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header */}
      <div className="relative z-20 p-4 pb-2 flex items-center gap-2">
        <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30">
          <Cpu className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">Solucoes com IA</h3>
          <p className="text-xs text-cyan-300/70">Sistemas inteligentes de refrigeracao</p>
        </div>
      </div>

      {/* Cards Grid/Carousel */}
      <div className="relative p-4 pt-2">
        {/* Desktop: Grid 3 columns */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-4">
          {aiSolutions.map((solution, index) => (
            <div
              key={solution.id}
              className={`group relative overflow-hidden rounded-2xl cursor-pointer transition-all duration-500 ${
                index === activeIndex ? "ring-2 ring-cyan-400/50 shadow-lg shadow-cyan-500/20" : ""
              }`}
              style={{ animationDelay: `${index * 150}ms` }}
              onClick={() => setActiveIndex(index)}
            >
              {/* Background Image */}
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={solution.image}
                  alt={solution.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                {/* Overlay gradient */}
                <div className={`absolute inset-0 bg-gradient-to-t ${solution.gradient}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050D1F] via-[#050D1F]/60 to-transparent" />
                
                {/* Glassmorphism effect on hover */}
                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px]" />
                
                {/* Glow effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 bg-cyan-500/10 blur-xl" />
                </div>
              </div>

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h4 className="text-sm font-bold text-white mb-1 leading-tight line-clamp-2 group-hover:text-cyan-300 transition-colors duration-300">
                  {solution.title}
                </h4>
                <p className="text-xs text-slate-300/80 line-clamp-2 leading-relaxed">
                  {solution.description}
                </p>
              </div>

              {/* Active indicator */}
              {index === activeIndex && (
                <div className="absolute top-3 right-3">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Mobile: Single card carousel */}
        <div className="lg:hidden relative">
          <div className="relative overflow-hidden rounded-2xl">
            {aiSolutions.map((solution, index) => (
              <div
                key={solution.id}
                className={`transition-all duration-500 ${
                  index === activeIndex 
                    ? "opacity-100 translate-x-0" 
                    : "opacity-0 absolute inset-0 translate-x-full"
                }`}
              >
                {/* Background Image */}
                <div className="relative h-56 overflow-hidden rounded-2xl">
                  <Image
                    src={solution.image}
                    alt={solution.title}
                    fill
                    className="object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${solution.gradient}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050D1F] via-[#050D1F]/70 to-transparent" />
                </div>

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h4 className="text-base font-bold text-white mb-2 leading-tight">
                    {solution.title}
                  </h4>
                  <p className="text-sm text-slate-300/90 leading-relaxed">
                    {solution.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile navigation arrows */}
          <button
            onClick={goToPrevious}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 text-white hover:bg-cyan-500/30 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 text-white hover:bg-cyan-500/30 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Indicators */}
        <div className="flex justify-center gap-2 mt-4">
          {aiSolutions.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === activeIndex 
                  ? "w-6 bg-cyan-400" 
                  : "w-1.5 bg-slate-600 hover:bg-slate-500"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Ambient glow effect */}
      <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -top-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
    </div>
  )
}
