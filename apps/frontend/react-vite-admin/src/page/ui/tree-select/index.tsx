import {useRemSize} from '@/hooks/use-rem-size';
import {ReactTree} from '@/components/react-tree';
import {getMock} from '@/mock';
import {InputPopover} from '@badnpm/ui';
import {useQuery} from '@tanstack/react-query';

export default function UITreeSelect() {
  const remSize = useRemSize();
  const {data} = useQuery({queryKey: ['address'], retry: 0, queryFn: async () => (await getMock()).address.getTree()});

  return (
    <div>
      {/* 下拉树高度为 18.75rem，数字 API 接收实际像素。 */}
      <InputPopover className="w-120" renderContent={() => <ReactTree data={data ?? []} height={18.75 * remSize} />} />
    </div>
  );
}
