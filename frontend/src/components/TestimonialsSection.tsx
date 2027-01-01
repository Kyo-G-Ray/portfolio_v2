import { ChapterCards } from './ChapterCards';
import { useState, useEffect } from 'react';
import { fetchVoices } from '../../api/voice';  // クライアント様の声API




const projectImages: Record<string, string> = {
  '特許資料作成自動化ツール開発': '/figs/works/tokkyo.webp',
  '営業先一括作成ツール開発': '/figs/works/friends.webp',
  'スプレッドシート・営業先作成ツール開発': '/figs/works/spread.webp',
};

type voiceProps = {
  voices: any[] | null;
  setVoices: React.Dispatch<React.SetStateAction<any[] | null>>;
}


export function TestimonialsSection({ voices, setVoices }: voiceProps) {

  const isLocalDev = import.meta.env.VITE_DEV;  // ローカル開発の場合True

  const [isDoneFetchVoices, setIsDoneFetchVoices] = useState(false);  // 一度画像URL取得が完了したかどうかのフラグ

  useEffect(() => {
    if (isDoneFetchVoices) { return; }  // 既に一度取得済みなら処理しない

    const loadVoiceData = async () => {
      const data = await fetchVoices();
      setVoices(data);
    };

    if (!isLocalDev) {
      console.log("prod voice data fetch...");

      loadVoiceData();
    }
    else {
      console.log("dev voice data fetch...");
      const PARSED_VOICE = JSON.parse(import.meta.env.VITE_VOICE);
      setVoices(PARSED_VOICE);
    }
    setIsDoneFetchVoices(true);
  }, []);


  return <ChapterCards id="testimonials" cards={(voices || []).map(voice=>({
    label:voice.clientName,title:voice.title,text:voice.description,
    image: projectImages[voice.title?.trim()],
  }))}/>;
}
