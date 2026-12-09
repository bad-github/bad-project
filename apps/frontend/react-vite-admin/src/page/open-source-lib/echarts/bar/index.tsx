import BasicBar from './basic-bar';
import DynamicLabel from './dynamic-label';
import MultipleBar from './multiple-bar';

export default function BarChart() {
  return (
    <div className="grid auto-rows-[18.75rem] grid-cols-[repeat(auto-fit,minmax(min(100%,25rem),1fr))] gap-2 overflow-auto">
      <BasicBar />
      <DynamicLabel />
      <MultipleBar />
    </div>
  );
}
