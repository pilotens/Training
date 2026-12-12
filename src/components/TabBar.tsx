import { IconHistory, IconMore, IconProgress, IconTrain } from './Icons';

const TABS = [
  { key: 'trana', href: '#/', label: 'Träna', Icon: IconTrain },
  { key: 'historik', href: '#/historik', label: 'Historik', Icon: IconHistory },
  { key: 'utveckling', href: '#/utveckling', label: 'Utveckling', Icon: IconProgress },
  { key: 'mer', href: '#/mer', label: 'Mer', Icon: IconMore },
];

export function TabBar({ active }: { active: string }) {
  return (
    <nav class="tabbar">
      {TABS.map(({ key, href, label, Icon }) => (
        <a key={key} href={href} class={active === key ? 'on' : ''}>
          <Icon />
          {label}
        </a>
      ))}
    </nav>
  );
}
