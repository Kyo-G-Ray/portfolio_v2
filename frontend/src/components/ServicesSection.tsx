import { ChapterCards } from './ChapterCards';
import { Code, Brain, Zap, Smartphone, Database, Globe } from 'lucide-react';

export function ServicesSection() {
  const services = [
    {
      icon: <Globe className="w-8 h-8" />,
      title: 'Web制作・開発',
      image: '/figs/specialties/Web.webp',
      description: 'モダンなWebアプリケーションの設計・開発。レスポンシブ対応、高いパフォーマンスを実現します。',
      features: [
        'React / Next.js開発',
        'レスポンシブデザイン',
        'SEO最適化',
        'パフォーマンス最適化',
      ],
      gradient: 'from-emerald-500 to-teal-500'
    },
    {
      icon: <Brain className="w-8 h-8" />,
      title: 'AI開発・実装',
      image: '/figs/specialties/AI.webp',
      description: '機械学習を活用したAI開発。データ分析、予測システムなど',
      features: [
        'データ分析・可視化',
        '自然言語処理',
        '画像認識システム'
      ],
      gradient: 'from-cyan-500 to-blue-500'
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: '業務自動化・RPA',
      image: '/figs/specialties/app.webp',
      description: 'Python、Node.js等を使った業務プロセス自動化で生産性を大幅に向上',
      features: [
        'データ処理自動化',
        'API連携システム',
        'レポート自動生成',
      ],
      gradient: 'from-purple-500 to-pink-500'
    },
    // {
    //   icon: <Smartphone className="w-8 h-8" />,
    //   title: 'モバイルアプリ',
    //   description: 'React Native、PWAを使ったクロスプラットフォーム対応のモバイルアプリケーション開発。',
    //   features: [
    //     'React Native開発',
    //     'PWA対応',
    //     'ネイティブ機能連携',
    //     'プッシュ通知',
    //     'オフライン対応'
    //   ],
    //   gradient: 'from-green-500 to-emerald-500'
    // },
    // {
    //   icon: <Database className="w-8 h-8" />,
    //   title: 'バックエンド',
    //   description: 'スケーラブルなサーバーサイド開発、クラウドインフラ構築。AWSを使った高可用性システム設計。',
    //   features: [
    //     'Node.js / Python開発',
    //     'データベース設計',
    //     'クラウドインフラ構築',
    //     'CI/CD パイプライン',
    //     'セキュリティ対策'
    //   ],
    //   gradient: 'from-orange-500 to-red-500'
    // },
    // {
    //   icon: <Code className="w-8 h-8" />,
    //   title: 'コンサルティング',
    //   description: '技術選定、アーキテクチャ設計、開発チームのサポート。技術的な課題解決から事業戦略まで幅広くご相談いただけます。',
    //   features: [
    //     '技術選定・設計',
    //     'コードレビュー',
    //     'チーム教育・研修',
    //     'パフォーマンス改善',
    //     '保守・運用サポート'
    //   ],
    //   gradient: 'from-indigo-500 to-purple-500'
    // }
  ];

  return <ChapterCards id="services" cards={services.map(service=>({
    label:'Services',image:service.image,title:service.title,text:service.features.join(' ／ '),
    href:'#contact',link:'制作を相談する',
  }))}/>;
}
