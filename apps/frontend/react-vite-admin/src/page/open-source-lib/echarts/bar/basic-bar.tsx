import BaseChart from '@/components/echarts/base-chart';
import {option2} from './tool';
import {useMemo} from 'react';
import {useRemSize} from '@/hooks/use-rem-size';

export default function BasicBar() {
  const remSize = useRemSize();
  const options = useMemo(() => option2(remSize), [remSize]);
  return <BaseChart options={options} />;
}
