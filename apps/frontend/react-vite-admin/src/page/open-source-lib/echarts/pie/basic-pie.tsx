import {useMemo} from 'react';
import BaseChart from '@/components/echarts/base-chart';
import {options1} from './tool';
import {useRemSize} from '@/hooks/use-rem-size';

export default function BasicPie() {
  const remSize = useRemSize();
  const options = useMemo(() => {
    return options1(remSize);
  }, [remSize]);

  return <BaseChart options={options} />;
}
