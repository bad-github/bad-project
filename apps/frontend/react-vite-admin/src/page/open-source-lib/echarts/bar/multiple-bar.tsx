import {useEffect} from 'react';
import useEcharts from '@/hooks/use-echarts';
import {option3} from './tool';
import {useRemSize} from '@/hooks/use-rem-size';

export default function MultipleBar() {
  const {chartRef, setOptions} = useEcharts();
  const remSize = useRemSize();

  useEffect(() => {
    setOptions(option3(remSize));
  }, [remSize]);

  return <div className="border" ref={chartRef}></div>;
}
