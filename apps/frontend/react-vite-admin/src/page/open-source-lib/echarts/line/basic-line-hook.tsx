import {useEffect} from 'react';
import {useQuery} from '@tanstack/react-query';
import {options1} from './tool';
import useEcharts from '@/hooks/use-echarts';
import type {EChartsOption} from 'echarts';
import {time} from '@workspace/utils';
import {useRemSize} from '@/hooks/use-rem-size';

const getData = () => {
  const result = {
    x: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    y: [150, 230, 224, 218, 135, 147, 260],
  };
  return time.sleep<{x: string[]; y: number[]}>(result);
};

export default function BasicLineHook() {
  const remSize = useRemSize();
  const {isFetching, data, isSuccess} = useQuery({queryKey: ['line1'], queryFn: getData});
  const {chartRef, setOptions, showLoading, hideLoading} = useEcharts();

  useEffect(() => {
    // todo
    // isFetching ? showLoading() : hideLoading();
    if (isFetching) {
      showLoading();
    } else {
      hideLoading();
    }
  }, [isFetching]);

  useEffect(() => {
    if (isSuccess) {
      const baseOptions = options1(remSize);
      const options: EChartsOption = {
        ...baseOptions,
        xAxis: {...baseOptions.xAxis, data: data?.x},
        series: [{...(baseOptions.series as any)[0], data: data?.y}],
      };
      setOptions(options);
    }
  }, [isSuccess, remSize]);

  return <div className="border" ref={chartRef}></div>;
}
