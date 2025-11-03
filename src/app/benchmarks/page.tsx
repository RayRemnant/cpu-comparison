'use client'

import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import Layout from "../../components/Layout/Layout";
import FilterPanel from "../../components/Filters/FilterPanel";
import { CompareButton } from "../../components/ui/CompareButton";
import { CPU, FilterOptions } from "../../types";
import { selectedCPUsAtom } from "../../store/atoms";
import toast from "react-hot-toast";
import { PinButton } from "../../components/ui/PinButton";
import { ButtonDropDown } from "../../components/ui/ButtonDropdown";
import { BenchmarkTabs } from "../../components/ui/BenchmarkTabs";
import { useBenchmarkData } from "../../hooks/useBenchmarkData";
import { fetchCPUs } from "../../lib/data";

const defaultFilters: FilterOptions = {
  brands: [],
  minCores: 1,
  maxCores: 128,
  minPrice: 0,
  maxPrice: 10000,
  socket: "",
  minBenchmark: 0,
};

export default function BenchmarksPage() {
  const [cpus, setCpus] = useState<CPU[]>([]);
  const [filters, setFilters] = useState<FilterOptions>(defaultFilters);
  const [selectedCPUs, setSelectedCPUs] = useAtom(selectedCPUsAtom);
  const [pinnedCPUs, setPinnedCPUs] = useState<CPU[]>([]);
  const [activeSource, setActiveSource] = useState("passmark");
  const [activeTab, setActiveTab] = useState("cpuScore");
  const [loading, setLoading] = useState(true);
  const [showPricePerformance, setShowPricePerformance] = useState(false);

  useEffect(() => {
    const loadCPUs = async () => {
      try {
        // Use API routes for fetching
        const data = await fetchCPUs();
        console.log('Fetched CPUs:', data);
        setCpus(data);
      } catch (error) {
        console.error('Failed to load CPUs:', error);
        // Fallback to empty array if fetch fails
        setCpus([]);
      } finally {
        setLoading(false);
      }
    };
    loadCPUs();
  }, []);

  const handleAddToCompare = (cpu: CPU) => {
    if (selectedCPUs.some((selected) => selected._id === cpu._id)) {
      setSelectedCPUs(
        selectedCPUs.filter((selected) => selected._id !== cpu._id),
      );
      toast.success(`Removed ${cpu.name} from comparison`);
    } else {
      setSelectedCPUs([...selectedCPUs, cpu]);
      toast.success(`Added ${cpu.name} to comparison`);
    }
  };

  const handlePinCPU = (cpu: CPU) => {
    if (pinnedCPUs.some((pinned) => pinned._id === cpu._id)) {
      setPinnedCPUs(pinnedCPUs.filter((pinned) => pinned._id !== cpu._id));
      toast.success(`Unpinned ${cpu.name}`);
    } else {
      setPinnedCPUs([...pinnedCPUs, cpu]);
      toast.success(`Pinned ${cpu.name}`);
    }
  };

  const isPinned = (cpu: CPU) =>
    pinnedCPUs.some((pinned) => pinned._id === cpu._id);

  const isSelected = (cpu: CPU) =>
    selectedCPUs.some((selected) => selected._id === cpu._id);

  const filteredCPUs = cpus.filter((cpu) => {
    if (cpu[activeSource as keyof CPU] === undefined) return false;

    // Filter out CPUs without price data when price/performance mode is enabled
    if (showPricePerformance && (!cpu.priceData || cpu.priceData.length === 0 || !cpu.priceData[0]?.price || cpu.priceData[0].price <= 0)) return false;

    if (filters.brands.length > 0 && !filters.brands.includes(cpu.brand))
      return false;
    if (cpu.cores < filters.minCores || cpu.cores > filters.maxCores)
      return false;

    // Update price filtering to use priceData
    const currentPrice = cpu.priceData?.[0]?.price || 0;
    if (currentPrice < filters.minPrice || currentPrice > filters.maxPrice)
      return false;

    if (filters.socket && cpu.socket !== filters.socket) return false;
    return true;
  });

  const { sortedCPUs, maxValue, getValue } = useBenchmarkData(
    filteredCPUs,
    activeSource,
    activeTab,
    pinnedCPUs,
    showPricePerformance
  );

  const getBarColor = (brand: CPU["brand"]) => {
    switch (brand) {
      case "Intel":
        return "bg-[#0068B5]";
      case "AMD":
        return "bg-[#9d141c]";
      case "Apple":
        return "bg-[#A2AAAD]";
      default:
        return "bg-gray-600";
    }
  };

  const formatValue = (value: number, cpu: CPU) => {
    if (showPricePerformance) {
      return `${value.toFixed(2)} pts/$`;
    }
    return value.toLocaleString();
  };

  if (loading) {
    return (
      <Layout>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading CPU data...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-xl font-semibold text-gray-900">
              CPU Performance Benchmarks
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Compare performance across different processors
            </p>
          </div>

          <div className="mb-8 p-6">
            <FilterPanel
              filters={filters}
              onFilterChange={setFilters}
              onReset={() => setFilters(defaultFilters)}
              orientation="horizontal"
            />
          </div>

          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <BenchmarkTabs
              activeSource={activeSource}
              activeTab={activeTab}
              onSourceChange={setActiveSource}
              onTabChange={setActiveTab}
            />

            <div className="flex items-center space-x-3">
              <span className={`text-sm font-medium ${showPricePerformance ? 'text-gray-500' : 'text-gray-900'}`}>
                Performance
              </span>
              <button
                onClick={() => setShowPricePerformance(!showPricePerformance)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${showPricePerformance ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showPricePerformance ? 'translate-x-6' : 'translate-x-1'
                    }`}
                />
              </button>
              <span className={`text-sm font-medium ${showPricePerformance ? 'text-gray-900' : 'text-gray-500'}`}>
                Price/Performance
              </span>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-4">
              {sortedCPUs.map((cpu) => {
                const value = getValue(cpu);
                const percentage = (value / maxValue) * 100;

                return (
                  <div className="flex justify-between gap-2" key={cpu._id}>
                    <div className="relative h-10 w-full overflow-hidden rounded-lg bg-gray-100">
                      <div
                        className={`h-full ${getBarColor(cpu.brand)} inline-block transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      >
                        <div className="flex h-full items-center space-x-2 px-3">
                          <span
                            className="text-shadow-outline text-nowrap font-medium text-white"
                            title={showPricePerformance ? (() => {
                              const price = cpu.priceData?.[0]?.price || cpu.price || 0;
                              const rawValue = getValue(cpu) * price;
                              return `Performance: ${rawValue.toLocaleString()} | Price: $${price}`;
                            })() : ''}
                          >
                            {cpu.brand} {cpu.name} - {percentage.toFixed(1)}%
                            {/* {showPricePerformance && (
                              <span className="ml-2 text-xs opacity-90">
                                ({formatValue(value, cpu)})
                              </span>
                            )} */}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CompareButton
                        cpu={cpu}
                        onCompare={handleAddToCompare}
                        isSelected={isSelected(cpu)}
                      />
                      <PinButton
                        cpu={cpu}
                        onPin={handlePinCPU}
                        isPinned={isPinned(cpu)}
                      />
                      <ButtonDropDown
                        priceData={cpu.priceData}
                        tld={"it"}
                        asins={cpu.asins}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}