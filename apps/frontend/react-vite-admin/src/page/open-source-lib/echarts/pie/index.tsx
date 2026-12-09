import BasicPie from './basic-pie';
import PieLine from './pie-line';

export default function PieChart() {
  return (
    <div className="grid auto-rows-[18.75rem] grid-cols-[repeat(auto-fit,minmax(min(100%,25rem),1fr))] gap-2 overflow-auto">
      <BasicPie />
      <PieLine />
    </div>
  );
}
