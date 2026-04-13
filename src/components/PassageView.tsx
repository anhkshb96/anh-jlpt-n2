import { PassageParagraph, PassageType } from '../types/reading';

interface PassageViewProps {
  paragraphs: PassageParagraph[];
  title: string;
  type: PassageType;
}

const typeLabels: Record<PassageType, string> = {
  short: '短文読解',
  medium: '中文読解',
  long: '長文読解',
  integrated: '統合理解',
  'info-search': '情報検索',
};

const typeBadgeColors: Record<PassageType, string> = {
  short: 'bg-blue-100 text-blue-800',
  medium: 'bg-green-100 text-green-800',
  long: 'bg-purple-100 text-purple-800',
  integrated: 'bg-orange-100 text-orange-800',
  'info-search': 'bg-teal-100 text-teal-800',
};

export default function PassageView({ paragraphs, title, type }: PassageViewProps) {
  return (
    <div className="card mb-4">
      {/* Type badge */}
      <div className="flex items-center gap-2 mb-2">
        <span className={`badge ${typeBadgeColors[type]}`}>{typeLabels[type]}</span>
      </div>

      {/* Title */}
      <h2 className="text-base font-bold text-gray-800 mb-4 leading-snug">{title}</h2>

      {/* Passage paragraphs */}
      <div className="space-y-4">
        {paragraphs.map((para) => (
          <p
            key={para.id}
            className="passage-text text-gray-800"
            style={{ textIndent: '1em' }}
          >
            {para.text}
          </p>
        ))}
      </div>
    </div>
  );
}
