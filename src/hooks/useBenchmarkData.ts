import { useMemo } from 'react';
import { CPU } from '../types';

export const useBenchmarkData = (
  cpus: CPU[],
  activeSource: string,
  activeTab: string,
  pinnedCPUs: CPU[],
  showPricePerformance: boolean = false
) => {
  const getValue = (cpu: CPU): number => {
    const sourceData = cpu[activeSource as keyof CPU];
    let performanceValue = 0;
    
    if (typeof sourceData === 'object' && sourceData !== null && !Array.isArray(sourceData)) {
      performanceValue = (sourceData as any)[activeTab] || 0;
    }
    
    if (showPricePerformance) {
      // Get price from priceData or fallback to legacy price field
      const price = cpu.priceData?.[0]?.price || cpu.price || 0;
      if (price > 0) {
        // Return performance per dollar (higher is better)
        return performanceValue / price;
      }
      return 0;
    }
    
    return performanceValue;
  };

  const sortedCPUs = useMemo(() => {
    const filtered = cpus.filter(cpu => cpu[activeSource as keyof CPU] !== undefined);
    const unpinned = filtered.filter(cpu => !pinnedCPUs.some(p => p._id === cpu._id));
    
    return [
      ...pinnedCPUs,
      ...unpinned
    ].sort((a, b) => getValue(b) - getValue(a));
  }, [cpus, activeSource, activeTab, pinnedCPUs, showPricePerformance]);

  const maxValue = useMemo(() => {
    const values = sortedCPUs.map(getValue);
    return Math.max(...values, 1); // Avoid division by zero
  }, [sortedCPUs, getValue]);

  return {
    sortedCPUs,
    maxValue,
    getValue
  };
};