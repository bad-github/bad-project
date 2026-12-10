import {useMemo} from 'react';
import {useQuery} from '@tanstack/react-query';
import type {EChartsOption} from 'echarts';
import BaseChart from '@/components/echarts/base-chart';
import {markLineOption, options1} from './tool';
import {time} from '@workspace/utils';
import {useRemSize} from '@/hooks/use-rem-size';

const getData = () => {
  const result = {
    x: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    y: [150, 230, 224, 218, 135, 147, 260],
  };
  return time.sleep<{x: string[]; y: number[]}>(result);
};

export default function BasicLineCpn() {
  const remSize = useRemSize();
  const {isFetching, data, isSuccess} = useQuery({queryKey: ['line1'], queryFn: getData});

  const options = useMemo<EChartsOption>(() => {
    const baseOptions = options1(remSize);
    if (isSuccess) {
      return {
        ...baseOptions,
        xAxis: {
          type: 'category',
          data: data?.x,
          axisLabel: {fontSize: 0.75 * remSize, margin: 0.5 * remSize},
          axisTick: {length: 0.3125 * remSize},
        },
        series: [{...(baseOptions.series as any)[0], data: data?.y}, markLineOption(remSize)],
      };
    }
    return baseOptions;
  }, [isSuccess, data, remSize]);
  return <BaseChart loading={isFetching} options={options} />;
}
