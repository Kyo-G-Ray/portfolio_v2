import { ChapterCards } from './ChapterCards';

export function ExperienceSection() {
  const experiences = [
    {
      image: '/figs/specialties/app.webp',
      period: '2024 - 現在',
      role: 'アプリエンジニア・統括業務',
      company: 'IT企業',
      description: 'Web開発・業務効率化ツールを開発。TypeScript/Next.jsを用いたフロントエンド開発、Pythonを用いたAI開発、RPAツールの設計から実装。',
      highlights: [
        'SNSからリストを一括作成するツールを開発し、人手で2日かかる作業を30分に短縮',
        '業務効率を最大83%向上させる自動集計ツールの開発'
      ]
    },
    {
      image: '/figs/specialties/AI.webp',
      period: '2021 - 2024',
      role: 'AIエンジニア',
      company: '大学・大学院',
      description: 'AIによる電力使用量の予測モデルを構築し、国際論文誌に掲載',
      highlights: [
        'AIによる電力使用量の予測モデルを構築し、国際論文誌に掲載',
        'DB設計から前処理、モデル構築、評価まで一貫して担当'
      ]
    },
    {
      image: '/figs/specialties/Web.webp',
      period: '2018 - 2021',
      role: 'Webエンジニア',
      company: '大学',
      description: 'プログラミングの基礎から学び、実務経験開始',
      highlights: [
        '企業向けWebサイト構築',
        'Pythonでの研究効率化ツール開発',
      ]
    }
  ];

  return <ChapterCards id="experience" cards={experiences.map(exp=>({
    image:exp.image,label:exp.period+' / '+exp.company,title:exp.role,text:exp.highlights.join('。')+'。'
  }))}/>;
}
