import {useMemo} from 'react';
import type {EChartsOption} from 'echarts';
import BaseChart from '@/components/echarts/base-chart';
import {getData3, data3, options3} from './tool';
import {useRemSize} from '@/hooks/use-rem-size';

export default function StackedLine() {
  const remSize = useRemSize();
  const data = useMemo<EChartsOption>(() => {
    const baseOptions = options3(remSize);
    const {source} = getData3(data3);
    const result = {...baseOptions, dataset: {dimensions: (baseOptions.dataset as any).dimensions, source}};
    return result;
  }, [data3, remSize]);

  return <BaseChart options={data} />;
}
